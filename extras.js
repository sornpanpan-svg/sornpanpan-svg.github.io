/* extras.js : เพิ่มระบบเพื่อนด้วย ID, พื้นหลังจากรูป, แจ้งเตือนกำหนดส่ง, โหมดธีม 6 แบบ
   วางไฟล์นี้ข้าง index.html แล้วเพิ่มบรรทัด <script src="extras.js"></script> ก่อน </body> */

/* ===== ใส่ค่า Firebase ของคุณตรงนี้ (ไม่ใส่ = ระบบเพื่อนจะยังไม่เปิด) ===== */
var FB={apiKey:"AIzaSyAMG_-H_KFuVKSp6yZXsWVxX87XiA-vOv4",authDomain:"sornpan.firebaseapp.com",projectId:"sornpan",appId:"1:933304929485:web:342f19a140144bbbff6d84"};

/* ---------- เตรียมข้อมูล ---------- */
S.nf=Object.assign({on:false,lead:1,hour:8,snd:true},S.nf||{});S.nl=S.nl||{};S.mode=S.mode||"";S.bg=S.bg||null;S.bgs=S.bgs==null?65:S.bgs;if(S.fx===undefined)S.fx=!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);S.code=S.code||null;
var _save=window.save,_st,busy=0,fmsg="";
window.save=function(){_save();clearTimeout(_st);_st=setTimeout(syncMe,3000)};
/* ลบเพื่อนปลอมของเดิม เหลือเฉพาะเพื่อนที่เพิ่มด้วย ID จริง */
S.friends=S.friends.filter(function(f){return f.real});
S.parties.forEach(function(p){p.m=p.m.filter(function(i){return S.friends.some(function(f){return f.id===i})})});
_save();

/* ---------- โหมดธีม + พื้นหลัง ---------- */
var MODES=[["","🎨 ปกติ"],["sakura","🌸 ซากุระ"],["sea","🌊 ทะเล"],["space","🪐 อวกาศ"],["nature","🌿 ธรรมชาติ"],["sunset","🌇 พระอาทิตย์ตก"],["neon","🌃 ไซเบอร์นีออน"],["aurora","🌌 ออโรร่า"],["snow","❄️ หิมะ"],["autumn","🍂 ใบไม้ร่วง"]];
var css=`
.mg{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mg button{background:var(--chip);color:var(--text);font-weight:400;padding:0 8px}.mg button.on{background:var(--ink);color:var(--onink);font-weight:600}
#bgl{position:fixed;inset:0;z-index:-1;pointer-events:none;background-image:var(--bgimg,none);background-size:var(--bgsz,cover);background-position:center;background-repeat:var(--bgrp,no-repeat)}
.hname{font-size:clamp(30px,10vw,44px)!important;font-weight:700;line-height:1.15;letter-spacing:-.3px;overflow-wrap:anywhere;word-break:break-word;color:var(--text);margin:0}
body.hasbg #app{background:color-mix(in srgb,var(--bg) 58%,transparent)}
html:root[data-mode=sakura]{--onink:#fff;--pur:#d6457a;--bg:#fff3f7;--card:#ffe4ec;--text:#3a1624;--muted:#94606f;--line:#f4c3d2;--ink:#8f2a52;--mix:#fff3f7;--chip:#fbd0de;--lime:#ffd6e4;--bgimg:radial-gradient(circle at 20% 10%,#ffd0e0,transparent 45%),radial-gradient(circle at 85% 80%,#ffbcd3,transparent 50%),linear-gradient(#fff3f7,#ffe9f0)}
html:root[data-mode=sea]{--onink:#fff;--pur:#0a7fa8;--bg:#eefaff;--card:#d9f1fb;--text:#06293a;--muted:#3f6b7e;--line:#b6e0f0;--ink:#064a66;--mix:#eefaff;--chip:#c4e8f6;--lime:#7fe3e0;--bgimg:linear-gradient(#bdeaff,#e8f9ff 45%,#8fd6ec)}
html:root[data-mode=space]{--onink:#fff;--pur:#8b7cff;--bg:#0a0a1f;--card:#171738;--text:#eceaff;--muted:#a4a2d0;--line:#2a2a5a;--ink:#2a2a5e;--mix:#0f0f2a;--chip:#222252;--lime:#7dffe0;--bgimg:radial-gradient(1.5px 1.5px at 20px 30px,#fff,transparent),radial-gradient(1px 1px at 90px 80px,#ffffffb0,transparent),radial-gradient(1.5px 1.5px at 130px 20px,#cfe,transparent),radial-gradient(circle at 15% 20%,#3b2a8c66,transparent 40%),radial-gradient(circle at 80% 70%,#0e5f9a55,transparent 45%),linear-gradient(#05051a,#0d0d33);--bgsz:150px 150px,150px 150px,150px 150px,cover,cover,cover;--bgrp:repeat,repeat,repeat,no-repeat,no-repeat,no-repeat}
html:root[data-mode=nature]{--onink:#fff;--pur:#2f8f4e;--bg:#f2f9ee;--card:#e1f1d9;--text:#14301c;--muted:#53705a;--line:#c5e2b8;--ink:#1f5d34;--mix:#f2f9ee;--chip:#d3ebc7;--bgimg:linear-gradient(#dff3d0,#f4fbe9 50%,#cfe8b8)}
html:root[data-mode=sunset]{--onink:#fff;--pur:#e2563b;--bg:#fff4ea;--card:#ffe3cf;--text:#3a1a10;--muted:#8f5b46;--line:#f6c9aa;--ink:#8a2f1d;--mix:#fff4ea;--chip:#fcd5b8;--lime:#ffd166;--bgimg:linear-gradient(#ffd8a8,#ffb199 55%,#e7a6c9)}
html:root[data-mode=neon]{--onink:#fff;--pur:#7a3cff;--bg:#0b0b14;--card:#15152a;--text:#f0fbff;--muted:#8fa3c0;--line:#26264a;--ink:#23234a;--mix:#10101e;--chip:#1e1e3a;--lime:#ff2bd6;--bgimg:radial-gradient(circle at 80% 10%,#ff2bd633,transparent 40%),radial-gradient(circle at 10% 80%,#00e5ff2e,transparent 45%),linear-gradient(#07070f,#101024)}
html:root[data-mode=aurora]{--onink:#fff;--pur:#17a589;--bg:#06101e;--card:#0e2136;--text:#e9fff9;--muted:#8db4ae;--line:#1b3a52;--ink:#10705f;--mix:#0a1a2c;--chip:#143049;--lime:#7dffd0;--bgimg:linear-gradient(#030b17,#0a1f33 60%,#08263a)}
html:root[data-mode=snow]{--onink:#fff;--pur:#3a7bd5;--bg:#eef5fc;--card:#dcebf8;--text:#10253d;--muted:#58708a;--line:#bcd5ee;--ink:#1d4f8f;--mix:#eef5fc;--chip:#cbe0f4;--lime:#bfe3ff;--bgimg:linear-gradient(#bcd8f2,#e6f1fb 50%,#f6faff)}
html:root[data-mode=autumn]{--onink:#fff;--pur:#c2571a;--bg:#fff6ec;--card:#fde4c8;--text:#3b1f0e;--muted:#8a6246;--line:#f0c9a0;--ink:#7a3410;--mix:#fff6ec;--chip:#f9d7b0;--lime:#ffcf70;--bgimg:linear-gradient(#ffd9a8,#ffeed8 50%,#f3b48a)}
#fxl{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
.fx{position:absolute;pointer-events:none;will-change:transform,opacity}
.fx.dn{top:0;animation-name:fxdown;animation-timing-function:linear;animation-iteration-count:infinite}
.fx.up{top:0;animation-name:fxup;animation-timing-function:linear;animation-iteration-count:infinite}
.fx.fl{animation-name:fxfl;animation-timing-function:ease-in-out;animation-iteration-count:infinite;animation-direction:alternate}
.fx.tw{animation-name:fxtw;animation-timing-function:ease-in-out;animation-iteration-count:infinite}
.fx.sh{height:2px;width:90px;background:linear-gradient(to right,#fff,transparent);animation-name:fxshoot;animation-timing-function:linear;animation-iteration-count:infinite;opacity:0}
.fx.sc{left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,#ff2bd6,#00e5ff,transparent);box-shadow:0 0 14px #ff2bd6;animation:fxscan 9s linear infinite;opacity:.5}
.fx.orb{border-radius:50%}
@keyframes fxdown{0%{transform:translate3d(0,-12vh,0) rotate(0);opacity:0}8%{opacity:1}92%{opacity:1}100%{transform:translate3d(var(--dx),112vh,0) rotate(var(--rot));opacity:0}}
@keyframes fxup{0%{transform:translate3d(0,112vh,0);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translate3d(var(--dx),-12vh,0);opacity:0}}
@keyframes fxfl{from{transform:translate3d(0,0,0) scale(1)}to{transform:translate3d(var(--dx),var(--dy),0) scale(1.15)}}
@keyframes fxtw{0%,100%{opacity:.15;transform:scale(.7)}50%{opacity:1;transform:scale(1.25)}}
@keyframes fxshoot{0%{transform:translate3d(0,0,0) rotate(-35deg);opacity:0}3%{opacity:1}14%{transform:translate3d(-300px,210px,0) rotate(-35deg);opacity:0}100%{transform:translate3d(-300px,210px,0) rotate(-35deg);opacity:0}}
@keyframes fxscan{from{transform:translateY(-4vh)}to{transform:translateY(104vh)}}
@media (prefers-reduced-motion:reduce){.fx{animation-play-state:paused}}
input[type=range]{padding:0;border:0;background:transparent;accent-color:var(--pur);height:32px;width:100%;margin:0}
.fxb{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px}.fxb span{flex:1}
.fxb button{flex:none;min-width:84px;background:var(--chip);color:var(--text);font-weight:400}.fxb button.on{background:var(--ink);color:var(--onink);font-weight:600}
.bdg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.bdg .b{background:var(--card);border-radius:20px;padding:14px 6px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px;opacity:.45;filter:grayscale(1)}
.bdg .b.on{opacity:1;filter:none;background:color-mix(in srgb,var(--pur) 14%,var(--mix));box-shadow:inset 0 0 0 2px var(--lime)}
.bdg i{font-style:normal;font-size:30px}.bdg b{font-size:15px}.bdg span{font-size:12px;color:var(--muted)}
#app{padding-bottom:104px!important}.post img{width:100%;border-radius:14px;margin:8px 0}
`;
css+=`
#nav{position:fixed;left:0;right:0;bottom:0;z-index:8;max-width:560px;margin:0 auto;background:var(--bg);border-radius:24px 24px 0 0;box-shadow:0 -6px 24px rgba(0,0,0,.10);display:flex;align-items:center;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px))}
#nav button{background:transparent;color:var(--text);flex:1;min-height:52px;padding:0;border-radius:0;display:flex;align-items:center;justify-content:center;position:relative}
#nav .pl{width:64px;height:46px;border-radius:23px;display:flex;align-items:center;justify-content:center;transition:background .2s}
#nav button.on .pl{background:var(--card)}
#nav svg{width:28px;height:28px;display:block}
#nav .nb{position:absolute;top:1px;left:calc(50% + 6px);min-width:22px;height:22px;border-radius:11px;background:#f33a5a;color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 5px;border:2px solid var(--bg)}
#nav .nav-av{width:30px;height:30px;border-radius:50%;overflow:hidden;background:var(--chip);display:flex;align-items:center;justify-content:center;font-size:18px;border:1.5px solid var(--line)}
#nav button.on .nav-av{border-color:var(--text)}
#nav .nav-av img{width:100%;height:100%;object-fit:cover}
.cal{background:var(--card);border-radius:24px;padding:16px 12px 12px}
.cal .ch{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;padding:0 4px}
.cal .ch b{font-size:19px}
.cal .ch .cn{display:flex;gap:6px;align-items:center}
.cal .ch button{min-height:36px;width:36px;padding:0;border-radius:50%;background:var(--bg);color:var(--text);font-size:20px;line-height:1}
.cal .ch button.td{width:auto;padding:0 12px;font-size:14px;border-radius:18px;font-weight:600}
.cg{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center}
.cg .dw{font-size:13px;color:var(--muted);padding:4px 0}
.cg .dw:first-child,.cg .dw:last-child{color:#d64545}
.cg button.cdy{min-height:0;height:44px;padding:0;border-radius:14px;background:transparent;color:var(--text);font-weight:400;font-size:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px}
.cg button.cdy.to{box-shadow:inset 0 0 0 2px var(--pur);font-weight:700}
.cg button.cdy.sel{background:var(--ink);color:var(--onink)}
.cg .dd{width:6px;height:6px;border-radius:50%;background:transparent}
.cg .dd.p{background:var(--pur)}.cg .dd.l{background:#e04a4a}.cg .dd.k{background:var(--lime);box-shadow:0 0 0 1px var(--pur)}
.cal .lg{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;margin-top:10px;font-size:13px;color:var(--muted)}
.cal .lg i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;vertical-align:middle}
.msgs{display:flex;flex-direction:column;gap:6px;padding-bottom:90px}
.bub{max-width:78%;padding:9px 13px;border-radius:18px;overflow-wrap:anywhere;white-space:pre-wrap;font-size:16px;line-height:1.35}
.bub.mine{align-self:flex-end;background:var(--pur);color:#fff;border-bottom-right-radius:6px}
.bub.oth{align-self:flex-start;background:var(--card);color:var(--text);border-bottom-left-radius:6px}
.bub .btm{font-size:11px;opacity:.7;margin-top:3px;white-space:normal}
.cbar{position:fixed;left:0;right:0;bottom:0;z-index:8;max-width:520px;margin:0 auto;display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));background:var(--bg);border-top:1px solid var(--line)}
.cbar input{border-radius:24px;flex:1}.cbar button{border-radius:24px;flex:none;padding:0 20px}
.cday{margin-top:14px}.cday h2{font-size:16px;margin-bottom:8px}
`;var stl=document.createElement("style");stl.textContent=css;document.head.appendChild(stl);
var bl=document.createElement("div");bl.id="bgl";document.body.insertBefore(bl,document.body.firstChild);
function applyMode(){var d=document.documentElement;if(S.mode){d.setAttribute("data-mode",S.mode);d.style.removeProperty("--pur")}else d.removeAttribute("data-mode");buildFx()}
/* ---------- เอฟเฟ็กเคลื่อนไหวของธีม ---------- */
var fxl=document.createElement("div");fxl.id="fxl";document.body.insertBefore(fxl,bl.nextSibling);var fxKey="";
var FXS={
"":[["orb",4,["#7c6cff","#00c2ff","#ff7ad9"],[40,70],[18,30],.22],["up",12,"var(--pur)",[6,16],[10,20],.25]],
sakura:[["emo",16,["🌸","🌸","💮"],[14,28],[9,16]],["orb",3,["#ffb3cc","#ff9ec0"],[40,60],[18,28],.35]],
sea:[["up",20,"b",[6,22],[8,16]],["orb",3,["#8fd6ec","#5cc2e0"],[45,70],[16,26],.35]],
space:[["tw",40,"#fff",[1,3],[2,5]],["sh",3],["orb",3,["#6a4cff","#1e88e5"],[45,70],[20,32],.25]],
nature:[["emo",12,["🍃","🍃","🌿"],[14,26],[9,16]],["ff",12,"#d6ff5a",[3,6],[3,6]],["orb",3,["#a8e08a","#7cc77a"],[40,60],[18,28],.3]],
sunset:[["orb",4,["#ffd166","#ff7a59","#ff9ec4"],[45,70],[14,24],.35],["up",12,"#ffe08a",[3,7],[10,20],.8]],
neon:[["tw",24,["#ff2bd6","#00e5ff","#7a3cff"],[2,5],[2,5]],["sc"],["orb",3,["#ff2bd6","#00e5ff"],[45,70],[12,20],.2]],
aurora:[["orb",4,["#14e0a0","#1fb5d8","#7a4cff","#14e0a0"],[60,95],[10,18],.35],["tw",28,"#fff",[1,3],[2,5]]],
snow:[["dn",34,"s",[3,9],[7,16]],["emo",10,["❄️"],[12,22],[10,18]]],
autumn:[["emo",16,["🍂","🍁","🍂"],[16,28],[9,16]],["orb",3,["#ffb36b","#ff8c42"],[40,60],[18,28],.3]]};
function rnd(a,b){return a+Math.random()*(b-a)}
function buildFx(){var k=(S.mode||"")+"|"+(S.fx?1:0);if(k===fxKey)return;fxKey=k;fxl.innerHTML="";if(!S.fx)return;
  var L=FXS[S.mode||""]||[],f=document.createDocumentFragment();
  L.forEach(function(l){var t=l[0],n=l[1]||1;for(var i=0;i<n;i++){var e=document.createElement("i"),st="",c=l[2],sz=l[3]?rnd(l[3][0],l[3][1]):0,du=l[4]?rnd(l[4][0],l[4][1]):8,col=Array.isArray(c)?c[i%c.length]:c;
    e.style.fontStyle="normal";
    if(t==="emo"){e.className="fx dn";e.textContent=col;st="left:"+rnd(0,98)+"%;font-size:"+sz+"px;--dx:"+rnd(-90,90)+"px;--rot:"+rnd(-360,360)+"deg;animation-duration:"+du+"s;animation-delay:-"+rnd(0,du)+"s"}
    else if(t==="dn"){e.className="fx dn";st="left:"+rnd(0,98)+"%;width:"+sz+"px;height:"+sz+"px;border-radius:50%;background:#fff;box-shadow:0 0 6px #9ec8f0;--dx:"+rnd(-60,60)+"px;--rot:0deg;animation-duration:"+du+"s;animation-delay:-"+rnd(0,du)+"s"}
    else if(t==="up"){e.className="fx up";var bub=col==="b";st="left:"+rnd(0,98)+"%;width:"+sz+"px;height:"+sz+"px;border-radius:50%;--dx:"+rnd(-50,50)+"px;animation-duration:"+du+"s;animation-delay:-"+rnd(0,du)+"s;"+(bub?"border:1.5px solid rgba(255,255,255,.85);background:rgba(255,255,255,.28)":"background:"+col+";opacity:"+(l[5]||1)+(l[5]&&l[5]>.5?";box-shadow:0 0 8px "+col:""))}
    else if(t==="tw"){e.className="fx tw";st="left:"+rnd(0,99)+"%;top:"+rnd(0,99)+"%;width:"+sz+"px;height:"+sz+"px;border-radius:50%;background:"+col+";box-shadow:0 0 "+(sz*3)+"px "+col+";animation-duration:"+du+"s;animation-delay:-"+rnd(0,du)+"s"}
    else if(t==="ff"){e.className="fx fl tw";st="left:"+rnd(0,98)+"%;top:"+rnd(10,95)+"%;width:"+sz+"px;height:"+sz+"px;border-radius:50%;background:"+col+";box-shadow:0 0 10px 2px "+col+";animation:fxfl "+rnd(6,12)+"s ease-in-out infinite alternate,fxtw "+du+"s ease-in-out infinite;--dx:"+rnd(-60,60)+"px;--dy:"+rnd(-60,60)+"px"}
    else if(t==="orb"){e.className="fx fl orb";st="left:"+rnd(-10,80)+"%;top:"+rnd(-10,80)+"%;width:"+sz+"vmax;height:"+sz+"vmax;background:radial-gradient(circle,"+col+","+"transparent 65%);opacity:"+(l[5]||.3)+";--dx:"+rnd(-14,14)+"vw;--dy:"+rnd(-12,12)+"vh;animation-duration:"+du+"s"}
    else if(t==="sh"){e.className="fx sh";st="left:"+rnd(55,100)+"%;top:"+rnd(0,35)+"%;animation-duration:"+rnd(7,13)+"s;animation-delay:-"+rnd(0,8)+"s"}
    else if(t==="sc"){e.className="fx sc"}
    e.style.cssText+=st;f.appendChild(e)}});
  fxl.appendChild(f)}
function toggleFx(){S.fx=!S.fx;save();buildFx();render()}
function bgBlurPx(){return Math.round((100-(S.bgs==null?65:S.bgs))*0.24*10)/10}
function applyBg(){document.body.classList.toggle("hasbg",!!S.bg);bl.style.backgroundImage=S.bg?"url("+S.bg+")":"";bl.style.backgroundSize=S.bg?"cover":"";bl.style.backgroundRepeat=S.bg?"no-repeat":"";
  var b=S.bg?bgBlurPx():0;bl.style.filter=b?"blur("+b+"px)":"";bl.style.transform=b?"scale("+(1+b/160)+")":""}
function setBgSharp(v){S.bgs=+v;applyBg();var o=document.getElementById("bgsv");if(o)o.textContent=S.bgs+"%"}
var _at=window.applyTheme;window.applyTheme=function(){_at();applyMode();syncBar()};
function syncBar(){var c=(getComputedStyle(document.documentElement).getPropertyValue("--bg")||"").trim()||"#ffffff";
  var ms=document.querySelectorAll('meta[name="theme-color"]');
  if(!ms.length){var m=document.createElement("meta");m.name="theme-color";document.head.appendChild(m);ms=[m]}
  for(var i=0;i<ms.length;i++){ms[i].removeAttribute("media");ms[i].setAttribute("content",c)}}
if(window.matchMedia){var _mq=matchMedia("(prefers-color-scheme: dark)");if(_mq.addEventListener)_mq.addEventListener("change",function(){setTimeout(syncBar,60)})}
function setMode(m){S.mode=m;applyTheme();save();render()}
function setBg(inp){var f=inp.files[0];if(!f)return;var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var m=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*m);c.height=Math.round(im.height*m);c.getContext("2d").drawImage(im,0,0,c.width,c.height);S.bg=c.toDataURL("image/jpeg",0.65);save();applyBg();render()};im.src=fr.result};fr.readAsDataURL(f);inp.value=""}
function rmBg(){S.bg=null;save();applyBg();render()}

/* ---------- toast + แจ้งเตือน ---------- */
function toast(m){var e=document.getElementById("tst");if(!e){e=document.createElement("div");e.id="tst";e.style.cssText="position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 16px);max-width:496px;margin:0 auto;background:var(--ink);color:var(--onink);padding:12px 16px;border-radius:14px;z-index:30;box-shadow:0 6px 20px rgba(0,0,0,.25)";document.body.appendChild(e)}e.textContent=m;e.hidden=false;clearTimeout(e._t);e._t=setTimeout(function(){e.hidden=true},4000)}
function nfSupported(){return typeof Notification!=="undefined"}
function nfGranted(){return nfSupported()&&Notification.permission==="granted"}
function nfStatus(){if(!nfSupported())return "เครื่องนี้ยังไม่รองรับ (iPhone ต้องกด แชร์ > เพิ่มไปยังหน้าจอโฮม แล้วเปิดแอปจากไอคอนก่อน)";if(Notification.permission==="denied")return "การแจ้งเตือนถูกบล็อก ไปอนุญาตได้ในการตั้งค่าเบราว์เซอร์ของเว็บนี้";return nfGranted()&&S.nf.on?"เปิดอยู่ จะเตือนทุกวันจนกว่าจะส่งงาน":"ยังไม่เปิด"}
var AC=null;
function getAC(){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;if(!AC)AC=new C();if(AC.state==="suspended")AC.resume();return AC}
document.addEventListener("click",getAC);document.addEventListener("touchend",getAC);
function beep(){if(!S.nf.snd)return;try{var a=getAC();if(!a)return;var t=a.currentTime;[880,1175,880].forEach(function(f,i){var o=a.createOscillator(),g=a.createGain(),s=t+i*.2;o.frequency.value=f;o.connect(g);g.connect(a.destination);g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.35,s+.02);g.gain.exponentialRampToValueAtTime(.0001,s+.35);o.start(s);o.stop(s+.4)});if(navigator.vibrate)navigator.vibrate([200,100,200])}catch(e){}}
function nfSnd(){S.nf.snd=!S.nf.snd;save();render();if(S.nf.snd)beep()}
function notify(t,b,tag){toast(t+": "+b);if(!document.hidden)beep();if(!nfGranted())return;var o={body:b,icon:"icon-192.png",badge:"icon-192.png",tag:tag||"hw",silent:false,vibrate:[200,100,200],renotify:true};
  var fb=function(){try{new Notification(t,o)}catch(e){}};
  if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration)navigator.serviceWorker.getRegistration().then(function(r){r?r.showNotification(t,o):fb()}).catch(fb);else fb()}
function nfOn(){if(!nfSupported()){toast("เครื่องนี้ยังไม่รองรับการแจ้งเตือน");return}
  Notification.requestPermission().then(function(p){S.nf.on=p==="granted";save();render();if(S.nf.on)notify("เปิดแจ้งเตือนแล้ว","จะเตือนเมื่อการบ้านถึงกำหนดส่ง","hwtest")})}
function nfOff(){S.nf.on=false;save();render()}
function nfSet(k,v){S.nf[k]=+v;save();checkDue()}
function nfTest(){notify("ทดสอบแจ้งเตือน","ถ้าเห็นข้อความนี้ แปลว่าใช้งานได้แล้ว","hwtest")}
function checkDue(){var n=S.nf;if(!n.on||!nfGranted())return;var now=new Date(),today=ymd(now),t0=new Date(today+"T00:00"),fired=false;
  Object.keys(S.nl).forEach(function(k){if(k.split("|")[1]!==today)delete S.nl[k]});
  S.tasks.forEach(function(t){if(t.d||!t.due)return;var due=new Date(t.due+"T00:00"),trig=new Date(due);trig.setDate(trig.getDate()-n.lead);trig.setHours(+n.hour,0,0,0);
    var days=Math.round((due-t0)/864e5),key=t.id+"|"+today;if(now<trig||days<-3||S.nl[key])return;
    S.nl[key]=1;fired=true;
    notify("ถึงเวลาส่งการบ้าน: "+t.t,(t.s?t.s+" · ":"")+(days<0?"เลยกำหนดมา "+(-days)+" วันแล้ว":days===0?"ถึงกำหนดส่งวันนี้ ส่งได้เลย":"อีก "+days+" วันจะถึงกำหนด"),"hw"+t.id)});
  if(fired)_save()}

/* ---------- เพื่อนด้วย ID (Firebase) ---------- */
function loadJs(u){return new Promise(function(ok,no){var s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
var fbp=null,V="10.12.2",G="https://www.gstatic.com/firebasejs/"+V+"/firebase-";
function fbInit(){if(fbp)return fbp;
  fbp=loadJs(G+"app-compat.js").then(function(){return Promise.all([loadJs(G+"auth-compat.js"),loadJs(G+"firestore-compat.js")])})
  .then(function(){firebase.initializeApp(FB);return firebase.auth().signInAnonymously()}).then(function(){return firebase.firestore()})
  .catch(function(e){fbp=null;throw e});return fbp}
function genCode(){var c="ABCDEFGHJKMNPQRSTUVWXYZ23456789",s="";for(var i=0;i<8;i++)s+=c[Math.floor(Math.random()*c.length)];return s}
function fmtCode(c){return c.slice(0,4)+"-"+c.slice(4)}
function normCode(s){return String(s).toUpperCase().replace(/[^A-Z0-9]/g,"")}
function cleanUser(x){var a=x.av||{},av={t:"e",v:"🙂"};
  if(a.t==="i"&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(a.v))av=a;else if(a.t==="e"&&typeof a.v==="string")av={t:"e",v:esc(a.v.slice(0,8))};
  return{name:String(x.name||"เพื่อน").slice(0,30),av:av,min:Math.max(0,+x.min||0),done:Math.max(0,+x.done||0),pend:Math.max(0,+x.pend||0)}}
function syncMe(){if(!FB.apiKey||busy)return;busy=1;
  fbInit().then(function(db){var m=meP(),data={owner:firebase.auth().currentUser.uid,name:m.name,av:m.av,min:m.min,done:m.done,pend:S.tasks.filter(function(t){return !t.d}).length,ts:Date.now()};
    var put=function(){return db.collection("users").doc(S.code).set(data)};
    if(S.code)return put();
    var tryN=function(n){var c=genCode();return db.collection("users").doc(c).get().then(function(d){if(d.exists&&n<5)return tryN(n+1);S.code=c;_save();return put()})};
    return tryN(0)}).then(function(){busy=0;if(view==="friends")render()},function(){busy=0})}
function refreshFriends(){var l=S.friends.filter(function(f){return f.real});if(!l.length||!FB.apiKey)return;
  fbInit().then(function(db){return Promise.all(l.map(function(f){return db.collection("users").doc(f.id).get().then(function(d){if(d.exists)Object.assign(f,cleanUser(d.data()))})}))})
  .then(function(){_save();if((view==="friends"||view==="prof"||view==="chats")&&!/INPUT|SELECT/.test((document.activeElement||{}).tagName||""))render()}).catch(function(){})}
function addById(){var i=document.getElementById("fid"),c=normCode(i.value);
  if(c.length!==8){fmsg="ID ต้องมี 8 ตัว เช่น AB12-CD34";render();return}
  if(!S.code){fmsg="กำลังสร้าง ID ของคุณ ลองอีกครั้งในไม่กี่วินาที";syncMe();render();return}
  if(c===S.code){fmsg="นี่คือ ID ของคุณเอง";render();return}
  if(S.friends.some(function(f){return f.id===c})){fmsg="เป็นเพื่อนกันอยู่แล้ว";render();return}
  fmsg="กำลังส่งคำขอ...";render();
  fbInit().then(function(db){var uid=firebase.auth().currentUser.uid;
    return db.collection("users").doc(c).get().then(function(d){
      if(!d.exists){fmsg="ไม่พบ ID นี้ ตรวจตัวอักษรอีกครั้ง";render();return}
      var u=d.data(),me=meP(),a=me.av&&me.av.t==="e"?String(me.av.v).slice(0,8):"🙂",id=c+"_"+S.code,ref=db.collection("requests").doc(id);
      return ref.delete().catch(function(){}).then(function(){return ref.set({from:S.code,to:c,fromUid:uid,toUid:u.owner,name:String(me.name||"เพื่อน").slice(0,30),toName:String(u.name||"เพื่อน").slice(0,30),av:a,status:"pending",pushed:false,ts:Date.now()})}).then(function(){
        i.value="";fmsg="ส่งคำขอถึง "+String(u.name||"เพื่อน").slice(0,30)+" แล้ว รอเพื่อนกดยอมรับ";refreshReq();render()})})
  }).catch(function(){fmsg="ส่งคำขอไม่ได้ ลองเช็กอินเทอร์เน็ตแล้วลองใหม่";render()})}

/* ---------- คำขอเป็นเพื่อน: รับ / ยอมรับ / ปฏิเสธ ---------- */
var REQ=[],OUT=[],reqLoaded=0,reqBusy=0;
function refreshReq(){if(!FB.apiKey||!S.code||reqBusy)return;reqBusy=1;
  fbInit().then(function(db){var uid=firebase.auth().currentUser.uid;
    return Promise.all([db.collection("requests").where("toUid","==",uid).where("status","==","pending").get(),db.collection("requests").where("fromUid","==",uid).get()]).then(function(r){
      var inc=r[0].docs.map(function(d){var q=d.data();q.id=d.id;return q});
      var nw=inc.filter(function(q){return !REQ.some(function(o){return o.id===q.id})});
      if(nw.length){if(reqLoaded)notify("คำขอเป็นเพื่อนใหม่",nw.map(function(q){return q.name}).join(", ")+" อยากเป็นเพื่อนกับคุณ","hwreq");else toast("มีคำขอเป็นเพื่อน "+inc.length+" คำขอ ดูได้ที่หน้าเพื่อน")}
      REQ=inc;reqLoaded=1;OUT=[];var ps=[];
      r[1].docs.forEach(function(d){var q=d.data();
        if(q.status==="pending")OUT.push(q);
        else if(q.status==="accepted"){
          if(!S.friends.some(function(f){return f.id===q.to}))ps.push(db.collection("users").doc(q.to).get().then(function(u){if(u.exists){S.friends.push(Object.assign({id:q.to,real:1},cleanUser(u.data())));fmsg=(q.toName||"เพื่อน")+" ยอมรับเป็นเพื่อนแล้ว";notify("เป็นเพื่อนกันแล้ว",(q.toName||"เพื่อน")+" ยอมรับคำขอของคุณ","hwreq")}}));
          ps.push(d.ref.delete())}
        else if(q.status==="declined"){fmsg=(q.toName||"เพื่อน")+" ยังไม่ได้ยอมรับคำขอ";ps.push(d.ref.delete())}});
      return Promise.all(ps)})
  }).then(function(){reqBusy=0;_save();if(view==="friends"&&!/INPUT|SELECT/.test((document.activeElement||{}).tagName||""))render()}).catch(function(){reqBusy=0})}
function ansReq(id,ok){var q=REQ.filter(function(x){return x.id===id})[0];if(!q)return;
  fbInit().then(function(db){return db.collection("requests").doc(id).update({status:ok?"accepted":"declined"}).then(function(){
    REQ=REQ.filter(function(x){return x.id!==id});
    if(!ok){fmsg="ปฏิเสธคำขอของ "+q.name+" แล้ว";render();return}
    if(S.friends.some(function(f){return f.id===q.from})){render();return}
    return db.collection("users").doc(q.from).get().then(function(u){
      if(u.exists){S.friends.push(Object.assign({id:q.from,real:1},cleanUser(u.data())));save();fmsg="เป็นเพื่อนกับ "+q.name+" แล้ว"}render()})})
  }).catch(function(){toast("ทำรายการไม่สำเร็จ ลองใหม่อีกครั้ง")})}
function reqCards(){var h="";
  if(REQ.length)h+='<div class="card"><div style="font-weight:700;margin-bottom:10px">คำขอเป็นเพื่อน ('+REQ.length+')</div>'+REQ.map(function(q){
    return '<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">'+av({name:q.name,av:{t:"e",v:esc(q.av||"🙂")}},0)+'<div class="t">'+esc(q.name)+'<div class="muted">อยากเป็นเพื่อนกับคุณ</div></div></div><div class="row" style="margin:0 0 14px"><button class="ghost" onclick="ansReq(\''+esc(q.id)+'\',0)">ปฏิเสธ</button><button onclick="ansReq(\''+esc(q.id)+'\',1)">ยอมรับ</button></div>'}).join("")+'</div>';
  if(OUT.length)h+='<div class="card muted">รอเพื่อนยอมรับ: '+OUT.map(function(q){return esc(q.toName||fmtCode(q.to))}).join(", ")+'</div>';
  return h}
function copyText(t){navigator.clipboard.writeText(t).then(function(){toast("คัดลอกแล้ว")}).catch(function(){toast("คัดลอกไม่ได้")})}
function copyId(){if(S.code)copyText(fmtCode(S.code))}
function shareId(){if(!S.code)return;var t="เพิ่มเพื่อนใน สมุดการบ้าน ด้วย ID: "+fmtCode(S.code)+"\nhttps://sornpanpan-svg.github.io";navigator.share?navigator.share({text:t}).catch(function(){}):copyText(t)}

/* ---------- ต่อเข้ากับหน้าเดิม ---------- */
var _fr=window.friends;
window.friends=function(){if(ft!=="f")return _fr();
  var h=hd("เพื่อน")+'<div class="seg">'+[["f","เพื่อน"],["r","อันดับ"]].map(function(x){return '<button class="'+(ft===x[0]?'on':'')+'" onclick="ft=\''+x[0]+'\';render()">'+x[1]+'</button>'}).join("")+'</div>';
  if(!FB.apiKey)return h+'<div class="card muted">ระบบเพื่อนยังไม่ได้เชื่อมเซิร์ฟเวอร์ ต้องใส่ค่า Firebase ที่บรรทัดบนสุดของไฟล์ extras.js ก่อน</div>';
  h+=reqCards();
  h+='<div class="card" style="text-align:center"><div class="muted">ID ของฉัน</div><div style="font-size:30px;font-weight:700;letter-spacing:2px;color:var(--pur);margin:4px 0 10px">'+(S.code?fmtCode(S.code):"กำลังสร้าง...")+'</div><div class="row" style="margin:0"><button class="ghost" onclick="copyId()">คัดลอก ID</button><button onclick="shareId()">ส่งให้เพื่อน</button></div></div>';
  h+='<div class="card"><div class="row"><input id="fid" placeholder="ใส่ ID เพื่อน เช่น AB12-CD34" autocapitalize="characters" onkeydown="if(event.key===\'Enter\')addById()"><button style="flex:none" onclick="addById()">เพิ่ม</button></div><div class="muted">'+esc(fmsg)+'</div></div>';
  return h+(S.friends.length?S.friends.map(function(f){return '<button class="who" onclick="go(\'prof\',\''+f.id+'\')">'+av(f,0)+'<div class="t">'+esc(f.name)+'<div class="muted">'+'ส่ง '+f.done+' · ค้าง '+(f.pend||0)+'</div></div><span class="pts">'+sc(f)+' แต้ม</span></button>'}).join(""):'<div class="card muted">ยังไม่มีเพื่อน ขอ ID จากเพื่อนแล้วกดเพิ่ม เพื่อนจะได้รับคำขอและกดยอมรับ</div>')};

function xSet(){var n=S.nf,ok=nfGranted()&&n.on;
  var h='<div class="sec"><h2>ธีม</h2></div><div class="card"><div class="mg">'+MODES.map(function(m){return '<button class="'+(S.mode===m[0]?'on':'')+'" onclick="setMode(\''+m[0]+'\')">'+m[1]+'</button>'}).join("")+'</div><div class="fxb"><span>เอฟเฟ็กเคลื่อนไหวของธีม</span><button class="'+(S.fx?'on':'')+'" onclick="toggleFx()">'+(S.fx?"เปิด":"ปิด")+'</button></div><div class="muted" style="margin-top:8px">เมื่อเลือกธีม สีของ UI ด้านล่างจะใช้ตามธีมนั้น</div></div>';
  h+='<div class="sec"><h2>พื้นหลัง</h2></div><div class="card"><button style="width:100%" onclick="document.getElementById(\'bgf\').click()">เลือกรูปพื้นหลังจากเครื่อง</button><input id="bgf" type="file" accept="image/*" hidden onchange="setBg(this)">'+(S.bg?'<img class="pv" alt="ตัวอย่างพื้นหลัง" src="'+S.bg+'" style="margin-top:10px;max-height:160px;object-fit:cover"><div class="fxb" style="margin:0 0 2px"><span>ความชัดของภาพ</span><b id="bgsv">'+S.bgs+'%</b></div><input type="range" min="0" max="100" step="1" value="'+S.bgs+'" aria-label="ความชัดของภาพพื้นหลัง" oninput="setBgSharp(this.value)" onchange="save()"><div style="display:flex;justify-content:space-between;font-size:13px"><span class="muted">เบลอ</span><span class="muted">ชัด</span></div><button class="ghost" style="width:100%;margin-top:8px" onclick="rmBg()">เอาพื้นหลังออก</button>':'')+'</div>';
  h+='<div class="sec"><h2>การแจ้งเตือน</h2></div><div class="card"><div class="muted" style="margin-bottom:10px">'+nfStatus()+'</div>';
  if(ok){h+='<label class="muted">เตือนล่วงหน้า</label><select onchange="nfSet(\'lead\',this.value)" style="margin-bottom:8px">'+[0,1,2,3].map(function(v){return '<option value="'+v+'"'+(n.lead===v?' selected':'')+'>'+(v?v+' วันก่อนกำหนด':'ตอนถึงวันกำหนดส่ง')+'</option>'}).join("")+'</select><label class="muted">เวลาแจ้งเตือน</label><select onchange="nfSet(\'hour\',this.value)" style="margin-bottom:10px">'+[6,7,8,9,12,15,17,18,19,20,21].map(function(v){return '<option value="'+v+'"'+(n.hour===v?' selected':'')+'>'+String(v).padStart(2,"0")+':00 น.</option>'}).join("")+'</select><button class="ghost" style="width:100%;margin-bottom:8px" onclick="nfSnd()">เสียงแจ้งเตือน: '+(n.snd?"เปิด":"ปิด")+'</button><div class="row"><button class="ghost" onclick="nfTest()">ทดสอบ</button><button class="danger" onclick="nfOff()">ปิดแจ้งเตือน</button></div>'}
  else h+='<button style="width:100%" onclick="nfOn()">เปิดการแจ้งเตือน</button>';
  return h+'</div>'}
var _set=window.settings;
var _tk=window.tasks;window.tasks=function(){return _tk()+'<button class="ghost" style="width:100%;margin-top:6px" onclick="go(\'feed\')">👥 ดูโพสต์ผลงานของเพื่อน</button>'};
function rmAv(){S.av={t:"e",v:"🤓"};save();render()}
window.settings=function(){var s=_set();
  s=s.replace(/<div class="muted" style="margin:14px 0 8px">เลือกรูปประจำตัว<\/div><div class="grid">[\s\S]*?<\/div>(<button class="ghost" style="width:100%;margin-top:12px")/,"$1");
  s=s.replace('onchange="setImg(this)"></div>','onchange="setImg(this)">'+(S.av&&S.av.t==="i"?'<button class="ghost" style="width:100%;margin-top:8px" onclick="rmAv()">ใช้รูปเริ่มต้น</button>':'')+'</div>');
  return s.replace('<div class="sec"><h2>ธีม</h2></div>',function(){return xSet()+'<div class="sec"><h2>สีของ UI</h2></div>'})};
var _go=window.go;
window.go=function(v,id){_go(v,id);if(v==="friends"){syncMe();refreshFriends();refreshReq()}if(v==="chats"||v==="chat"){syncMe();refreshFriends()}};

/* ---------- หน้าแรก: เอาคำทักทายออก แสดงชื่อผู้ใช้ตัวใหญ่ ---------- */
function myName(){try{return String(meP().name||"").trim()}catch(e){return""}}
function fixGreeting(){var app=document.getElementById("app"),nm=myName();if(!app||!nm)return;
  var all=app.querySelectorAll("h1,h2,h3,div,span,p,b,strong");
  for(var i=0;i<all.length;i++){var e=all[i];if(e.children.length||e.classList.contains("hname"))continue;
    if(!/^สวัสดี.{0,24}$/.test(e.textContent.trim()))continue;
    e.textContent=nm;e.classList.add("hname");
    [e.previousElementSibling,e.nextElementSibling].forEach(function(x){if(x&&x.textContent.trim()===nm)x.style.display="none"});
    break}}
var _rn=window.render;window.render=function(){var r;if(view==="chats"||view==="chat"){document.getElementById("app").innerHTML=view==="chats"?window.chats():window.chat()}else r=_rn.apply(this,arguments);
  try{fixGreeting();syncBar();navDraw();if(view==="chat")chatMount();else chatStop()}catch(e){}return r};

/* ---------- ตี้ถูกเอาออก / โพสต์ / แถบล่าง / เหรียญ ---------- */
S.parties=[];var POSTS=[],pbusy=0,NP=null,NT="",pm="";
function cleanPost(id,x){var a=x.av||{};return{id:id,code:String(x.code||""),name:String(x.name||"เพื่อน").slice(0,30),av:{t:"e",v:esc(String(a.t==="e"&&a.v?a.v:"🙂").slice(0,8))},text:String(x.text||"").slice(0,300),img:/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(x.img||"")?x.img:"",ts:+x.ts||0}}
function refreshPosts(){if(!FB.apiKey||pbusy)return;var ids=[S.code].concat(S.friends.filter(function(f){return f.real}).map(function(f){return f.id})).filter(Boolean);if(!ids.length)return;pbusy=1;
  fbInit().then(function(db){var ch=[];for(var i=0;i<ids.length;i+=10)ch.push(ids.slice(i,i+10));return Promise.all(ch.map(function(c){return db.collection("posts").where("code","in",c).get()}))})
  .then(function(rs){var l=[];rs.forEach(function(r){r.docs.forEach(function(d){var p=cleanPost(d.id,d.data());if(p.img)l.push(p)})});l.sort(function(a,b){return b.ts-a.ts});POSTS=l.slice(0,60);pbusy=0;if(/feed|prof/.test(view)&&!/INPUT|SELECT/.test((document.activeElement||{}).tagName||""))render()}).catch(function(){pbusy=0})}
function pcard(p,mine){return '<div class="card post"><div style="display:flex;align-items:center;gap:10px">'+av({av:p.av},0)+'<div class="t"><b>'+esc(p.name)+'</b><div class="muted">'+fmtT(p.ts)+'</div></div>'+(mine?'<button class="x" onclick="delPost(\''+p.id+'\')">🗑</button>':'')+'</div><img alt="" src="'+p.img+'">'+(p.text?'<div>'+esc(p.text)+'</div>':'')+'</div>'}
function delPost(id){if(!confirm("ลบโพสต์นี้ใช่ไหม"))return;fbInit().then(function(db){return db.collection("posts").doc(id).delete()}).then(function(){POSTS=POSTS.filter(function(p){return p.id!==id});render()}).catch(function(){toast("ลบไม่สำเร็จ")})}
window.feed=function(){return hd("โพสต์")+(FB.apiKey?'<button style="width:100%;margin-bottom:12px" onclick="go(\'newpost\')">＋ โพสต์ผลงาน</button>':"")+(!FB.apiKey?'<div class="card muted">ยังไม่ได้เชื่อมเซิร์ฟเวอร์</div>':POSTS.length?POSTS.map(function(p){return pcard(p,p.code===S.code)}).join(""):'<div class="card muted">ยังไม่มีโพสต์ กดปุ่ม + เพื่อโพสต์ผลงานแรก หรือเพิ่มเพื่อนเพื่อดูผลงานของเพื่อน</div>')};
window.newpost=function(){return hd("โพสต์ผลงาน")+'<div class="card">'+(NP?'<img class="pv" alt="" src="'+NP+'">':'')+'<button class="ghost" style="width:100%;margin-bottom:10px" onclick="document.getElementById(\'npf\').click()">'+(NP?'เปลี่ยนรูป':'เลือกรูปผลงาน')+'</button><input id="npf" type="file" accept="image/*" hidden onchange="pickNp(this)"><input id="npt" maxlength="300" value="'+esc(NT)+'" placeholder="เขียนคำบรรยาย (ไม่บังคับ)" style="margin-bottom:10px"><div class="err">'+esc(pm)+'</div><button style="width:100%" onclick="doPost()">โพสต์ให้เพื่อนดู</button></div>'};
function pickNp(inp){var f=inp.files[0];if(!f)return;NT=(document.getElementById("npt")||{}).value||"";var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var m=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*m);c.height=Math.round(im.height*m);c.getContext("2d").drawImage(im,0,0,c.width,c.height);NP=c.toDataURL("image/jpeg",.72);pm="";render()};im.onerror=function(){pm="เปิดรูปนี้ไม่ได้";render()};im.src=fr.result};fr.readAsDataURL(f)}
function doPost(){NT=document.getElementById("npt").value;if(!NP){pm="เลือกรูปก่อน";render();return}if(!S.code){pm="กำลังสร้าง ID ลองใหม่ในไม่กี่วินาที";syncMe();render();return}
  pm="กำลังโพสต์...";render();var m=meP();
  fbInit().then(function(db){return db.collection("posts").add({owner:firebase.auth().currentUser.uid,code:S.code,name:m.name,av:m.av.t==="e"?m.av:{t:"e",v:"🙂"},text:NT.trim().slice(0,300),img:NP,ts:Date.now()})})
  .then(function(){NP=null;NT="";pm="";pbusy=0;toast("โพสต์แล้ว");nv("feed");refreshPosts()}).catch(function(){pm="โพสต์ไม่สำเร็จ ตรวจอินเทอร์เน็ตหรือกฎ Firestore";render()})}
window.prof=function(){var p=getP(vid);if(!p)return hd("โปรไฟล์");var me=p.id==="me",ps=POSTS.filter(function(x){return x.code===(me?S.code:p.id)}),pend=me?S.tasks.filter(function(t){return !t.d}).length:(p.pend||0);
  return hd(me?"โปรไฟล์":esc(p.name))+'<div style="display:flex;align-items:center;gap:16px;margin-bottom:12px">'+av(p,1)+'<div class="stat3" style="flex:1;margin:0"><div><b>'+ps.length+'</b>โพสต์</div><div><b>'+p.done+'</b>ส่งแล้ว</div><div><b>'+pend+'</b>ค้างส่ง</div></div></div><h2 style="margin-bottom:12px">'+esc(p.name)+'</h2>'
  +(me?'<div class="row"><button class="ghost" onclick="nv(\'set\')">แก้ไขโปรไฟล์</button><button class="ghost" onclick="go(\'friends\')">เพื่อน ('+S.friends.length+')</button></div>':'<button style="width:100%;margin-bottom:10px" onclick="go(\'chat\',\''+p.id+'\')">💬 แชทกับเพื่อน</button><button class="danger" style="width:100%" onclick="delFriend(\''+p.id+'\')">ลบเพื่อนคนนี้</button>')
  +'<div class="sec"><h2>ผลงาน</h2></div>'+(ps.length?ps.map(function(x){return pcard(x,me)}).join(""):'<div class="card muted">ยังไม่มีโพสต์</div>')};
function badgeList(){var d=doneN(),m=total(),k=streak(),f=S.friends.length,p=POSTS.filter(function(x){return x.code===S.code}).length;
  return [["🌱","เริ่มต้น","ส่งงานแรก",d>=1],["📘","ขยัน","ส่งงาน 5 งาน",d>=5],["🏅","ตัวจริง","ส่งงาน 15 งาน",d>=15],["🔥","ต่อเนื่อง","ทำติดกัน 3 วัน",k>=3],["⚡","ไฟแรง","ทำติดกัน 7 วัน",k>=7],["⏱️","นักอ่าน","อ่านครบ 5 ชม.",m>=300],["🤝","เพื่อนใหม่","มีเพื่อน 1 คน",f>=1],["📸","นักโพสต์","โพสต์ผลงานแรก",p>=1],["👑","ท็อป","ได้ 100 คะแนน",sc(meP())>=100]]}

/* ---------- ปฏิทิน ---------- */
var CMN=["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"],CDW=["อา","จ","อ","พ","พฤ","ศ","ส"];
var cY=new Date().getFullYear(),cMo=new Date().getMonth(),cSel=null;
function calNav(d){cMo+=d;if(cMo<0){cMo=11;cY--}if(cMo>11){cMo=0;cY++}cSel=null;render()}
function calPick(k){cSel=cSel===k?null:k;render()}
function calToday(){var n=new Date();cY=n.getFullYear();cMo=n.getMonth();cSel=ymd(n);render()}
function calHtml(){
  var first=new Date(cY,cMo,1).getDay(),dim=new Date(cY,cMo+1,0).getDate(),today=ymd(new Date()),by={};
  S.tasks.forEach(function(t){if(t.due)(by[t.due]=by[t.due]||[]).push(t)});
  var h='<div class="sec"><h2>ปฏิทินกำหนดส่ง</h2></div><div class="cal"><div class="ch"><b>'+CMN[cMo]+' '+(cY+543)+'</b><div class="cn"><button class="td" onclick="calToday()">วันนี้</button><button aria-label="เดือนก่อน" onclick="calNav(-1)">‹</button><button aria-label="เดือนถัดไป" onclick="calNav(1)">›</button></div></div><div class="cg">';
  h+=CDW.map(function(d){return '<div class="dw">'+d+'</div>'}).join("");
  for(var i=0;i<first;i++)h+='<span></span>';
  for(var d=1;d<=dim;d++){var k=cY+"-"+String(cMo+1).padStart(2,"0")+"-"+String(d).padStart(2,"0"),l=by[k]||[],dot="";
    if(l.length){var pend=l.some(function(t){return !t.d});dot=pend?(k<today?"l":"p"):"k"}
    h+='<button class="cdy'+(k===today?' to':'')+(k===cSel?' sel':'')+'" aria-label="'+d+' '+CMN[cMo]+'" onclick="calPick(\''+k+'\')">'+d+'<span class="dd '+dot+'"></span></button>'}
  h+='</div><div class="lg"><span><i style="background:var(--pur)"></i>ค้างส่ง</span><span><i style="background:#e04a4a"></i>เลยกำหนด</span><span><i style="background:var(--lime);box-shadow:0 0 0 1px var(--pur)"></i>ส่งแล้ว</span></div>';
  if(cSel){var ls=by[cSel]||[];h+='<div class="cday"><h2>กำหนดส่ง '+fmtD(cSel)+'</h2>'+(ls.length?ls.map(taskItem).join(""):'<div class="muted" style="padding:6px 2px 4px">ไม่มีงานที่กำหนดส่งวันนี้</div>')+'</div>'}
  return h+'</div>'}
function badgesHtml(){var l=badgeList(),n=l.filter(function(b){return b[3]}).length;return calHtml()+'<div class="sec"><h2>เหรียญรางวัล</h2><span class="muted">'+n+'/'+l.length+'</span></div><div class="bdg">'+l.map(function(b){return '<div class="b'+(b[3]?' on':'')+'"><i>'+b[0]+'</i><b>'+b[1]+'</b><span>'+b[2]+'</span></div>'}).join("")+'</div>'}

/* ---------- แชทกับเพื่อน ---------- */
var chatUnsub=null,chatKey="",chatMsgs=[],chatErr="",chatPeer=null,chatDraft="",chatFirst=1;
function pairId(a,b){return [a,b].sort().join("_")}
window.chats=function(){var l=S.friends.filter(function(f){return f.real});
  return hd("แชท")+(!FB.apiKey?'<div class="card muted">ระบบเพื่อนยังไม่ได้เชื่อมเซิร์ฟเวอร์</div>':l.length?l.map(function(f){return '<button class="who" onclick="go(\'chat\',\''+f.id+'\')">'+av(f,0)+'<div class="t">'+esc(f.name)+'<div class="muted">แตะเพื่อเริ่มแชท</div></div><span style="font-size:22px">💬</span></button>'}).join(""):'<div class="card muted">ยังไม่มีเพื่อนให้แชท เพิ่มเพื่อนด้วย ID ก่อน</div><button style="width:100%" onclick="go(\'friends\')">ไปหน้าเพื่อน</button>')};
window.chat=function(){var f=getP(vid);if(!f||f.id==="me")return hd("แชท");
  return hd(esc(f.name))+'<div id="msgs" class="msgs"></div><div class="cbar"><input id="cin" maxlength="500" placeholder="พิมพ์ข้อความ..." autocomplete="off" value="'+esc(chatDraft)+'" oninput="chatDraft=this.value" onkeydown="if(event.key===\'Enter\')sendMsg()"><button onclick="sendMsg()">ส่ง</button></div>'};
function chatPaint(stick){var box=document.getElementById("msgs");if(!box)return;
  var near=stick||(window.innerHeight+window.scrollY>=document.body.scrollHeight-120);
  box.innerHTML=chatErr?'<div class="card muted">'+esc(chatErr)+'</div>':chatMsgs.length?chatMsgs.map(function(m){var me=m.from===S.code;return '<div class="bub '+(me?'mine':'oth')+'">'+esc(m.text)+'<div class="btm">'+fmtT(m.ts)+'</div></div>'}).join(""):'<div class="card muted">ยังไม่มีข้อความ ลองทักเพื่อนได้เลย</div>';
  if(near)window.scrollTo(0,document.body.scrollHeight)}
function chatStop(){if(chatUnsub){try{chatUnsub()}catch(e){}}chatUnsub=null;chatKey="";chatMsgs=[];chatErr="";chatPeer=null;chatFirst=1}
function chatMount(){var f=getP(vid);if(!f||f.id==="me")return;
  if(!S.code){chatErr="กำลังสร้าง ID ของคุณ ลองเข้าใหม่ในไม่กี่วินาที";syncMe();chatPaint(1);return}
  var key=pairId(S.code,f.id);
  if(chatKey===key&&chatUnsub){chatPaint(1);return}
  chatStop();chatKey=key;chatPaint(1);
  fbInit().then(function(db){var me=firebase.auth().currentUser.uid;
    var peer=f.uid?Promise.resolve(f.uid):db.collection("users").doc(f.id).get().then(function(d){if(!d.exists)throw 0;f.uid=d.data().owner;_save();return f.uid});
    return peer.then(function(fu){if(chatKey!==key)return;chatPeer=fu;
      chatUnsub=db.collection("messages").where("uids","array-contains",me).where("chat","==",key).onSnapshot(function(snap){
        if(chatKey!==key)return;
        var l=[];snap.forEach(function(d){var x=d.data();l.push({id:d.id,from:String(x.from||""),text:String(x.text||"").slice(0,500),ts:+x.ts||0})});
        l.sort(function(a,b){return a.ts-b.ts});
        if(!chatFirst)snap.docChanges().forEach(function(c){if(c.type==="added"&&!c.doc.metadata.hasPendingWrites&&c.doc.data().from!==S.code&&document.hidden)notify(f.name,String(c.doc.data().text||"").slice(0,80),"hwchat")});
        chatFirst=0;chatErr="";chatMsgs=l.slice(-200);chatPaint(0)},
      function(e){var c=e&&e.code||"";chatErr=c==="permission-denied"?"Firebase ยังไม่อนุญาตให้อ่านแชท: ต้องเพิ่มกฎ (Rules) ของ messages ใน Firestore แล้วกด Publish":c==="failed-precondition"?"Firestore ต้องสร้าง Index สำหรับแชท: เปิด Console > Firestore > Indexes หรือกดลิงก์ใน Console ของเบราว์เซอร์ ("+((e.message||"").match(/https:\/\/\S+/)||[""])[0]+")":"อ่านข้อความไม่ได้ ตรวจอินเทอร์เน็ต"+(c?" ("+c+")":"");chatPaint(1)})})
  }).catch(function(){if(chatKey===key){chatErr="เชื่อมต่อแชทไม่ได้ ลองใหม่อีกครั้ง";chatPaint(1)}})}
function sendMsg(){var i=document.getElementById("cin"),t=(i?i.value:"").trim().slice(0,500);if(!t)return;
  if(!chatPeer||!S.code){toast("กำลังเชื่อมต่อ ลองอีกครั้งในไม่กี่วินาที");return}
  var key=chatKey,peer=chatPeer;i.value="";chatDraft="";
  fbInit().then(function(db){var me=firebase.auth().currentUser.uid;
    return db.collection("messages").add({chat:key,from:S.code,fromUid:me,uids:[me,peer],text:t,ts:Date.now()})
  }).then(function(){chatPaint(1)}).catch(function(e){toast(e&&e.code==="permission-denied"?"ส่งไม่ได้: ยังไม่ได้ตั้งกฎ Firestore สำหรับ messages":"ส่งไม่สำเร็จ ลองใหม่อีกครั้ง");if(i){i.value=t;chatDraft=t}});
  i.focus()}
var nav=document.createElement("nav");nav.id="nav";document.body.appendChild(nav);
function nv(v,id){view="home";hist=[];go(v,id)}
var NI={
h:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.6 3 10v10.4c0 .6.4 1 1 1h5.2v-6.4h5.6v6.4H20c.6 0 1-.4 1-1V10z"/></svg>',
f:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5.5"/><path d="M12 16.5V8M8.2 11.6 12 7.8l3.8 3.8"/></svg>',
t:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.5c0 4.4-3.8 7.5-8.5 7.5-1.1 0-2.1-.2-3-.5L4 20l1.3-3.7C4 15.1 3.5 13.4 3.5 11.5 3.5 7.4 7.3 4 12 4s8.5 3.4 8.5 7.5z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/></svg>',
s:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5h0a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'};
function navAv(){return '<span class="nav-av">'+(S.av&&S.av.t==="i"&&/^data:image\//.test(S.av.v)?'<img alt="" src="'+S.av.v+'">':esc((S.av&&S.av.v)||"🙂"))+'</span>'}
function navDraw(){var a=view==="home"?"h":view==="feed"||view==="newpost"||view==="tasks"||view==="submit"||view==="edit"?"f":view==="chats"||view==="chat"?"t":view==="set"?"s":view==="prof"&&vid==="me"?"p":"";
  nav.style.display=view==="chat"?"none":"flex";nav.innerHTML=[["h",NI.h,"หน้าแรก","nv('home')"],["f",NI.f,"ส่งงาน","tab='p';nv('tasks')"],["t",NI.t,"แชท","nv('chats')"],["s",NI.s,"ตั้งค่า","nv('set')"],["p",navAv(),"โปรไฟล์","nv('prof','me')"]].map(function(b){
    return '<button class="'+(a===b[0]?'on':'')+'" aria-label="'+b[2]+'" onclick="'+b[3]+'"><span class="pl">'+b[1]+'</span>'+'</button>'}).join("")}
var _go2=window.go;window.go=function(v,id){_go2(v,id);if(v==="feed"||v==="prof")refreshPosts()};
setTimeout(refreshPosts,2500);setInterval(function(){if(!document.hidden)refreshPosts()},60000);

/* ---------- เริ่มทำงาน ---------- */
applyTheme();applyBg();render();
setTimeout(function(){checkDue();syncMe();refreshFriends();refreshReq()},1500);
setInterval(checkDue,60000);
setInterval(function(){if(!document.hidden){refreshFriends();refreshReq()}},60000);
document.addEventListener("visibilitychange",function(){if(!document.hidden){checkDue();syncMe();refreshFriends();refreshReq()}});
