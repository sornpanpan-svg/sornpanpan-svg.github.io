/* extras.js : เพิ่มระบบเพื่อนด้วย ID, พื้นหลังจากรูป, แจ้งเตือนกำหนดส่ง, โหมดธีม 6 แบบ
   วางไฟล์นี้ข้าง index.html แล้วเพิ่มบรรทัด <script src="extras.js"></script> ก่อน </body> */

/* ===== ใส่ค่า Firebase ของคุณตรงนี้ (ไม่ใส่ = ระบบเพื่อนจะยังไม่เปิด) ===== */
var FB={apiKey:"AIzaSyAMG_-H_KFuVKSp6yZXsWVxX87XiA-vOv4",authDomain:"sornpan.firebaseapp.com",projectId:"sornpan",appId:"1:933304929485:web:342f19a140144bbbff6d84"};

/* ---------- เตรียมข้อมูล ---------- */
S.nf=Object.assign({on:false,lead:1,hour:8,snd:true},S.nf||{});S.nl=S.nl||{};S.mode=S.mode||"";S.bg=S.bg||null;S.code=S.code||null;
var _save=window.save,_st,busy=0,fmsg="";
window.save=function(){_save();clearTimeout(_st);_st=setTimeout(syncMe,3000)};
/* ลบเพื่อนปลอมของเดิม เหลือเฉพาะเพื่อนที่เพิ่มด้วย ID จริง */
S.friends=S.friends.filter(function(f){return f.real});
S.parties.forEach(function(p){p.m=p.m.filter(function(i){return S.friends.some(function(f){return f.id===i})})});
_save();

/* ---------- โหมดธีม + พื้นหลัง ---------- */
var MODES=[["","🎨 ปกติ"],["sakura","🌸 ซากุระ"],["sea","🌊 ทะเล"],["space","🪐 อวกาศ"],["nature","🌿 ธรรมชาติ"],["sunset","🌇 พระอาทิตย์ตก"],["neon","🌃 ไซเบอร์นีออน"]];
var css=`
.mg{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mg button{background:var(--chip);color:var(--text);font-weight:400;padding:0 8px}.mg button.on{background:var(--ink);color:var(--onink);font-weight:600}
#bgl{position:fixed;inset:0;z-index:-1;pointer-events:none;background-image:var(--bgimg,none);background-size:var(--bgsz,cover);background-position:center;background-repeat:var(--bgrp,no-repeat)}
.hname{font-size:clamp(30px,10vw,44px)!important;font-weight:700;line-height:1.15;letter-spacing:-.3px;overflow-wrap:anywhere;word-break:break-word;color:var(--text);margin:0}
body.hasbg #app{background:color-mix(in srgb,var(--bg) 78%,transparent);backdrop-filter:blur(8px)}
html:root[data-mode=sakura]{--pur:#d6457a;--bg:#fff3f7;--card:#ffe4ec;--text:#3a1624;--muted:#94606f;--line:#f4c3d2;--ink:#8f2a52;--mix:#fff3f7;--chip:#fbd0de;--lime:#ffd6e4;--bgimg:radial-gradient(circle at 20% 10%,#ffd0e0,transparent 45%),radial-gradient(circle at 85% 80%,#ffbcd3,transparent 50%),linear-gradient(#fff3f7,#ffe9f0)}
html:root[data-mode=sea]{--pur:#0a7fa8;--bg:#eefaff;--card:#d9f1fb;--text:#06293a;--muted:#3f6b7e;--line:#b6e0f0;--ink:#064a66;--mix:#eefaff;--chip:#c4e8f6;--lime:#7fe3e0;--bgimg:linear-gradient(#bdeaff,#e8f9ff 45%,#8fd6ec)}
html:root[data-mode=space]{--pur:#8b7cff;--bg:#0a0a1f;--card:#171738;--text:#eceaff;--muted:#a4a2d0;--line:#2a2a5a;--ink:#2a2a5e;--mix:#0f0f2a;--chip:#222252;--lime:#7dffe0;--bgimg:radial-gradient(1.5px 1.5px at 20px 30px,#fff,transparent),radial-gradient(1px 1px at 90px 80px,#ffffffb0,transparent),radial-gradient(1.5px 1.5px at 130px 20px,#cfe,transparent),radial-gradient(circle at 15% 20%,#3b2a8c66,transparent 40%),radial-gradient(circle at 80% 70%,#0e5f9a55,transparent 45%),linear-gradient(#05051a,#0d0d33);--bgsz:150px 150px,150px 150px,150px 150px,cover,cover,cover;--bgrp:repeat,repeat,repeat,no-repeat,no-repeat,no-repeat}
html:root[data-mode=nature]{--pur:#2f8f4e;--bg:#f2f9ee;--card:#e1f1d9;--text:#14301c;--muted:#53705a;--line:#c5e2b8;--ink:#1f5d34;--mix:#f2f9ee;--chip:#d3ebc7;--bgimg:linear-gradient(#dff3d0,#f4fbe9 50%,#cfe8b8)}
html:root[data-mode=sunset]{--pur:#e2563b;--bg:#fff4ea;--card:#ffe3cf;--text:#3a1a10;--muted:#8f5b46;--line:#f6c9aa;--ink:#8a2f1d;--mix:#fff4ea;--chip:#fcd5b8;--lime:#ffd166;--bgimg:linear-gradient(#ffd8a8,#ffb199 55%,#e7a6c9)}
html:root[data-mode=neon]{--pur:#7a3cff;--bg:#0b0b14;--card:#15152a;--text:#f0fbff;--muted:#8fa3c0;--line:#26264a;--ink:#23234a;--mix:#10101e;--chip:#1e1e3a;--lime:#ff2bd6;--bgimg:radial-gradient(circle at 80% 10%,#ff2bd633,transparent 40%),radial-gradient(circle at 10% 80%,#00e5ff2e,transparent 45%),linear-gradient(#07070f,#101024)}
.bdg{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.bdg .b{background:var(--card);border-radius:20px;padding:14px 6px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:4px;opacity:.45;filter:grayscale(1)}
.bdg .b.on{opacity:1;filter:none;background:color-mix(in srgb,var(--pur) 14%,var(--mix));box-shadow:inset 0 0 0 2px var(--lime)}
.bdg i{font-style:normal;font-size:30px}.bdg b{font-size:15px}.bdg span{font-size:12px;color:var(--muted)}
#nav{position:fixed;left:0;right:0;bottom:0;z-index:8;background:var(--bg);border-top:1px solid var(--line);display:flex;align-items:center;padding:6px 8px calc(6px + env(safe-area-inset-bottom,0px))}
#nav button{background:transparent;color:var(--muted);min-height:50px;flex:1;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:11px;font-weight:400;border-radius:0}
#nav button i{font-style:normal;font-size:22px;line-height:1}#nav button.on{color:var(--text);font-weight:700}
#nav button.plus i{width:46px;height:46px;border-radius:50%;background:var(--lime);color:#000;display:flex;align-items:center;justify-content:center;font-size:28px}
#app{padding-bottom:100px!important}.post img{width:100%;border-radius:14px;margin:8px 0}
`;
var stl=document.createElement("style");stl.textContent=css;document.head.appendChild(stl);
var bl=document.createElement("div");bl.id="bgl";document.body.insertBefore(bl,document.body.firstChild);
function applyMode(){var d=document.documentElement;if(S.mode){d.setAttribute("data-mode",S.mode);d.style.removeProperty("--pur")}else d.removeAttribute("data-mode")}
function applyBg(){document.body.classList.toggle("hasbg",!!S.bg);bl.style.backgroundImage=S.bg?"url("+S.bg+")":"";bl.style.backgroundSize=S.bg?"cover":"";bl.style.backgroundRepeat=S.bg?"no-repeat":""}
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
  .then(function(){_save();if((view==="friends"||view==="prof")&&!/INPUT|SELECT/.test((document.activeElement||{}).tagName||""))render()}).catch(function(){})}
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
  var h='<div class="sec"><h2>โหมดธีม</h2></div><div class="card"><div class="mg">'+MODES.map(function(m){return '<button class="'+(S.mode===m[0]?'on':'')+'" onclick="setMode(\''+m[0]+'\')">'+m[1]+'</button>'}).join("")+'</div><div class="muted" style="margin-top:8px">เมื่อเลือกโหมด สีหลักและธีมสว่าง/มืดด้านล่างจะใช้ตามโหมดนั้น</div></div>';
  h+='<div class="sec"><h2>พื้นหลัง</h2></div><div class="card"><button style="width:100%" onclick="document.getElementById(\'bgf\').click()">เลือกรูปพื้นหลังจากเครื่อง</button><input id="bgf" type="file" accept="image/*" hidden onchange="setBg(this)">'+(S.bg?'<img class="pv" alt="ตัวอย่างพื้นหลัง" src="'+S.bg+'" style="margin-top:10px;max-height:160px;object-fit:cover"><button class="ghost" style="width:100%" onclick="rmBg()">เอาพื้นหลังออก</button>':'')+'</div>';
  h+='<div class="sec"><h2>การแจ้งเตือน</h2></div><div class="card"><div class="muted" style="margin-bottom:10px">'+nfStatus()+'</div>';
  if(ok){h+='<label class="muted">เตือนล่วงหน้า</label><select onchange="nfSet(\'lead\',this.value)" style="margin-bottom:8px">'+[0,1,2,3].map(function(v){return '<option value="'+v+'"'+(n.lead===v?' selected':'')+'>'+(v?v+' วันก่อนกำหนด':'ตอนถึงวันกำหนดส่ง')+'</option>'}).join("")+'</select><label class="muted">เวลาแจ้งเตือน</label><select onchange="nfSet(\'hour\',this.value)" style="margin-bottom:10px">'+[6,7,8,9,12,15,17,18,19,20,21].map(function(v){return '<option value="'+v+'"'+(n.hour===v?' selected':'')+'>'+String(v).padStart(2,"0")+':00 น.</option>'}).join("")+'</select><button class="ghost" style="width:100%;margin-bottom:8px" onclick="nfSnd()">เสียงแจ้งเตือน: '+(n.snd?"เปิด":"ปิด")+'</button><div class="row"><button class="ghost" onclick="nfTest()">ทดสอบ</button><button class="danger" onclick="nfOff()">ปิดแจ้งเตือน</button></div>'}
  else h+='<button style="width:100%" onclick="nfOn()">เปิดการแจ้งเตือน</button>';
  return h+'</div>'}
var _set=window.settings;
window.settings=function(){return _set().replace('<div class="sec"><h2>ธีม</h2></div>',function(m){return xSet()+m})};
var _go=window.go;
window.go=function(v,id){_go(v,id);if(v==="friends"){syncMe();refreshFriends();refreshReq()}};

/* ---------- หน้าแรก: เอาคำทักทายออก แสดงชื่อผู้ใช้ตัวใหญ่ ---------- */
function myName(){try{return String(meP().name||"").trim()}catch(e){return""}}
function fixGreeting(){var app=document.getElementById("app"),nm=myName();if(!app||!nm)return;
  var all=app.querySelectorAll("h1,h2,h3,div,span,p,b,strong");
  for(var i=0;i<all.length;i++){var e=all[i];if(e.children.length||e.classList.contains("hname"))continue;
    if(!/^สวัสดี.{0,24}$/.test(e.textContent.trim()))continue;
    e.textContent=nm;e.classList.add("hname");
    [e.previousElementSibling,e.nextElementSibling].forEach(function(x){if(x&&x.textContent.trim()===nm)x.style.display="none"});
    break}}
var _rn=window.render;window.render=function(){var r=_rn.apply(this,arguments);try{fixGreeting();syncBar();navDraw()}catch(e){}return r};

/* ---------- ตี้ถูกเอาออก / โพสต์ / แถบล่าง / เหรียญ ---------- */
S.parties=[];var POSTS=[],pbusy=0,NP=null,NT="",pm="";
function cleanPost(id,x){var a=x.av||{};return{id:id,code:String(x.code||""),name:String(x.name||"เพื่อน").slice(0,30),av:{t:"e",v:esc(String(a.t==="e"&&a.v?a.v:"🙂").slice(0,8))},text:String(x.text||"").slice(0,300),img:/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(x.img||"")?x.img:"",ts:+x.ts||0}}
function refreshPosts(){if(!FB.apiKey||pbusy)return;var ids=[S.code].concat(S.friends.filter(function(f){return f.real}).map(function(f){return f.id})).filter(Boolean);if(!ids.length)return;pbusy=1;
  fbInit().then(function(db){var ch=[];for(var i=0;i<ids.length;i+=10)ch.push(ids.slice(i,i+10));return Promise.all(ch.map(function(c){return db.collection("posts").where("code","in",c).get()}))})
  .then(function(rs){var l=[];rs.forEach(function(r){r.docs.forEach(function(d){var p=cleanPost(d.id,d.data());if(p.img)l.push(p)})});l.sort(function(a,b){return b.ts-a.ts});POSTS=l.slice(0,60);pbusy=0;if(/feed|prof/.test(view)&&!/INPUT|SELECT/.test((document.activeElement||{}).tagName||""))render()}).catch(function(){pbusy=0})}
function pcard(p,mine){return '<div class="card post"><div style="display:flex;align-items:center;gap:10px">'+av({av:p.av},0)+'<div class="t"><b>'+esc(p.name)+'</b><div class="muted">'+fmtT(p.ts)+'</div></div>'+(mine?'<button class="x" onclick="delPost(\''+p.id+'\')">🗑</button>':'')+'</div><img alt="" src="'+p.img+'">'+(p.text?'<div>'+esc(p.text)+'</div>':'')+'</div>'}
function delPost(id){if(!confirm("ลบโพสต์นี้ใช่ไหม"))return;fbInit().then(function(db){return db.collection("posts").doc(id).delete()}).then(function(){POSTS=POSTS.filter(function(p){return p.id!==id});render()}).catch(function(){toast("ลบไม่สำเร็จ")})}
window.feed=function(){return hd("โพสต์")+(!FB.apiKey?'<div class="card muted">ยังไม่ได้เชื่อมเซิร์ฟเวอร์</div>':POSTS.length?POSTS.map(function(p){return pcard(p,p.code===S.code)}).join(""):'<div class="card muted">ยังไม่มีโพสต์ กดปุ่ม + เพื่อโพสต์ผลงานแรก หรือเพิ่มเพื่อนเพื่อดูผลงานของเพื่อน</div>')};
window.newpost=function(){return hd("โพสต์ผลงาน")+'<div class="card">'+(NP?'<img class="pv" alt="" src="'+NP+'">':'')+'<button class="ghost" style="width:100%;margin-bottom:10px" onclick="document.getElementById(\'npf\').click()">'+(NP?'เปลี่ยนรูป':'เลือกรูปผลงาน')+'</button><input id="npf" type="file" accept="image/*" hidden onchange="pickNp(this)"><input id="npt" maxlength="300" value="'+esc(NT)+'" placeholder="เขียนคำบรรยาย (ไม่บังคับ)" style="margin-bottom:10px"><div class="err">'+esc(pm)+'</div><button style="width:100%" onclick="doPost()">โพสต์ให้เพื่อนดู</button></div>'};
function pickNp(inp){var f=inp.files[0];if(!f)return;NT=(document.getElementById("npt")||{}).value||"";var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var m=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*m);c.height=Math.round(im.height*m);c.getContext("2d").drawImage(im,0,0,c.width,c.height);NP=c.toDataURL("image/jpeg",.72);pm="";render()};im.onerror=function(){pm="เปิดรูปนี้ไม่ได้";render()};im.src=fr.result};fr.readAsDataURL(f)}
function doPost(){NT=document.getElementById("npt").value;if(!NP){pm="เลือกรูปก่อน";render();return}if(!S.code){pm="กำลังสร้าง ID ลองใหม่ในไม่กี่วินาที";syncMe();render();return}
  pm="กำลังโพสต์...";render();var m=meP();
  fbInit().then(function(db){return db.collection("posts").add({owner:firebase.auth().currentUser.uid,code:S.code,name:m.name,av:m.av.t==="e"?m.av:{t:"e",v:"🙂"},text:NT.trim().slice(0,300),img:NP,ts:Date.now()})})
  .then(function(){NP=null;NT="";pm="";pbusy=0;toast("โพสต์แล้ว");nv("feed");refreshPosts()}).catch(function(){pm="โพสต์ไม่สำเร็จ ตรวจอินเทอร์เน็ตหรือกฎ Firestore";render()})}
window.prof=function(){var p=getP(vid);if(!p)return hd("โปรไฟล์");var me=p.id==="me",ps=POSTS.filter(function(x){return x.code===(me?S.code:p.id)}),pend=me?S.tasks.filter(function(t){return !t.d}).length:(p.pend||0);
  return hd(me?"โปรไฟล์":esc(p.name))+'<div style="display:flex;align-items:center;gap:16px;margin-bottom:12px">'+av(p,1)+'<div class="stat3" style="flex:1;margin:0"><div><b>'+ps.length+'</b>โพสต์</div><div><b>'+p.done+'</b>ส่งแล้ว</div><div><b>'+pend+'</b>ค้างส่ง</div></div></div><h2 style="margin-bottom:12px">'+esc(p.name)+'</h2>'
  +(me?'<div class="row"><button class="ghost" onclick="nv(\'set\')">แก้ไขโปรไฟล์</button><button class="ghost" onclick="go(\'friends\')">เพื่อน ('+S.friends.length+')</button></div>':'<button class="danger" style="width:100%" onclick="delFriend(\''+p.id+'\')">ลบเพื่อนคนนี้</button>')
  +'<div class="sec"><h2>ผลงาน</h2></div>'+(ps.length?ps.map(function(x){return pcard(x,me)}).join(""):'<div class="card muted">ยังไม่มีโพสต์</div>')};
function badgeList(){var d=doneN(),m=total(),k=streak(),f=S.friends.length,p=POSTS.filter(function(x){return x.code===S.code}).length;
  return [["🌱","เริ่มต้น","ส่งงานแรก",d>=1],["📘","ขยัน","ส่งงาน 5 งาน",d>=5],["🏅","ตัวจริง","ส่งงาน 15 งาน",d>=15],["🔥","ต่อเนื่อง","ทำติดกัน 3 วัน",k>=3],["⚡","ไฟแรง","ทำติดกัน 7 วัน",k>=7],["⏱️","นักอ่าน","อ่านครบ 5 ชม.",m>=300],["🤝","เพื่อนใหม่","มีเพื่อน 1 คน",f>=1],["📸","นักโพสต์","โพสต์ผลงานแรก",p>=1],["👑","ท็อป","ได้ 100 คะแนน",sc(meP())>=100]]}
function badgesHtml(){var l=badgeList(),n=l.filter(function(b){return b[3]}).length;return '<div class="sec"><h2>เหรียญรางวัล</h2><span class="muted">'+n+'/'+l.length+'</span></div><div class="bdg">'+l.map(function(b){return '<div class="b'+(b[3]?' on':'')+'"><i>'+b[0]+'</i><b>'+b[1]+'</b><span>'+b[2]+'</span></div>'}).join("")+'</div>'}
var nav=document.createElement("nav");nav.id="nav";document.body.appendChild(nav);
function nv(v,id){view="home";hist=[];go(v,id)}
function navDraw(){var a=view==="home"?"h":view==="feed"?"f":view==="newpost"?"n":view==="prof"&&vid==="me"?"p":view==="set"?"s":"";
  nav.innerHTML=[["h","🏠","หน้าแรก","nv('home')"],["f","▦","โพสต์","nv('feed')"],["n","+","","nv('newpost')"],["p","👤","โปรไฟล์","nv('prof','me')"],["s","⚙︎","ตั้งค่า","nv('set')"]].map(function(b){return '<button class="'+(a===b[0]?'on ':'')+(b[0]==="n"?'plus':'')+'" aria-label="'+(b[2]||"โพสต์ผลงาน")+'" onclick="'+b[3]+'"><i>'+b[1]+'</i>'+b[2]+'</button>'}).join("")}
var _go2=window.go;window.go=function(v,id){_go2(v,id);if(v==="feed"||v==="prof")refreshPosts()};
setTimeout(refreshPosts,2500);setInterval(function(){if(!document.hidden)refreshPosts()},60000);

/* ---------- เริ่มทำงาน ---------- */
applyTheme();applyBg();render();
setTimeout(function(){checkDue();syncMe();refreshFriends();refreshReq()},1500);
setInterval(checkDue,60000);
setInterval(function(){if(!document.hidden){refreshFriends();refreshReq()}},60000);
document.addEventListener("visibilitychange",function(){if(!document.hidden){checkDue();syncMe();refreshFriends();refreshReq()}});
