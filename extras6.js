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
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k)||"";localStorage.setItem(k,v)}catch(e){return""}}
function report(force){
  if(typeof fbInit!=="function"){try{console.warn("installs: fbInit not found")}catch(x){}return Promise.resolve()}
  var inst=isStandalone(),tag=today()+(inst?"i":"b");
  if(!force&&ls(KEY)===tag)return Promise.resolve();                      /* รายงานวันละครั้งต่อเครื่อง */
  return fbInit().then(function(db){
    var uid=firebase.auth().currentUser.uid,T=firebase.firestore.FieldValue.serverTimestamp();
    /* ไม่อ่านเอกสารก่อนเขียน (กฎ Firestore ให้ผู้ใช้เขียนได้อย่างเดียว) จึงจำสถานะในเครื่องแทน */
    var o={owner:uid,platform:platform(),lastSeen:T,ua:String(navigator.userAgent||"").slice(0,160)};
    if(!ls(KEY+"_f")){o.firstSeen=T;o.installed=false}
    if(inst){o.installed=true;if(!ls(KEY+"_i"))o.installedAt=T}
    return db.collection("installs").doc(uid).set(o,{merge:true}).then(function(){
      ls(KEY,tag);ls(KEY+"_f","1");if(inst)ls(KEY+"_i","1");try{console.info("installs: reported OK")}catch(x){}})
  }).catch(function(e){try{console.warn("installs report failed",e&&e.code||e)}catch(x){}})}
window.instReport=function(){return report(true)};   /* ทดสอบ: พิมพ์ instReport() ใน Console */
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
