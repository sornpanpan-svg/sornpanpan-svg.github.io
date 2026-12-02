/* send-notify.js : รันโดย GitHub Actions (วนเช็คทุก 30 วินาทีตลอดรอบ ~4.5 นาที)
   1) เตือนกำหนดส่งการบ้าน  2) คำขอเป็นเพื่อนใหม่  3) ข้อความแชทใหม่ (ส่งให้ทุกเครื่องของผู้รับ) */
const admin=require("firebase-admin");
admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
const db=admin.firestore(),FV=admin.firestore.FieldValue;
const BAD=/registration-token-not-registered|invalid-registration-token|unregistered/i;   /* ไม่รวม invalid-argument เพราะอาจเกิดจากข้อมูลที่ส่ง ไม่ใช่ token เสีย */
const str=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,String(v==null?"":v)]));
const toks=d=>[...new Set([...(d.tokens||[]),d.token].filter(Boolean))];

/* ส่งให้ทุกเครื่อง (token) ของผู้ใช้คนนั้น เก็บกวาด token ที่เสีย คืนจำนวนเครื่องที่ส่งสำเร็จ */
async function deliver(ref,d,data,ttl){
  const all=toks(d),bad=[];let ok=0;
  for(const token of all){
    try{await admin.messaging().send({token,data:str(data),webpush:{headers:{Urgency:"high",TTL:String(ttl||7200)}}});ok++}
    catch(e){const c=String(e.code||e.message||"");console.error("send failed:",c);if(BAD.test(c))bad.push(token)}
  }
  if(bad.length){
    const u={tokens:FV.arrayRemove(...bad)};
    if(bad.includes(d.token))u.token=null;
    if(all.every(t=>bad.includes(t)))u.on=false;   /* ไม่เหลือเครื่อง ให้แอปขอใหม่เมื่อเปิดครั้งหน้า */
    await ref.update(u).catch(()=>{});
  }
  return ok}

/* ---------- 0) ทดสอบ push จากหน้า "ตรวจระบบแจ้งเตือน" ในแอป ---------- */
async function testPush(){
  const snap=await db.collection("push").where("testReq",">",0).get();let n=0;
  for(const doc of snap.docs){
    const d=doc.data(),req=+d.testReq||0;
    if(req<=(+d.testDone||0))continue;
    const ok=await deliver(doc.ref,d,{title:"✅ ทดสอบแจ้งเตือนจากเซิร์ฟเวอร์",body:"ระบบแจ้งเตือนตอนปิดแอปทำงานปกติ",tag:"hwtest"},600);
    await doc.ref.update({testDone:req,testOk:ok}).catch(()=>{});n++}
  return n}

/* ---------- 1) เตือนกำหนดส่งการบ้าน ---------- */
async function duePush(){
  const snap=await db.collection("push").where("on","==",true).get();
  const now=Date.now();let sent=0;
  for(const doc of snap.docs){
    const d=doc.data();
    if(!toks(d).length)continue;
    const off=(typeof d.tz==="number"?d.tz:420)*60000;   /* โซนเวลาของผู้ใช้ (ไทย = +420 นาที) */
    const nowLocal=now+off;
    const today=new Date(nowLocal).toISOString().slice(0,10);
    const todayMs=Date.parse(today+"T00:00:00Z");
    const done={};   /* เก็บเฉพาะของวันนี้ กันส่งซ้ำ */
    for(const k of Object.keys(d.sent||{}))if(k.split("|")[1]===today)done[k]=1;
    for(const t of d.tasks||[]){
      const dueMs=Date.parse(t.due+"T00:00:00Z");
      if(isNaN(dueMs))continue;
      const days=Math.round((dueMs-todayMs)/864e5);
      const trig=dueMs-(d.lead||0)*864e5+(d.hour||8)*36e5;
      const key=t.id+"|"+today;
      if(nowLocal<trig||days<-3||done[key])continue;
      const body=(t.s?t.s+" · ":"")+(days<0?"เลยกำหนดมา "+(-days)+" วันแล้ว":days===0?"ถึงกำหนดส่งวันนี้ ส่งได้เลย":"อีก "+days+" วันจะถึงกำหนด");
      const ok=await deliver(doc.ref,d,{title:"ถึงเวลาส่งการบ้าน: "+t.t,body:body,tag:"hw"+t.id},7200);
      if(!ok)break;
      done[key]=1;sent++;
    }
    await doc.ref.update({sent:done});
  }
  return sent}

/* ---------- 1.5) เตือนก่อนเข้าเรียน (ตารางเรียนที่แอปส่งขึ้นมาไว้ที่ push/{uid}.tt) ---------- */
async function classPush(){
  const snap=await db.collection("push").where("tt.on","==",true).get();
  const now=Date.now();let sent=0;
  for(const doc of snap.docs){
    const d=doc.data(),T=d.tt||{};
    if(!toks(d).length)continue;
    const off=(typeof d.tz==="number"?d.tz:420)*60000,loc=new Date(now+off);
    const today=loc.toISOString().slice(0,10),dow=loc.getUTCDay(),nowMin=loc.getUTCHours()*60+loc.getUTCMinutes();
    const lead=Math.min(180,Math.max(1,+T.lead||10)),done={};
    for(const k of Object.keys(d.ttsent||{}))if(k.split("|")[1]===today)done[k]=1;
    let changed=false;
    for(const c of T.classes||[]){
      if(c.d!==dow)continue;
      const p=String(c.s||"").split(":"),st=(+p[0])*60+(+p[1]||0),key=c.id+"|"+today;
      if(isNaN(st)||done[key]||nowMin<st-lead||nowMin>=st+10)continue;   /* เผื่อ cron ช้าได้ 10 นาทีหลังเริ่มคาบ */
      const ok=await deliver(doc.ref,d,{title:st>nowMin?"ใกล้ถึงเวลาเรียนแล้ว":"ถึงเวลาเรียนแล้ว",body:String(c.n||"").slice(0,40)+" เริ่ม "+c.s+(c.r?" · ห้อง "+c.r:"")+(st>nowMin?" (อีก "+(st-nowMin)+" นาที)":" (เริ่มแล้ว)"),tag:"tt"+c.id},1200);
      if(!ok)break;
      done[key]=1;changed=true;sent++;
    }
    if(changed||Object.keys(d.ttsent||{}).length!==Object.keys(done).length)await doc.ref.update({ttsent:done});
  }
  return sent}

/* ---------- 2) คำขอเป็นเพื่อนใหม่ (ส่งครั้งเดียวต่อคำขอ) ---------- */
async function reqPush(){
  let sent=0;
  const rs=await db.collection("requests").where("pushed","==",false).get();
  for(const r of rs.docs){
    const q=r.data();
    if(q.status!=="pending"){await r.ref.update({pushed:true});continue}
    const pd=await db.collection("push").doc(q.toUid).get();
    const pv=pd.exists?pd.data():null;
    if(pv&&pv.on&&toks(pv).length){
      const ok=await deliver(pd.ref,pv,{title:"คำขอเป็นเพื่อนใหม่",body:(q.name||"มีคนหนึ่ง")+" อยากเป็นเพื่อนกับคุณ เปิดแอปเพื่อกดยอมรับ",tag:"hwreq"+r.id},7200);
      if(!ok)continue;
      sent++;
    }
    await r.ref.update({pushed:true});
  }
  return sent}

/* ---------- 3) ข้อความแชทใหม่ ----------
   อ่านข้อความล่าสุดจาก Firestore (ไม่ดึงเนื้อรูป/เสียง) รวมข้อความจากคนเดียวกันเป็นแจ้งเตือนเดียว
   ข้ามข้อความที่ผู้รับเปิดอ่านไปแล้ว และไม่ส่งซ้ำ (จำ id ไว้ที่ meta/chatpush)
   ถ้าติดตั้ง Cloud Function (ส่งทันที) แล้ว ให้ตั้งตัวแปร repo ชื่อ CHAT_PUSH = off เพื่อปิดส่วนนี้ */
async function chatPush(){
  if(process.env.CHAT_PUSH==="off")return 0;
  const ref=db.collection("meta").doc("chatpush"),ms=await ref.get(),m=ms.exists?ms.data():{};
  const now=Date.now(),since=Math.max(+m.last||now-3e5,now-36e5)-6e5;   /* ย้อนซ้อน 10 นาที กันนาฬิกาเครื่องเพี้ยน */
  const ids={};Object.keys(m.ids||{}).forEach(k=>{if(m.ids[k]>now-72e5)ids[k]=m.ids[k]});
  const qs=await db.collection("messages").where("ts",">",since).orderBy("ts").limit(800)
    .select("from","fromUid","uids","chat","type","text","ts","upto").get();
  const reads={},g={};
  qs.docs.forEach(d=>{const x=d.data();if(x.type==="read"){const k=x.chat+"|"+x.fromUid;if((+x.upto||0)>(reads[k]||0))reads[k]=+x.upto}});
  let lastTs=now;
  for(const d of qs.docs){
    const x=d.data(),ts=+x.ts||now;
    if(qs.size>=800)lastTs=ts;
    if(ids[d.id])continue;
    ids[d.id]=ts;
    if(/^(part|read|theme)$/.test(x.type||""))continue;
    if(now-ts>216e5)continue;                                   /* เก่ากว่า 6 ชม. ไม่ต้องเตือน */
    const to=(x.uids||[]).find(u=>u!==x.fromUid);if(!to)continue;
    if((reads[x.chat+"|"+to]||0)>=ts)continue;                  /* ผู้รับอ่านแล้ว */
    const k=to+"|"+x.from,o=g[k]||(g[k]={to:to,from:x.from,n:0});o.n++;o.x=x;
  }
  let sent=0;const pc={},uc={};
  for(const o of Object.values(g)){
    const pd=pc[o.to]||(pc[o.to]=await db.collection("push").doc(o.to).get());
    const pv=pd.exists?pd.data():null;
    if(!pv||!pv.on||!toks(pv).length)continue;
    const ud=uc[o.from]||(uc[o.from]=await db.collection("users").doc(o.from).get());
    const name=String((ud.exists&&ud.data().name)||"เพื่อน").slice(0,30),t=o.x.type;
    const txt=t==="img"?"📷 ส่งรูปภาพ":t==="vid"?"🎬 ส่งวิดีโอ":t==="aud"?"🎤 ส่งข้อความเสียง":String(o.x.text||"").slice(0,80);
    const ok=await deliver(pd.ref,pv,{title:"💬 "+name,body:(o.n>1?o.n+" ข้อความใหม่ · ":"")+txt,tag:"hwchat"+o.from,chat:o.from},86400);
    if(ok)sent++;
  }
  await ref.set({last:lastTs,ids:ids});
  return sent}

/* ---------- วนทำงานต่อเนื่อง ----------
   เดิมรันรอบเดียวแล้วจบ ทำให้ถ้า GitHub/cron ข้ามรอบหรือมาช้า แจ้งเตือนก็หายไปเลย
   ตอนนี้ 1 รอบของ Actions จะวนเช็คทุก ๆ 30 วินาทีนาน ~4.5 นาที แล้วรอบถัดไปมาต่อ (concurrency กันไม่ให้ซ้อนกัน)
   ผลคือเกือบเป็นการทำงานตลอดเวลา ข้อความแชท/คำขอเพื่อน/ทดสอบ ถึงเครื่องภายในไม่กี่สิบวินาที */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const LOOP_MS=270000,STEP_MS=30000;

(async()=>{
  const end=Date.now()+LOOP_MS;let n=0,fail=0;
  while(true){
    n++;
    try{
      const z=await testPush(),b=await reqPush(),c=await chatPush();
      let a=0,t=0;
      if(n%2===1){a=await duePush();t=await classPush()}   /* การบ้าน/ตารางเรียน เช็คนาทีละครั้งพอ */
      console.log("#"+n,"tests:",z,"due:",a,"classes:",t,"requests:",b,"chat:",c);
    }catch(e){fail++;console.error("loop error:",e&&e.message||e)}
    if(Date.now()+STEP_MS>=end)break;
    await sleep(STEP_MS);
  }
  if(fail===n)process.exit(1);
  process.exit(0);
})();
