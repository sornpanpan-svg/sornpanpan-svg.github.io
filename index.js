/* functions/index.js : ส่งแจ้งเตือนแชท "ทันที" ที่มีข้อความใหม่ (Cloud Function)
   ต้องใช้แพ็กเกจ Blaze ของ Firebase และติดตั้งด้วย Firebase CLI: firebase deploy --only functions
   region ต้องอยู่ใกล้ที่ตั้งฐานข้อมูล Firestore ของคุณ (ดูที่ Firestore > Data > ตำแหน่ง) */
const {onDocumentCreated}=require("firebase-functions/v2/firestore");
const admin=require("firebase-admin");
admin.initializeApp();
const db=admin.firestore(),FV=admin.firestore.FieldValue;
const BAD=/registration-token-not-registered|invalid-argument|invalid-registration-token|unregistered/i;
const toks=d=>[...new Set([...(d.tokens||[]),d.token].filter(Boolean))];

exports.chatPush=onDocumentCreated({document:"messages/{id}",region:"us-central1"},async ev=>{
  const x=ev.data&&ev.data.data();
  if(!x||/^(part|read|theme)$/.test(x.type||""))return;
  const to=(x.uids||[]).find(u=>u!==x.fromUid);if(!to)return;
  const pd=await db.collection("push").doc(to).get(),pv=pd.exists?pd.data():null;
  if(!pv||!pv.on||!toks(pv).length)return;
  const ud=await db.collection("users").doc(String(x.from||"")).get();
  const name=String((ud.exists&&ud.data().name)||"เพื่อน").slice(0,30),t=x.type;
  const body=t==="img"?"📷 ส่งรูปภาพ":t==="vid"?"🎬 ส่งวิดีโอ":t==="aud"?"🎤 ส่งข้อความเสียง":String(x.text||"").slice(0,80);
  const bad=[],all=toks(pv);
  for(const token of all){
    try{await admin.messaging().send({token,data:{title:"💬 "+name,body,tag:"hwchat"+x.from,chat:String(x.from||"")},webpush:{headers:{Urgency:"high",TTL:"86400"}}})}
    catch(e){if(BAD.test(String(e.code||e.message||"")))bad.push(token)}
  }
  if(bad.length){const u={tokens:FV.arrayRemove(...bad)};if(bad.includes(pv.token))u.token=null;if(all.every(t=>bad.includes(t)))u.on=false;await pd.ref.update(u).catch(()=>{})}
});
