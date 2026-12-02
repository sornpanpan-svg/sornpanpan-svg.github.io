/* extras-push.js : แจ้งเตือนตอนปิดแอป (Web Push ผ่าน Firebase Cloud Messaging)
   ใน index.html ให้วางต่อจาก extras.js:
   <script src="extras.js"></script>
   <script src="extras-push.js"></script> */

/* ===== ใส่ค่าตรงนี้ (ได้จาก Firebase Console) ===== */
var PUSH={
  senderId:"933304929485",   /* Project settings > General > Project number (messagingSenderId) */
  vapid:"BD5fFWjOTvVzmP8aAtSrGnPjWyoKA21tJKb3uTm1hekJDhp3fouOG8Cw93SUgyOCunlAoFavgyyB8EWjmOpDdME"       /* Project settings > Cloud Messaging > Web Push certificates > Key pair */
};
FB.messagingSenderId=PUSH.senderId;

var _ptm,_msgJs=null;
function pushReady(){return !!(FB.apiKey&&PUSH.senderId&&PUSH.vapid&&"serviceWorker" in navigator&&"PushManager" in window&&nfSupported())}

/* ส่งรายการการบ้านและการตั้งค่าขึ้น Firestore ให้เซิร์ฟเวอร์ใช้ตรวจกำหนดส่ง */
function pushSync(){
  if(!pushReady()||!S.pt)return;
  var gr=nfGranted(),hw=!!(S.nf.on&&gr),on=!!(gr&&(S.nf.on||(S.tt&&S.tt.on)));
  fbInit().then(function(db){
    var u=firebase.auth().currentUser.uid;
    var tasks=hw?S.tasks.filter(function(t){return !t.d&&t.due}).map(function(t){
      return{id:String(t.id),t:String(t.t||"").slice(0,80),s:String(t.s||"").slice(0,30),due:String(t.due)}}):[];
    return db.collection("push").doc(u).set({
      token:S.pt,tokens:firebase.firestore.FieldValue.arrayUnion(S.pt),on:on,lead:+S.nf.lead,hour:+S.nf.hour,
      tz:-new Date().getTimezoneOffset(),tasks:tasks,ts:Date.now()
    },{merge:true});
  }).catch(function(){});
}

/* ขอ token ของเครื่องนี้ */
function pushRegister(){
  if(!pushReady())return Promise.resolve();
  return fbInit().then(function(){
    if(!_msgJs)_msgJs=loadJs(G+"messaging-compat.js");
    return _msgJs;
  }).then(function(){
    return firebase.messaging().getToken({vapidKey:PUSH.vapid});
  }).then(function(tok){
    if(tok){S.pt=tok;_save();pushSync()}
    /* ให้ service worker ตัวใหม่ถูกโหลดแทนตัวเก่า */
    navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){
      var u=(r.active&&r.active.scriptURL)||"";if(u.indexOf("firebase-messaging-sw")>-1)r.update().catch(function(){})})}).catch(function(){});
  });
}

/* ทุกครั้งที่บันทึกข้อมูล ให้ซิงก์ขึ้นเซิร์ฟเวอร์ด้วย (หน่วง 4 วินาที) */
var _s2=window.save;
window.save=function(){_s2();clearTimeout(_ptm);_ptm=setTimeout(pushSync,4000)};

/* กดเปิดแจ้งเตือน: ขอสิทธิ์ แล้วลงทะเบียน push ต่อทันที */
window.nfOn=function(){
  if(!nfSupported()){toast("เครื่องนี้ยังไม่รองรับการแจ้งเตือน");return}
  Notification.requestPermission().then(function(p){
    S.nf.on=p==="granted";save();render();
    if(S.nf.on){
      notify("เปิดแจ้งเตือนแล้ว","จะเตือนเมื่อการบ้านถึงกำหนดส่ง","hwtest");
      if(pushReady())pushRegister().catch(function(){toast("ตั้งค่าแจ้งเตือนตอนปิดแอปไม่สำเร็จ ตรวจค่า Firebase อีกครั้ง")});
    }
  });
};

/* เริ่มทำงาน: รีเฟรช token เผื่อเปลี่ยน */
setTimeout(function(){if(S.nf.on&&nfGranted())pushRegister().catch(function(){})},2500);
