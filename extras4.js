/* extras4.js : แจ้งเตือนให้สมบูรณ์
   - ลงทะเบียนเครื่องรับ push ทันทีที่อนุญาต (ไม่ต้องปิดเปิดแอป) และรีเฟรช token สม่ำเสมอ
   - กดแจ้งเตือนแล้วเข้าแชทของคนที่ทักมาโดยตรง (ทั้งตอนแอปเปิดอยู่และปิดอยู่)
   - เปิดแชทแล้วล้างแจ้งเตือนของแชทนั้นทิ้ง
   - หน้าแชทมีการ์ดชวนเปิดแจ้งเตือน ถ้ายังไม่เปิด
   วางข้าง index.html แล้วเพิ่ม <script src="extras4.js"></script> ต่อจาก extras3.js */
(function(){

/* ---------- 1) ลงทะเบียน push ---------- */
var lastEns=0;
function wantPush(){try{return typeof pushReady==="function"&&pushReady()&&S.nf&&(S.nf.on||(S.tt&&S.tt.on))&&nfGranted()}catch(e){return false}}
function ensurePush(force){
  if(!wantPush())return;
  var now=Date.now();
  if(!force&&S.pt&&now-lastEns<30*60*1000)return;
  lastEns=now;
  try{pushRegister().catch(function(){})}catch(e){}}
/* กดอนุญาตแล้วยังไม่มี token -> ลงทะเบียนเลย */
setInterval(function(){if(!document.hidden&&wantPush()&&!S.pt)ensurePush(1)},3000);
setTimeout(function(){ensurePush(1)},3500);
document.addEventListener("visibilitychange",function(){if(!document.hidden)ensurePush(0)});
window.addEventListener("online",function(){ensurePush(1)});

/* ---------- 2) กดแจ้งเตือนแล้วเข้าแชท ---------- */
function openChat(id){
  id=String(id||"");if(!id)return;
  nv("chats");
  if(S.friends.some(function(f){return f.id===id}))go("chat",id)}
try{var bc=new BroadcastChannel("hw-open");bc.onmessage=function(e){if(e.data&&e.data.chat)openChat(e.data.chat)}}catch(e){}
if(navigator.serviceWorker)navigator.serviceWorker.addEventListener("message",function(e){var d=e.data||{};if(d.type==="open-chat")openChat(d.chat)});
try{var q=new URLSearchParams(location.search).get("chat");
  if(q){setTimeout(function(){openChat(q)},900);try{history.replaceState(history.state,"",location.pathname)}catch(e){}}}catch(e){}

/* ---------- 3) เปิดแชทแล้วล้างแจ้งเตือนของแชทนั้น ---------- */
function clearN(id){try{navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){
  if(r.getNotifications)r.getNotifications({tag:"hwchat"+id}).then(function(l){l.forEach(function(n){n.close()})}).catch(function(){})})}).catch(function(){})}catch(e){}}
var _g4=window.go;window.go=function(v,id){var r=_g4.apply(this,arguments);if(v==="chat")clearN(id);return r};

/* ---------- 4) การ์ดชวนเปิดแจ้งเตือนในหน้าแชท ---------- */
var _ch=window.chats;
window.chats=function(){var h=_ch.apply(this,arguments);
  if(!FB.apiKey||(S.nf&&S.nf.on&&nfGranted()))return h;
  var can=nfSupported()&&Notification.permission!=="denied";
  var card='<div class="card"><b>เปิดแจ้งเตือนแชท</b><div class="muted" style="margin:4px 0 '+(can?'10':'0')+'px">'+esc(nfStatus())+'</div>'+(can?'<button style="width:100%" onclick="nfOn()">เปิดการแจ้งเตือน</button>':'')+'</div>';
  return h.replace("</h1></div>",function(){return "</h1></div>"+card})};
})();
