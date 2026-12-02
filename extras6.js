/* extras6.js : บันทึกว่าเครื่องไหนติดตั้งแอปแล้ว (ลง Firestore คอลเลกชัน installs)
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
  var last="";try{last=localStorage.getItem(KEY)||""}catch(e){}
  if(!force&&last===today())return;                 /* รายงานวันละครั้งต่อเครื่อง */
  fbInit().then(function(db){
    var uid=firebase.auth().currentUser.uid,ref=db.collection("installs").doc(uid),T=firebase.firestore.FieldValue.serverTimestamp();
    return ref.get().then(function(d){
      var o={owner:uid,platform:platform(),installed:true,lastSeen:T,ua:String(navigator.userAgent||"").slice(0,160)};
      if(!d.exists)o.installedAt=T;
      return ref.set(o,{merge:true})})
  }).then(function(){try{localStorage.setItem(KEY,today())}catch(e){}}).catch(function(){})}
window.addEventListener("appinstalled",function(){setTimeout(function(){report(true)},1500)});
if(isStandalone())setTimeout(function(){report(false)},4000);
})();

/* ===== กฎ Firestore ที่ต้องเพิ่ม (Firebase Console > Firestore > Rules) แล้วกด Publish =====
   match /installs/{uid} {
     allow read: if false;
     allow create, update: if request.auth != null && request.auth.uid == uid;
   }
   (read: false = ผู้ใช้แอปอ่านไม่ได้ แต่เจ้าของโปรเจกต์ดูได้ในคอนโซลตามปกติ)
*/
