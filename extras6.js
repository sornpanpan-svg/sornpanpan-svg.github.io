/* extras6.js : บันทึกผู้ใช้แต่ละเครื่อง (ติดตั้งแล้วหรือเปิดผ่านเบราว์เซอร์) ลง Firestore คอลเลกชัน installs
   ใช้ร่วมกับหน้าหลังบ้าน admin.html
   ดูได้ที่ Firebase Console > Firestore Database > installs  (1 เอกสาร = 1 เครื่อง)
   ต้องเพิ่มกฎ Firestore ของ installs ก่อน (ดูคำอธิบายท้ายไฟล์) */
(function(){
"use strict";
var KEY="inst_rep";
function isStandalone(){try{return (window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true}catch(e){return false}}
function platform(){var u=navigator.userAgent||"";
  if(/iphone|ipod/i.test(u))return"iPhone";
  if(/ipad/i.test(u)||(/Macintosh/i.test(u)&&navigator.maxTouchPoints>1))return"iPad";
  if(/android/i.test(u))return"Android";
  if(/windows/i.test(u))return"Windows";
  if(/mac/i.test(u))return"Mac";
  if(/linux|cros/i.test(u))return"Linux";
  return"อื่นๆ"}
function today(){var d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
function report(force){
  if(typeof fbInit!=="function")return;
  var inst=isStandalone(),last="";try{last=localStorage.getItem(KEY)||""}catch(e){}
  if(!force&&last===today()+(inst?"i":"b"))return;      /* รายงานวันละครั้งต่อเครื่อง */
  fbInit().then(function(db){
    var uid=firebase.auth().currentUser.uid,ref=db.collection("installs").doc(uid),T=firebase.firestore.FieldValue.serverTimestamp();
    return ref.get().then(function(d){
      var x=d.exists?d.data():{},o={owner:uid,platform:platform(),lastSeen:T,ua:String(navigator.userAgent||"").slice(0,160)};
      o.installed=inst||x.installed===true;                 /* ติดตั้งแล้วคือติดตั้งเลย ไม่ถอยกลับ */
      if(!d.exists)o.firstSeen=T;
      if(o.installed&&!x.installedAt)o.installedAt=T;
      return ref.set(o,{merge:true})})
  }).then(function(){try{localStorage.setItem(KEY,today()+(inst?"i":"b"))}catch(e){}}).catch(function(){})}
window.addEventListener("appinstalled",function(){setTimeout(function(){report(true)},1500)});
setTimeout(function(){report(false)},4000);
})();

/* ===== กฎ Firestore ที่ต้องเพิ่ม (Firebase Console > Firestore > Rules) แล้วกด Publish =====
   function isAdmin(){ return request.auth != null && request.auth.uid == "ใส่ UID ของแอดมิน"; }
   match /installs/{uid} {
     allow read: if isAdmin();
     allow create, update: if request.auth != null && request.auth.uid == uid;
   }
   match /push/{u} { allow read: if isAdmin(); }
   match /backups/{u} { allow read: if isAdmin(); }
   (ดูวิธีหา UID แอดมินในคำอธิบายของ admin.html)
*/
