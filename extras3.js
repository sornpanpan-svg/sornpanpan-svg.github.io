/* extras3.js : ปรับแชท + ปุ่ม Back
   - ปุ่ม Back ของมือถือ = ย้อนกลับในแอป
   - แชท: แถบบนมีรูป/ชื่อเพื่อน + ปุ่มธีม 10 แบบ (ซิงก์ทั้งสองฝ่าย), ช่องพิมพ์ชิดแป้น,
     เปิดแล้วเห็นข้อความล่าสุดทันที, สื่อไม่มีกรอบ, เวลาอย่างเดียว, เสียงแสดงเป็นวินาที,
     จุดเขียว/แดงบอกอ่านแล้ว/ส่งแล้ว
   วางข้าง index.html แล้วเพิ่ม <script src="extras3.js"></script> ต่อจาก extras2.js (ไฟล์สุดท้าย) */
(function(){

/* ---------- ให้คีย์บอร์ดย่อหน้าเว็บจริง (Android Chrome) ---------- */
try{var vm=document.querySelector('meta[name=viewport]');if(vm&&!/interactive-widget/.test(vm.content))vm.content+=",interactive-widget=resizes-content"}catch(e){}

/* ---------- ปุ่ม Back ---------- */
var armed=false,armT=null;
function buf(){try{history.pushState({app:1},"")}catch(e){}}
try{history.replaceState({app:0},"");buf()}catch(e){}
window.addEventListener("popstate",function(){
  var ov=document.getElementById("ctp")||document.getElementById("x2v")||document.getElementById("ins");
  if(ov){ov.remove();buf();return}
  var lock=document.getElementById("lock");
  if(lock&&!lock.hidden){buf();return}
  var canBack=(typeof hist!=="undefined"&&hist.length>0)||(typeof view!=="undefined"&&view!=="home");
  if(canBack){armed=false;back();buf();return}
  if(armed){clearTimeout(armT);history.back();return}
  armed=true;buf();
  if(typeof toast==="function")toast("กดย้อนกลับอีกครั้งเพื่อออกจากแอป");
  clearTimeout(armT);armT=setTimeout(function(){armed=false},2000)});

/* ---------- ธีมแชท 10 แบบ ---------- */
/* id, ชื่อ, pur(สีข้อความของเรา), bg, card(ข้อความเพื่อน), text, muted, line, ink(แถบพิมพ์), พื้นหลัง */
var CT=[
["c1","พีชโรส","#e0508b","#fff1f5","#ffe0ea","#3a1624","#94606f","#f4c3d2","#8f2a52","linear-gradient(#fff1f5,#ffdbe6)"],
["c2","ทะเลฟ้า","#0a7fa8","#eaf8ff","#d3eefa","#06293a","#3f6b7e","#b6e0f0","#064a66","linear-gradient(#d5f1ff,#a9e0f2)"],
["c3","ป่าเขียว","#2f8f4e","#f0f9ec","#dcefd3","#14301c","#53705a","#c5e2b8","#1f5d34","linear-gradient(#e3f5d6,#c4e3ae)"],
["c4","ลาเวนเดอร์","#7c3aed","#f5f0ff","#e6dbff","#24124a","#6f5d96","#d6c6f5","#4a2397","linear-gradient(#f1e9ff,#d9c8fb)"],
["c5","ส้มตะวัน","#e2563b","#fff3e8","#ffe1cc","#3a1a10","#8f5b46","#f6c9aa","#8a2f1d","linear-gradient(#ffe2bd,#ffb89f 60%,#e8a9cb)"],
["c6","ใบไม้ร่วง","#b45309","#fff7ec","#fbe3c4","#3b1f0e","#8a6246","#f0c9a0","#7a3410","linear-gradient(#ffe6bd,#f3b48a)"],
["c7","ราตรี","#5b6cff","#0f1226","#1d2245","#eceeff","#9aa0d0","#2b3160","#2a3070","linear-gradient(#0a0c1f,#161a3a)"],
["c8","นีออน","#a23cff","#0b0b14","#1a1a33","#f0fbff","#8fa3c0","#2a2a55","#2b1b55","radial-gradient(circle at 85% 10%,#ff2bd633,transparent 45%),radial-gradient(circle at 10% 85%,#00e5ff2e,transparent 50%),linear-gradient(#07070f,#101024)"],
["c9","ออโรร่า","#129a80","#06101e","#0e2438","#e9fff9","#8db4ae","#1b3a52","#10705f","linear-gradient(#030b17,#0a2a3c)"],
["c10","ดำเท่","#2563eb","#000000","#1c1c1e","#f2f2f7","#98989f","#2c2c2e","#2c2c2e","#000"]];
function ctById(id){for(var i=0;i<CT.length;i++)if(CT[i][0]===id)return CT[i];return null}
S.cth=S.cth||{};

var css="";
CT.forEach(function(t){css+='html:root[data-ct="'+t[0]+'"]{--pur:'+t[2]+' !important;--bg:'+t[3]+';--card:'+t[4]+';--chip:'+t[4]+';--text:'+t[5]+';--muted:'+t[6]+';--line:'+t[7]+';--ink:'+t[8]+';--onink:#fff;--mix:'+t[3]+';--ctbg:'+t[9]+'}\n'});
css+=`
#ctl{position:fixed;inset:0;z-index:-1;pointer-events:none;display:none;background-color:var(--bg);background-image:var(--ctbg,none)}
html[data-ct] #ctl{display:block}
html[data-ct] #bgl,html[data-ct] #fxl{display:none}
html[data-ct] body.hasbg #app{background:transparent}
html[data-view=chat]{padding-bottom:0!important}
html[data-view=chat] #app{padding:0 14px!important;min-height:100vh}
.chh{transform:translateY(var(--vt,0px));position:fixed;top:0;left:0;right:0;z-index:9;max-width:520px;margin:0 auto;display:flex;align-items:center;gap:6px;padding:calc(8px + env(safe-area-inset-top,0px)) 8px 8px 4px;background:color-mix(in srgb,var(--bg) 90%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.chh .av{width:40px;height:40px;font-size:22px}
.chn{flex:1;min-width:0;font-size:18px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chh .ib svg{width:24px;height:24px}
.msgs{display:flex;flex-direction:column;gap:4px;padding:64px 0 calc(var(--cbh,76px) + var(--kb,0px) + 8px)}
.cb2{transform:translateY(calc(-1 * var(--kb,0px)))}
.cb2{display:block!important;max-width:none!important;width:100%!important;left:0;right:0;margin:0!important;padding:0!important;background:transparent}
.cb2 .pl2{display:flex;width:100%;max-width:none;min-width:0;margin:0;border-radius:22px 22px 0 0;min-height:60px;padding:8px 12px calc(8px + max(0px,env(safe-area-inset-bottom,0px) - var(--kb,0px)))}
.pl2 #cin{flex:1;min-width:0;max-height:112px;overflow-y:auto;padding:10px 6px;font-size:17px;line-height:1.35;outline:0;white-space:pre-wrap;overflow-wrap:anywhere;background:transparent;color:inherit;border:0;-webkit-user-select:text;user-select:text;cursor:text}
.pl2 #cin:empty::before{content:attr(data-ph);opacity:.5;pointer-events:none}
.bub{max-width:80%}
.bub.med{background:transparent!important;padding:0!important;border-radius:0!important;color:var(--text)!important;white-space:normal}
.bub.med .btm{color:var(--muted);padding:2px 4px 0!important}
.btm{display:flex;align-items:center;gap:5px;font-size:11px;opacity:.75;margin-top:3px}
.bub.mine .btm{justify-content:flex-end}
.rd{width:7px;height:7px;border-radius:50%;display:inline-block;background:#ef4444;flex:none;box-shadow:0 0 0 1px rgba(255,255,255,.55)}
.rd.on{background:#22c55e}
.dch{align-self:center;font-size:12px;color:var(--muted);background:var(--card);padding:3px 12px;border-radius:12px;margin:10px 0 4px}
.aud{display:flex;align-items:center;gap:10px;min-width:190px;padding:7px 14px 7px 7px;border-radius:26px;background:var(--card);color:var(--text)}
.bub.mine .aud{background:var(--pur);color:#fff}
.aud .ap{width:36px;height:36px;min-height:36px;padding:0;border-radius:50%;display:grid;place-items:center;background:rgba(127,127,127,.28);color:inherit;flex:none}
.aud .ap svg{width:18px;height:18px}
.aud .ip{display:none}.aud.pl .ip{display:block}.aud.pl .ipl{display:none}
.aud .abar{flex:1;height:4px;border-radius:2px;background:rgba(127,127,127,.35);overflow:hidden}
.aud .abar i{display:block;height:100%;width:0;background:currentColor}
.aud .adur{font-size:14px;font-weight:600;flex:none}
.aud audio{display:none}
#ctp{position:fixed;inset:0;z-index:65;display:flex;align-items:flex-end;justify-content:center}
#ctp .bk{position:absolute;inset:0;background:rgba(10,10,25,.5);animation:x2f .2s}
#ctp .sh{position:relative;width:100%;max-width:520px;background:var(--bg);color:var(--text);border-radius:26px 26px 0 0;padding:20px 16px calc(18px + env(safe-area-inset-bottom,0px));animation:x2u .3s}
#ctp h3{margin:0 0 4px;font-size:20px;text-align:center}#ctp p{margin:0 0 14px;text-align:center;color:var(--muted);font-size:14px}
.ctg{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:12px}
.cts{min-height:0;background:transparent;color:var(--text);font-weight:400;padding:6px 0;display:flex;flex-direction:column;align-items:center;gap:5px;font-size:11px;border-radius:12px}
.cts .cs{width:46px;height:46px;border-radius:50%;border:2px solid var(--line)}
.cts.on .cs{border-color:var(--text);box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--pur)}
`;
var st3=document.createElement("style");st3.textContent=css;document.head.appendChild(st3);
var ctl=document.createElement("div");ctl.id="ctl";
var fx=document.getElementById("fxl");document.body.insertBefore(ctl,fx?fx.nextSibling:document.body.firstChild);

function ctKey(){return S.code&&vid?pairId(S.code,vid):""}
function ctApply(){var d=document.documentElement,t=view==="chat"?ctById((S.cth||{})[ctKey()]||""):null;
  if(t)d.setAttribute("data-ct",t[0]);else d.removeAttribute("data-ct");
  try{syncBar()}catch(e){}}
window.ctOpen=function(){if(document.getElementById("ctp"))return;var cur=(S.cth||{})[ctKey()]||"",d=document.createElement("div");d.id="ctp";
  d.innerHTML='<div class="bk" onclick="ctClose()"></div><div class="sh"><h3>ธีมแชท</h3><p>เปลี่ยนแล้วทั้งสองฝ่ายจะเห็นธีมเดียวกัน</p><div class="ctg">'+
   CT.map(function(t){return '<button class="cts'+(cur===t[0]?' on':'')+'" onclick="ctSet(\''+t[0]+'\')"><span class="cs" style="background:linear-gradient(135deg,'+t[3]+' 50%,'+t[2]+' 50%)"></span>'+t[1]+'</button>'}).join("")+
   '</div><button class="ghost" style="width:100%" onclick="ctSet(\'\')">ใช้ตามธีมแอป</button></div>';
  document.body.appendChild(d)};
window.ctClose=function(){var e=document.getElementById("ctp");if(e)e.remove()};
window.ctSet=function(id){if(!chatPeer||!S.code||!chatKey){toast("กำลังเชื่อมต่อ ลองอีกครั้งในไม่กี่วินาที");return}
  S.cth=S.cth||{};S.cth[chatKey]=id;_save();ctApply();ctClose();
  fbInit().then(function(db){var me=firebase.auth().currentUser.uid;
    return db.collection("messages").add({chat:chatKey,from:S.code,fromUid:me,uids:[me,chatPeer],type:"theme",theme:id,text:"",ts:Date.now()})})
  .catch(function(e){toast(e&&e.code==="permission-denied"?"เปลี่ยนธีมให้เพื่อนไม่ได้: Firestore ยังไม่อนุญาต":"ส่งธีมให้เพื่อนไม่สำเร็จ")})};

/* ---------- ตัวช่วย ---------- */
function p2(n){return String(n).padStart(2,"0")}
function fmtHM(ms){var d=new Date(ms);return p2(d.getHours())+":"+p2(d.getMinutes())}
function dayLabel(k){var n=new Date(),t=ymd(n);n.setDate(n.getDate()-1);return k===t?"วันนี้":k===ymd(n)?"เมื่อวาน":fmtD(k)}
function fmtDur(s){s=Math.round(+s||0);if(s<=0)return "เสียง";if(s<60)return s+" วิ";var m=Math.floor(s/60),r=s%60;return m+" นาที"+(r?" "+r+" วิ":"")}
function scBottom(){var e=document.scrollingElement||document.documentElement;window.scrollTo(0,e.scrollHeight)}
var peerUpto=0,myUpto=0,paintPend=0,stickUntil=0;
var PLAY='<svg class="ipl" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg><svg class="ip" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
var PAL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.8 0-1.2-1-1.6-1-2.7 0-.9.7-1.5 1.7-1.5H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/></svg>';

/* ---------- หน้าแชท + แถบพิมพ์ ---------- */
var CE=(function(){var d=document.createElement("div");try{d.contentEditable="plaintext-only"}catch(e){}return d.contentEditable==="plaintext-only"?"plaintext-only":"true"})();
window.chat=function(){var f=getP(vid);if(!f||f.id==="me")return hd("แชท");
  return '<div class="chh"><button class="ib" aria-label="กลับ" onclick="back()" style="font-size:30px">‹</button><div onclick="go(\'prof\',\''+esc(f.id)+'\')" style="display:flex;align-items:center;gap:10px;flex:1;min-width:0;cursor:pointer">'+av(f,0)+'<div class="chn">'+esc(f.name)+'</div></div><button class="ib" aria-label="ธีมแชท" onclick="ctOpen()">'+PAL+'</button></div>'+
  '<div id="msgs" class="msgs"></div><input id="cf" type="file" accept="image/*,video/*" hidden onchange="pickMedia(this)"><input id="cc" type="file" accept="image/*" capture hidden onchange="pickMedia(this)"><input id="cv" type="file" accept="video/*" capture hidden onchange="pickMedia(this)"><div class="cb2"><div class="pl2" id="cb2">'+barHtml()+'</div></div>'};
window.barHtml=function(){
  if(recOn)return '<button class="pb" aria-label="ยกเลิก" onclick="recStop(0)">'+IC.bin+'</button><div class="rec"><i></i><span id="rt">0:00</span><span style="opacity:.7">กำลังอัดเสียง...</span></div><button class="pb snd on" aria-label="ส่งเสียง" onclick="recStop(1)">'+X2.ret+'</button>';
  return '<button class="pb" aria-label="เพิ่ม" onclick="x2menu(\'a\')">'+X2.plus+'</button><div id="cin" contenteditable="'+CE+'" role="textbox" aria-label="พิมพ์ข้อความ" data-ph="พิมพ์ข้อความ..." spellcheck="false" enterkeyhint="send" oninput="ciIn(this)" onkeydown="ciKey(event)"></div><button class="pb" aria-label="อัดเสียง" onclick="recStart()">'+IC.mic+'</button><button class="pb sm" aria-label="ตัวเลือกเพิ่มเติม" onclick="x2menu(\'b\')">'+X2.chev+'</button><button id="mb" class="pb snd'+(chatDraft.trim()?' on':'')+'" aria-label="ส่ง" onclick="sendMsg()">'+X2.ret+'</button>'};
/* ช่องพิมพ์แบบ contenteditable ไม่ใช่ input -> ไม่มีแถบ autofill (กุญแจ/บัตร/พิน) ของ Chrome คั่นเหนือแป้น */
window.ciIn=function(el){if(el.textContent===""&&el.innerHTML!=="")el.innerHTML="";if(el.textContent.length>500)el.textContent=el.textContent.slice(0,500);chatDraft=el.textContent;mbDraw()};
window.ciKey=function(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMsg()}};
function ciInit(){var el=document.getElementById("cin");if(!el||el._ci)return;el._ci=1;
  try{Object.defineProperty(el,"value",{get:function(){return el.textContent},set:function(v){el.textContent=v}})}catch(e){}
  if(chatDraft)el.textContent=chatDraft;
  el.addEventListener("paste",function(e){e.preventDefault();var t=((e.clipboardData||window.clipboardData).getData("text")||"").replace(/\s*\n\s*/g," ");document.execCommand("insertText",false,t)})}
var _bd=window.barDraw;window.barDraw=function(){_bd();ciInit()};
var _sm=window.sendMsg;window.sendMsg=function(){_sm.apply(this,arguments);mbDraw()};

/* ---------- วาดข้อความ ---------- */
function mediaBusy(box){return [].some.call(box.querySelectorAll("audio,video"),function(a){return !a.paused&&!a.ended})}
window.bubBody=function(m){var u;
  if(m.type==="img"){u=mUrl(m);return u?'<img class="cimg" alt="" src="'+u+'" onclick="x2view(this.src)">':ph}
  if(m.type==="vid"){u=mUrl(m);return u?'<video class="cvid" src="'+u+'" controls playsinline preload="metadata"></video>':ph}
  if(m.type==="aud"){u=mUrl(m);return u?'<div class="aud" data-d="'+(+m.dur||0)+'"><button class="ap" aria-label="เล่นเสียง" onclick="audTog(this)">'+PLAY+'</button><div class="abar"><i></i></div><span class="adur">'+fmtDur(m.dur)+'</span><audio src="'+u+'" preload="metadata"></audio></div>':ph}
  return esc(m.text)};
window.audTog=function(b){var w=b.closest(".aud"),a=w.querySelector("audio");if(!a.paused){a.pause();return}
  [].forEach.call(document.querySelectorAll("#msgs audio"),function(o){if(o!==a)o.pause()});a.play().catch(function(){})};
["play","pause","ended","timeupdate","loadedmetadata"].forEach(function(ev){document.addEventListener(ev,function(e){var a=e.target;if(!a||a.tagName!=="AUDIO"){if(a&&a.tagName==="VIDEO"&&(ev==="pause"||ev==="ended")&&paintPend){paintPend=0;chatPaint(0)}return}
  var w=a.closest&&a.closest(".aud");if(!w)return;
  if(ev==="play")w.classList.add("pl");
  else if(ev==="pause"||ev==="ended"){w.classList.remove("pl");if(ev==="ended"){var i0=w.querySelector(".abar i");if(i0)i0.style.width="0"}if(paintPend){paintPend=0;chatPaint(0)}}
  else if(ev==="timeupdate"){var d=+w.dataset.d||(isFinite(a.duration)?a.duration:0),i=w.querySelector(".abar i");if(i&&d)i.style.width=Math.min(100,a.currentTime/d*100)+"%"}
  else if(ev==="loadedmetadata"){if(!(+w.dataset.d)&&isFinite(a.duration)&&a.duration>0){w.dataset.d=a.duration;w.querySelector(".adur").textContent=fmtDur(a.duration)}}},true)});
window.chatPaint=function(stick){var box=document.getElementById("msgs");if(!box)return;
  var e=document.scrollingElement||document.documentElement,near=stick||(window.innerHeight+window.scrollY>=e.scrollHeight-160);
  if(mediaBusy(box)){paintPend=1;return}
  var html;
  if(chatErr)html='<div class="card muted">'+esc(chatErr)+'</div>';
  else if(!chatMsgs.length)html='<div class="card muted">ยังไม่มีข้อความ ลองทักเพื่อนได้เลย</div>';
  else{var last="";html=chatMsgs.map(function(m){var me=m.from===S.code,k=ymd(new Date(m.ts)),chip="";if(k!==last){last=k;chip='<div class="dch">'+dayLabel(k)+'</div>'}
    return chip+'<div class="bub '+(me?'mine':'oth')+(m.type?' med':'')+'">'+bubBody(m)+'<div class="btm">'+fmtHM(m.ts)+(me?'<span class="rd'+(m.ts<=peerUpto?' on':'')+'"></span>':'')+'</div></div>'}).join("")}
  if(box._sig!==html){box.innerHTML=html;box._sig=html}
  if(stick){stickUntil=Date.now()+1800;requestAnimationFrame(scBottom);setTimeout(scBottom,120)}
  if(near)scBottom()};
/* รูป/วิดีโอโหลดเสร็จแล้วความสูงเปลี่ยน: ถ้าเพิ่งเปิดแชท ให้ยังชิดล่างสุด */
["load","loadedmetadata"].forEach(function(ev){document.addEventListener(ev,function(e){var t=e.target;if(t&&(t.tagName==="IMG"||t.tagName==="VIDEO")&&t.closest&&t.closest("#msgs")&&Date.now()<stickUntil)scBottom()},true)});

/* ---------- เชื่อมแชท + อ่านแล้ว + ธีมซิงก์ ---------- */
function markRead(){if(view!=="chat"||document.hidden||!chatPeer||!S.code||!chatKey)return;
  var mx=0;chatMsgs.forEach(function(m){if(m.from!==S.code&&m.ts>mx)mx=m.ts});if(mx<=myUpto)return;
  var prev=myUpto,key=chatKey,peer=chatPeer;myUpto=mx;
  fbInit().then(function(db){var me=firebase.auth().currentUser.uid;
    return db.collection("messages").add({chat:key,from:S.code,fromUid:me,uids:[me,peer],type:"read",upto:mx,text:"",ts:Date.now()})}).catch(function(){if(chatKey===key)myUpto=prev})}
document.addEventListener("visibilitychange",function(){if(!document.hidden)markRead()});
var _cs=window.chatStop;window.chatStop=function(){_cs();peerUpto=0;myUpto=0;paintPend=0};
window.chatMount=function(){var f=getP(vid);if(!f||f.id==="me")return;
  if(!S.code){chatErr="กำลังสร้าง ID ของคุณ ลองเข้าใหม่ในไม่กี่วินาที";syncMe();chatPaint(1);return}
  var key=pairId(S.code,f.id);if(chatKey===key&&chatUnsub){chatPaint(1);return}
  chatStop();chatKey=key;chatPaint(1);
  fbInit().then(function(db){var me=firebase.auth().currentUser.uid;
    var peer=f.uid?Promise.resolve(f.uid):db.collection("users").doc(f.id).get().then(function(d){if(!d.exists)throw 0;f.uid=d.data().owner;_save();return f.uid});
    return peer.then(function(fu){if(chatKey!==key)return;chatPeer=fu;
      chatUnsub=db.collection("messages").where("uids","array-contains",me).where("chat","==",key).onSnapshot(function(snap){
        if(chatKey!==key)return;var l=[],pu=0,mu=0,tb=null;
        snap.forEach(function(d){var x=d.data();
          if(x.type==="part"){(PARTS[x.mid]=PARTS[x.mid]||{})[x.i]=x.data;return}
          if(x.type==="read"){var u=+x.upto||0;if(x.from===S.code){if(u>mu)mu=u}else if(u>pu)pu=u;return}
          if(x.type==="theme"){if(!tb||(+x.ts||0)>tb.ts)tb={ts:+x.ts||0,t:String(x.theme||"")};return}
          l.push({id:d.id,from:String(x.from||""),text:String(x.text||"").slice(0,500),ts:+x.ts||0,type:x.type||"",mid:x.mid||"",n:+x.n||0,dur:+x.dur||0})});
        l.sort(function(a,b){return a.ts-b.ts});
        var first=chatFirst;chatFirst=0;chatErr="";chatMsgs=l.slice(-100);peerUpto=pu;if(mu>myUpto)myUpto=mu;
        if(tb&&(tb.t===""||ctById(tb.t))){S.cth=S.cth||{};if((S.cth[key]||"")!==tb.t){S.cth[key]=tb.t;_save();ctApply()}}
        chatPaint(first?1:0);markRead()},
      function(e){var c=e&&e.code||"";chatErr=c==="permission-denied"?"Firebase ยังไม่อนุญาตให้อ่านแชท ต้องเพิ่มกฎของ messages ใน Firestore":c==="failed-precondition"?"Firestore ต้องสร้าง Index สำหรับแชท ("+((e.message||"").match(/https:\/\/\S+/)||[""])[0]+")":"อ่านข้อความไม่ได้ ตรวจอินเทอร์เน็ต";chatPaint(1)})})
  }).catch(function(){if(chatKey===key){chatErr="เชื่อมต่อแชทไม่ได้ ลองใหม่อีกครั้ง";chatPaint(1)}})};

/* ---------- render: ไม่วาดหน้าแชทซ้ำตอนมีรีเฟรชเบื้องหลัง (กันคีย์บอร์ดหุบ/เด้งลงล่าง) ---------- */
var _r3=window.render,lastV="",lastId=null;
function cbMeasure(){var b=document.querySelector(".cb2");if(b)document.documentElement.style.setProperty("--cbh",b.offsetHeight+"px")}
window.render=function(){
  if(view==="chat"&&lastV==="chat"&&lastId===vid&&document.getElementById("msgs"))return;
  document.documentElement.setAttribute("data-view",view);
  var r=_r3.apply(this,arguments);lastV=view;lastId=vid;
  try{ctApply();ciInit();cbMeasure();kbFix()}catch(e){}
  return r};

/* ---------- คีย์บอร์ด: ให้ข้อความล่าสุดชิดช่องพิมพ์ ---------- */
function kbFix(){var v=window.visualViewport;if(!v)return;var r=document.documentElement.style;r.setProperty("--kb",Math.max(0,Math.round(window.innerHeight-v.height-v.offsetTop))+"px");r.setProperty("--vt",Math.max(0,Math.round(v.offsetTop))+"px")}
function inCin(){var a=document.activeElement;return view==="chat"&&a&&a.id==="cin"}
if(window.visualViewport){["resize","scroll"].forEach(function(ev){visualViewport.addEventListener(ev,function(){kbFix();cbMeasure();if(inCin())scBottom()})})}
document.addEventListener("focusin",function(e){if(e.target&&e.target.id==="cin"){kbFix();[60,250,500].forEach(function(t){setTimeout(function(){if(inCin()){kbFix();scBottom()}},t)})}});

/* วาดหน้าปัจจุบันใหม่ด้วยโค้ดชุดนี้ */
lastV="";render();
})();
