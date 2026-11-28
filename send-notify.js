/* send-notify.js : รันโดย GitHub Actions ทุก 15 นาที
   อ่านรายการการบ้านจาก Firestore แล้วส่ง push ให้เครื่องที่ถึงเวลาเตือน */
const admin=require("firebase-admin");
admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
const db=admin.firestore();

(async()=>{
  const snap=await db.collection("push").where("on","==",true).get();
  const now=Date.now();
  let sent=0;

  for(const doc of snap.docs){
    const d=doc.data();
    if(!d.token)continue;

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
      try{
        await admin.messaging().send({
          token:d.token,
          data:{title:"ถึงเวลาส่งการบ้าน: "+t.t,body:body,tag:"hw"+t.id},
          webpush:{headers:{Urgency:"high",TTL:"7200"}}
        });
        done[key]=1;sent++;
      }catch(e){
        const c=String(e.code||"");
        console.error("send failed:",c);
        if(c.includes("registration-token-not-registered")||c.includes("invalid-argument")){
          await doc.ref.update({token:null,on:false});   /* token เสีย ให้แอปขอใหม่เมื่อเปิดครั้งหน้า */
        }
        break;
      }
    }
    await doc.ref.update({sent:done});
  }
  console.log("sent",sent);
})().catch(e=>{console.error(e);process.exit(1)});
