/* extras5.js : อนิเมชั่นเปลี่ยนหน้า + ตั้งค่าอนิเมชั่น + ปุ่มกระดิ่งบอกสถานะ + หน้าตรวจระบบแจ้งเตือน
   วางข้าง index.html แล้วเพิ่มบรรทัด <script src="extras5.js"></script> ต่อจาก timetable.js */
(function(){

/* ---------- 1) ค่าเริ่มต้นของอนิเมชั่น ---------- */
var reduce=false;try{reduce=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)}catch(e){}
S.an=Object.assign({menu:reduce?"none":"zoom",chat:reduce?"none":"slide",ms:260,back:true},S.an||{});

var MN=[["zoom","ขยายเข้า"],["pop","เด้ง"],["fade","ค่อยๆ ชัด"],["rise","เลื่อนขึ้น"],["slide","เลื่อนข้าง"],["flip","พลิก"],["none","ปิด"]];
var CH=[["slide","เลื่อนข้าง"],["zoom","ขยายเข้า"],["rise","เลื่อนขึ้น"],["fade","ค่อยๆ ชัด"],["pop","เด้ง"],["none","ปิด"]];

/* จุดที่นิ้วแตะ ใช้เป็นจุดเริ่มของการขยายเข้า */
var px=innerWidth/2,py=innerHeight/2;
document.addEventListener("pointerdown",function(e){px=e.clientX;py=e.clientY},true);

function keyNow(){return view+"|"+(vid||"")}
var lastKey=keyNow();

function frames(st,back){
  var o=back?0:1;
  switch(st){
    case "zoom":return back?[{transform:"scale(1.07)",opacity:0},{transform:"scale(1)",opacity:1}]:[{transform:"scale(.80)",opacity:0},{transform:"scale(1)",opacity:1}];
    case "pop":return [{transform:"scale(.6)",opacity:0},{transform:"scale(1)",opacity:1}];
    case "fade":return [{opacity:0},{opacity:1}];
    case "rise":return back?[{transform:"translateY(-26px)",opacity:0},{transform:"none",opacity:1}]:[{transform:"translateY(40px)",opacity:0},{transform:"none",opacity:1}];
    case "slide":return back?[{transform:"translateX(-28%)",opacity:.2},{transform:"none",opacity:1}]:[{transform:"translateX(100%)"},{transform:"none"}];
    case "flip":return [{transform:"perspective(900px) rotateY("+(back?"":"-")+"55deg)",opacity:0},{transform:"perspective(900px) rotateY(0)",opacity:1}];
  }
  return null}

/* kind: ระบุ "chat" หรือ "menu" เพื่อบังคับสไตล์ (ใช้ตอนกดลองดูตัวอย่าง) */
function anim(back,kind){
  var app=document.getElementById("app");if(!app||!app.animate)return;
  var fromChat=/^chat\|/.test(lastKey);
  var st=kind?(kind==="chat"?S.an.chat:S.an.menu):((view==="chat"||(back&&fromChat))?S.an.chat:S.an.menu);
  var f=frames(st,back);if(!f)return;
  var ms=Math.max(80,Math.min(900,+S.an.ms||260));
  var r=app.getBoundingClientRect();
  app.style.transformOrigin=Math.round(px-r.left)+"px "+Math.round(Math.max(0,Math.min(py-r.top,innerHeight)))+"px";
  var b=document.body,ox=b.style.overflowX;b.style.overflowX="hidden";
  var easing=st==="pop"?"cubic-bezier(.34,1.56,.64,1)":"cubic-bezier(.22,1,.36,1)";
  var a=app.animate(f,{duration:ms,easing:easing});
  var done=function(){b.style.overflowX=ox;app.style.transformOrigin=""};
  a.onfinish=done;a.oncancel=done}

var _g5=window.go;
window.go=function(v,id){var r=_g5.apply(this,arguments);var k=keyNow();if(k!==lastKey){var was=lastKey;lastKey=k;try{anim(false)}catch(e){}}return r};
var _b5=window.back;
window.back=function(){var r=_b5.apply(this,arguments);var k=keyNow();if(k!==lastKey){if(S.an.back)try{anim(true)}catch(e){}lastKey=k}return r};

/* ---------- 2) ตั้งค่าอนิเมชั่น ---------- */
function chipsOf(list,cur,fn){return '<div class="chips" style="flex-wrap:wrap">'+list.map(function(x){return '<button class="'+(cur===x[0]?'on':'')+'" onclick="'+fn+'(\''+x[0]+'\')">'+x[1]+'</button>'}).join("")+'</div>'}
function animCard(){var A=S.an;
  return '<div class="sec"><h2>อนิเมชั่นเปลี่ยนหน้า</h2></div><div class="card">'
  +'<div class="muted" style="margin-bottom:8px">กดเข้าเมนูต่าง ๆ</div>'+chipsOf(MN,A.menu,"anMenu")
  +'<div class="muted" style="margin:14px 0 8px">กดเข้าแชทของแต่ละคน</div>'+chipsOf(CH,A.chat,"anChat")
  +'<div class="fxb"><span>ความเร็ว</span><b id="anv">'+A.ms+' มิลลิวินาที</b></div>'
  +'<input type="range" min="100" max="700" step="20" value="'+A.ms+'" aria-label="ความเร็วอนิเมชั่น" oninput="anSpd(this.value)" onchange="anSpdDone()">'
  +'<div style="display:flex;justify-content:space-between;font-size:13px"><span class="muted">เร็ว</span><span class="muted">ช้า</span></div>'
  +'<div class="fxb"><span>อนิเมชั่นตอนกดย้อนกลับ</span><button class="'+(A.back?'on':'')+'" onclick="anBack()">'+(A.back?"เปิด":"ปิด")+'</button></div>'
  +'<div class="row" style="margin-top:12px"><button class="ghost" onclick="anPreview(\'menu\')">ลองแบบเมนู</button><button class="ghost" onclick="anPreview(\'chat\')">ลองแบบแชท</button></div></div>'
  +'<div class="sec"><h2>ตรวจระบบแจ้งเตือน</h2></div><div class="card"><div class="muted" style="margin-bottom:10px">ถ้าแจ้งเตือนยังไม่เด้ง ไปดูว่าติดที่ขั้นไหน และกดทดสอบได้</div><button class="ghost" style="width:100%" onclick="go(\'bell\')">เปิดหน้าตรวจสอบ</button></div>'}
window.anMenu=function(v){S.an.menu=v;S.an.t=1;save();render();setTimeout(function(){anim(false,"menu")},30)};
window.anChat=function(v){S.an.chat=v;S.an.t=1;save();render();setTimeout(function(){anim(false,"chat")},30)};
window.anSpd=function(v){S.an.ms=+v;var e=document.getElementById("anv");if(e)e.textContent=S.an.ms+" มิลลิวินาที"};
window.anSpdDone=function(){save();anim(false,"menu")};
window.anBack=function(){S.an.back=!S.an.back;save();render()};
window.anPreview=function(k){anim(false,k)};

var _st5=window.settings;
window.settings=function(){var s=_st5.apply(this,arguments);
  return s.replace('<div class="sec"><h2>รหัสผ่าน</h2></div>',function(){return animCard()+'<div class="sec"><h2>รหัสผ่าน</h2></div>'})};

/* ---------- 3) ปุ่มกระดิ่งหน้าแรก: กดแล้วขอสิทธิ์ทันที และเปลี่ยนสีตามสถานะ ---------- */
function bellOn(){return nfSupported()&&nfGranted()&&!!(S.nf.on||(S.tt&&S.tt.on))}
var _h5=window.home;
window.home=function(){var h=_h5.apply(this,arguments),on=bellOn();
  return h.replace('aria-label="แจ้งเตือน" onclick="go(\'bell\')"',function(){return 'aria-label="แจ้งเตือน'+(on?' เปิดอยู่':' ยังไม่เปิด')+'" onclick="bellTap()" style="color:'+(on?'#16a34a':'#9a9aa6')+'"'})};
window.bellTap=function(){
  if(!nfSupported()){toast("เครื่องนี้ยังไม่รองรับการแจ้งเตือน");go("bell");return}
  var p=Notification.permission;
  if(p==="denied"){toast("การแจ้งเตือนถูกบล็อก ต้องไปอนุญาตในการตั้งค่าเบราว์เซอร์ของเว็บนี้");go("bell");return}
  if(p!=="granted"||!S.nf.on)window.nfOn();
  go("bell")};

/* ---------- 4) หน้าตรวจระบบแจ้งเตือน (อยู่ในหน้ากระดิ่ง) ---------- */
var dg={msg:"",srv:null,req:0,busy:0};
function row(st,t){return '<div style="display:flex;gap:10px;padding:7px 0;border-bottom:1px solid var(--line)"><span>'+(st==="ok"?"✅":st==="warn"?"⚠️":"❌")+'</span><span style="flex:1">'+t+'</span></div>'}
function ago(ms){if(!ms)return "ไม่เคย";var m=Math.round((Date.now()-ms)/60000);return m<1?"เมื่อครู่":m<60?m+" นาทีที่แล้ว":m<1440?Math.round(m/60)+" ชั่วโมงที่แล้ว":Math.round(m/1440)+" วันที่แล้ว"}
function diagCard(){
  var sup=nfSupported(),perm=sup?Notification.permission:"none",pr=typeof pushReady==="function"&&pushReady();
  var sa=false;try{sa=(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true}catch(e){}
  var h='<div class="sec"><h2>ตรวจระบบแจ้งเตือน</h2></div><div class="card">';
  h+=row(sup?"ok":"bad","เครื่องรองรับการแจ้งเตือน");
  h+=row(perm==="granted"?"ok":"bad","สิทธิ์แจ้งเตือน: "+(perm==="granted"?"อนุญาตแล้ว":perm==="denied"?"ถูกบล็อก (ไปอนุญาตในการตั้งค่าเบราว์เซอร์)":"ยังไม่ได้อนุญาต กดกระดิ่งด้านบนเพื่อเปิด"));
  h+=row(S.nf.on&&perm==="granted"?"ok":"warn","เตือนการบ้านใกล้กำหนดส่ง: "+(S.nf.on?"เปิด":"ปิด"));
  h+=row(S.tt&&S.tt.on&&perm==="granted"?"ok":"warn","เตือนก่อนเข้าเรียน: "+(S.tt&&S.tt.on?"เปิด":"ปิด")+(S.tt&&S.tt.classes?" ("+S.tt.classes.length+" คาบ)":""));
  h+=row(pr?"ok":"bad","รองรับแจ้งเตือนตอนปิดแอป (push)");
  h+=row(S.pt?"ok":"bad","เครื่องนี้ลงทะเบียนรับ push แล้ว"+(S.pt?"":" (กด \"ลงทะเบียนเครื่องใหม่\")"));
  h+=row(sa?"ok":"warn","เปิดจากแอปที่ติดตั้ง"+(sa?"":" ตอนนี้เปิดผ่านแท็บเบราว์เซอร์ แนะนำให้ติดตั้งเป็นแอป"));
  var s=dg.srv;
  if(s){
    if(s.miss)h+=row("bad","เซิร์ฟเวอร์ยังไม่มีข้อมูลของเครื่องนี้ (กดลงทะเบียนเครื่องใหม่)");
    else{
      h+=row(s.n>0?"ok":"bad","เซิร์ฟเวอร์รู้จักเครื่องนี้ "+s.n+" เครื่อง");
      h+=row(s.on?"ok":"warn","เซิร์ฟเวอร์เปิดการเตือนให้บัญชีนี้: "+(s.on?"ใช่":"ไม่ (จะไม่ส่งแจ้งเตือนแชท/การบ้าน)"));
      h+=row(s.tt?"ok":"warn","ตารางเรียนบนเซิร์ฟเวอร์: "+(s.tt?"เปิด ":"ปิด ")+s.cls+" คาบ");
      h+=row(Date.now()-s.ts<864e5*2?"ok":"warn","ซิงก์ล่าสุด: "+ago(s.ts))}}
  if(dg.msg)h+='<div style="margin:10px 0 0">'+esc(dg.msg)+'</div>';
  h+='<div class="row" style="margin-top:12px"><button class="ghost" onclick="dgLocal()">ทดสอบในเครื่อง</button><button class="ghost" onclick="dgCheck()">ตรวจกับเซิร์ฟเวอร์</button></div>';
  h+='<div class="row" style="margin-top:8px"><button onclick="dgPush()">ทดสอบ push จากเซิร์ฟเวอร์</button><button class="ghost" onclick="dgReg()">ลงทะเบียนเครื่องใหม่</button></div>';
  h+='<div class="muted" style="margin-top:12px">ทดสอบ push: หลังกดแล้วปิดแอปได้เลย เซิร์ฟเวอร์จะส่งภายใน 1-5 นาที ถ้าไม่มา ให้ตรวจ GitHub Actions และ cron-job.org ว่ารันอยู่<br><br>บน Android: ไปที่ การตั้งค่า > แอป > Chrome (หรือแอปสมุดการบ้าน) > แบตเตอรี่ ตั้งเป็น "ไม่จำกัด" และเปิดการแจ้งเตือนของแอป ไม่งั้นระบบอาจปิดการทำงานเบื้องหลังจนแจ้งเตือนไม่มา</div></div>';
  return h}
var _bl5=window.bell;
window.bell=function(){return _bl5.apply(this,arguments)+diagCard()};

function fresh(){if(view==="bell")render()}
function uid(){return firebase.auth().currentUser.uid}
window.dgLocal=function(){if(!nfSupported()||!nfGranted()){dg.msg="ยังไม่ได้อนุญาตแจ้งเตือน กดกระดิ่งด้านบนก่อน";fresh();return}nfTest();dg.msg="ส่งแจ้งเตือนทดสอบในเครื่องแล้ว ถ้ามีเสียง/ป้ายเด้ง แปลว่าเครื่องแสดงแจ้งเตือนได้";fresh()};
window.dgCheck=function(){
  if(!FB.apiKey){dg.msg="ยังไม่ได้เชื่อมเซิร์ฟเวอร์";fresh();return}
  dg.msg="กำลังตรวจ...";fresh();
  fbInit().then(function(db){return db.collection("push").doc(uid()).get()}).then(function(d){
    if(!d.exists)dg.srv={miss:1};
    else{var x=d.data(),t=x.tt||{};dg.srv={ts:+x.ts||0,on:!!x.on,tt:!!t.on,cls:(t.classes||[]).length,n:(x.tokens||[]).length}}
    dg.msg="";fresh()}).catch(function(e){dg.msg="อ่านข้อมูลเซิร์ฟเวอร์ไม่ได้ ("+((e&&e.code)||"ผิดพลาด")+") ตรวจกฎ Firestore ของคอลเลกชัน push";fresh()})};
window.dgReg=function(){
  if(typeof pushReady!=="function"||!pushReady()){dg.msg="เครื่องนี้ยังลงทะเบียน push ไม่ได้ ต้องอนุญาตแจ้งเตือนก่อน";fresh();return}
  dg.msg="กำลังลงทะเบียนเครื่องใหม่...";fresh();
  fbInit().then(function(){if(!_msgJs)_msgJs=loadJs(G+"messaging-compat.js");return _msgJs})
  .then(function(){return firebase.messaging().deleteToken().catch(function(){})})
  .then(function(){S.pt=null;save();return pushRegister()})
  .then(function(){pushSync();if(window.ttPushSync)window.ttPushSync();dg.msg=S.pt?"ลงทะเบียนเครื่องใหม่สำเร็จ":"ยังไม่ได้ token ลองใหม่อีกครั้ง หรือตรวจค่า Firebase";setTimeout(dgCheck,1500);fresh()})
  .catch(function(){dg.msg="ลงทะเบียนไม่สำเร็จ ตรวจอินเทอร์เน็ตและค่า Firebase";fresh()})};
window.dgPush=function(){
  if(typeof pushReady!=="function"||!pushReady()){dg.msg="เครื่องนี้ยังไม่พร้อมรับ push ต้องอนุญาตแจ้งเตือนก่อน";fresh();return}
  dg.msg="กำลังส่งคำขอทดสอบ...";fresh();
  (S.pt?Promise.resolve():pushRegister()).then(function(){
    if(!S.pt)throw new Error("no token");
    pushSync();if(window.ttPushSync)window.ttPushSync();
    return fbInit()}).then(function(db){
    dg.req=Date.now();
    return db.collection("push").doc(uid()).set({testReq:dg.req,token:S.pt,tokens:firebase.firestore.FieldValue.arrayUnion(S.pt)},{merge:true})}).then(function(){
    dg.msg="ส่งคำขอแล้ว เซิร์ฟเวอร์จะส่งแจ้งเตือนทดสอบภายใน 1-5 นาที ปิดแอปแล้วรอดูที่แถบแจ้งเตือนได้เลย";fresh();poll(0)}).catch(function(){dg.msg="ส่งคำขอไม่สำเร็จ ลองกด \"ลงทะเบียนเครื่องใหม่\" ก่อน";fresh()})};
function poll(n){if(!dg.req||n>30)return;
  setTimeout(function(){fbInit().then(function(db){return db.collection("push").doc(uid()).get()}).then(function(d){var x=d.data()||{};
    if((+x.testDone||0)>=dg.req){dg.req=0;dg.msg=x.testOk>0?"✅ เซิร์ฟเวอร์ส่งแล้วถึง "+x.testOk+" เครื่อง ถ้ายังไม่เห็นแจ้งเตือน ให้ดูเรื่องแบตเตอรี่ด้านล่าง":"⚠️ เซิร์ฟเวอร์ส่งแล้วแต่ไม่ถึงเครื่อง (token เสีย) กด \"ลงทะเบียนเครื่องใหม่\"";fresh()}
    else poll(n+1)}).catch(function(){poll(n+1)})},15000)}

lastKey=keyNow();
})();
