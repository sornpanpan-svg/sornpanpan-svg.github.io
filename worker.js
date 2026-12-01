/* worker.js : ตัวกลางเก็บคีย์ Gemini ไว้ฝั่งเซิร์ฟเวอร์ (Cloudflare Workers แพ็กเกจฟรี)
   วิธีติดตั้ง
   1) สมัคร dash.cloudflare.com > Workers & Pages > Create > Create Worker > ตั้งชื่อ เช่น homework-ai > Deploy
   2) กด Edit code วางไฟล์นี้ทับทั้งหมด แล้วกด Deploy
   3) Settings > Variables and Secrets > เพิ่ม Secret ชื่อ GEMINI_API_KEY ใส่คีย์จาก aistudio.google.com/apikey
   4) คัดลอกลิงก์ Worker (เช่น https://homework-ai.ชื่อคุณ.workers.dev) ไปใส่ที่ TT_PROXY ใน timetable.js */
const ORIGIN="https://sornpanpan-svg.github.io";           /* เว็บของคุณ เปลี่ยนได้ถ้าโดเมนต่างกัน */
const FIREBASE_KEY="AIzaSyAMG_-H_KFuVKSp6yZXsWVxX87XiA-vOv4"; /* apiKey ของ Firebase (ค่าสาธารณะ ตัวเดียวกับใน extras.js) */
const MODELS=["gemini-3.8-flash","gemini-3.5-flash-lite","gemini-3.1-flash-lite"];
const cors={"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Headers":"Content-Type, Authorization","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"};
const out=(o,s)=>new Response(JSON.stringify(o),{status:s||200,headers:{...cors,"Content-Type":"application/json"}});

export default{async fetch(req,env){
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
  if(req.method!=="POST"||req.headers.get("Origin")!==ORIGIN)return out({error:"ไม่อนุญาต"},403);
  /* ต้องเป็นผู้ใช้ที่ล็อกอิน Firebase ของแอปเท่านั้น กันคนนอกแอบใช้โควตา */
  const tok=(req.headers.get("Authorization")||"").replace(/^Bearer /,"");
  if(!tok)return out({error:"ยังไม่ได้เชื่อมต่อบัญชีแอป ลองเปิดแอปใหม่"},401);
  const v=await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key="+FIREBASE_KEY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({idToken:tok})});
  if(!v.ok)return out({error:"ยืนยันตัวตนไม่สำเร็จ ลองเปิดแอปใหม่"},401);
  let b;try{b=await req.json()}catch(e){return out({error:"ข้อมูลไม่ถูกต้อง"},400)}
  if(typeof b.image!=="string"||b.image.length>4e6||typeof b.prompt!=="string"||b.prompt.length>3000)return out({error:"รูปใหญ่เกินไปหรือข้อมูลไม่ถูกต้อง"},400);
  const body=JSON.stringify({contents:[{parts:[{text:b.prompt},{inline_data:{mime_type:"image/jpeg",data:b.image}}]}],generationConfig:{responseMimeType:"application/json"}});
  let last=502;
  for(const m of MODELS){
    const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+m+":generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY},body});
    if(r.ok)return new Response(await r.text(),{headers:{...cors,"Content-Type":"application/json"}});
    last=r.status;if(r.status===429)return out({error:"โควตาฟรีของ AI เต็มชั่วคราว ลองใหม่ภายหลัง"},429);
  }
  return out({error:"AI ตอบกลับผิดพลาด ("+last+") ตรวจคีย์ Gemini ใน Cloudflare"},502)}};
