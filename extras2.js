/* extras2.js : ติดตั้งแอป, บัญชี+สำรองข้อมูล, แชทส่งรูป/วิดีโอ/เสียง, แจ้งเตือนแชท, ขออนุญาตทันที, สีหลายสี
   วางข้าง index.html แล้วเพิ่ม <script src="extras2.js"></script> หลัง extras-push.js */

/* ---------- CSS ---------- */
var x2css=document.createElement("style");x2css.textContent=`
#ins{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-end;justify-content:center}
#ins .bk{position:absolute;inset:0;background:rgba(10,10,25,.55);backdrop-filter:blur(6px);animation:x2f .3s}
#ins .sh{position:relative;width:100%;max-width:520px;background:var(--bg);color:var(--text);border-radius:30px 30px 0 0;padding:0 22px calc(22px + env(safe-area-inset-bottom,0px));text-align:center;overflow:hidden;animation:x2u .45s cubic-bezier(.2,.9,.3,1.1)}
#ins .hd2{margin:0 -22px 54px;height:120px;background:linear-gradient(135deg,var(--pur),color-mix(in srgb,var(--pur) 45%,#ff5fa2));position:relative}
#ins .hd2::before,#ins .hd2::after{content:"";position:absolute;border-radius:50%;background:rgba(255,255,255,.18)}
#ins .hd2::before{width:150px;height:150px;left:-40px;top:-60px}#ins .hd2::after{width:110px;height:110px;right:-20px;bottom:-40px}
#ins .ico{position:absolute;left:50%;bottom:-44px;transform:translateX(-50%);width:88px;height:88px;border-radius:24px;background:#fff;box-shadow:0 10px 28px rgba(0,0,0,.28);display:flex;align-items:center;justify-content:center;font-size:46px;overflow:hidden;animation:x2p 2.4s ease-in-out infinite}
#ins .ico img{width:100%;height:100%;object-fit:cover}
#ins h2{font-size:23px;margin:6px 0 4px}#ins p{margin:0 0 14px;color:var(--muted);font-size:15px}
#ins ul{list-style:none;margin:0 0 18px;padding:0;text-align:left;display:grid;gap:8px}
#ins li{background:var(--card);border-radius:14px;padding:10px 14px;font-size:15px}
#ins .go{width:100%;min-height:54px;border-radius:27px;font-size:18px;background:linear-gradient(135deg,var(--pur),color-mix(in srgb,var(--pur) 55%,#ff5fa2));box-shadow:0 8px 22px color-mix(in srgb,var(--pur) 45%,transparent)}
#ins .lt{width:100%;background:transparent;color:var(--muted);font-weight:400;margin-top:4px}
@keyframes x2u{from{transform:translateY(100%)}}@keyframes x2f{from{opacity:0}}@keyframes x2p{50%{transform:translateX(-50%) scale(1.07)}}
.sw{flex-wrap:wrap}.sw button{width:40px;height:40px;min-height:40px}.sw .cc{width:40px;height:40px;border-radius:50%;background:conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red);position:relative;border:3px solid transparent;overflow:hidden;flex:none}
.sw .cc.on{border-color:var(--text)}.sw .cc input{position:absolute;inset:0;opacity:0;width:100%;height:100%;min-height:0;padding:0;border:0;cursor:pointer}
.cb2{position:fixed;left:0;right:0;bottom:0;z-index:8;max-width:520px;margin:0 auto;display:flex;align-items:center;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));background:var(--bg);border-top:1px solid var(--line)}
.cb2 input#cin{flex:1;min-width:0;border-radius:24px;background:var(--card);border:0;padding:10px 16px}
.rb{width:44px;height:44px;min-height:44px;padding:0;border-radius:50%;background:var(--card);color:var(--pur);display:grid;place-items:center;flex:none}
.rb svg{width:24px;height:24px}
.rb.pri{background:linear-gradient(135deg,var(--pur),color-mix(in srgb,var(--pur) 55%,#ff5fa2));color:#fff;box-shadow:0 4px 14px color-mix(in srgb,var(--pur) 40%,transparent)}
.rb.red{background:#e5484d;color:#fff}
.rec{flex:1;display:flex;align-items:center;gap:10px;font-weight:600}.rec i{width:12px;height:12px;border-radius:50%;background:#e5484d;animation:x2b 1s infinite}
@keyframes x2b{50%{opacity:.25}}
.bub.med{padding:4px}.cimg{display:block;max-width:100%;max-height:300px;border-radius:14px;cursor:pointer}.cvid{display:block;max-width:100%;max-height:340px;border-radius:14px;background:#000}
.caud{display:block;width:220px;max-width:100%;height:40px}
#x2v{position:fixed;inset:0;z-index:70;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center}#x2v img{max-width:100%;max-height:100%}
`;document.head.appendChild(x2css);

/* ---------- 1) หน้าต่างติดตั้งแอป ---------- */
var dip=null,x2ios=/iphone|ipad|ipod/i.test(navigator.userAgent),x2sa=(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone;
function insHide(x){var e=document.getElementById("ins");if(e)e.remove();if(x)try{sessionStorage.setItem("insX","1")}catch(_){}}
function insShow(){var skip=0;try{skip=sessionStorage.getItem("insX")}catch(_){}
  if(x2sa||skip||document.getElementById("ins"))return;
  var how=dip?"":x2ios?'<li>แตะปุ่มแชร์ ⬆️ ด้านล่าง แล้วเลือก <b>เพิ่มไปยังหน้าจอโฮม</b></li>':'<li>เปิดเมนู ⋮ ของเบราว์เซอร์ แล้วเลือก <b>ติดตั้งแอป</b></li>';
  var d=document.createElement("div");d.id="ins";
  d.innerHTML='<div class="bk" onclick="insHide(1)"></div><div class="sh"><div class="hd2"><div class="ico"><img alt="" src="icon-192.png" onerror="this.replaceWith(document.createTextNode(\'📒\'))"></div></div><h2>ติดตั้งแอปสมุดการบ้าน</h2><p>เปิดจากหน้าจอโฮมได้ทันที เต็มจอ ไม่ต้องพิมพ์ลิงก์</p><ul><li>⚡ เปิดไว ใช้งานลื่นเหมือนแอปจริง</li><li>🔔 แจ้งเตือนเมื่อเพื่อนทักและใกล้ถึงกำหนดส่ง</li><li>☁️ ผูกบัญชีเพื่อเก็บข้อมูลไม่หาย</li>'+how+'</ul>'+(dip?'<button class="go" onclick="insGo()">ติดตั้งเลย</button>':'')+'<button class="lt" onclick="insHide(1)">ไว้ทีหลัง</button></div>';
  document.body.appendChild(d)}
function insGo(){if(!dip)return;dip.prompt();dip.userChoice.then(function(){dip=null;insHide()}).catch(function(){})}
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();dip=e;insHide();insShow()});
window.addEventListener("appinstalled",function(){insHide()});
setTimeout(function(){if(!dip)insShow()},900);

/* ---------- 5) ขออนุญาตทันทีที่กดครั้งแรก ---------- */
document.addEventListener("click",function ask(){if(document.getElementById("ins"))return;document.removeEventListener("click",ask);
  if(nfSupported()&&Notification.permission==="default")Notification.requestPermission().then(function(p){if(p==="granted"){S.nf.on=true;save();render()}});
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(_){}});

/* ---------- 6) สีหลายสี + วงกลมเลือกเอง ---------- */
ACC.length=0;["#5b55d6","#7c3aed","#a855f7","#e0508b","#be185d","#ef4444","#f97316","#d97706","#16a34a","#12a37f","#0d9488","#0891b2","#2f6fed","#1d4ed8","#64748b","#111827"].forEach(function(c){ACC.push(c)});
window.setAcc=function(c){S.mode="";S.accent=c;applyTheme();save();render()};

/* ---------- 2) บัญชี + สำรองข้อมูล (ไม่บังคับ) ---------- */
S.acc=S.acc||null;var accMsg="",_bt;
function accEmail(v){v=String(v).trim().toLowerCase();if(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v))return v;var p=v.replace(/[\s-]/g,"");return /^\+?\d{9,15}$/.test(p)?p.replace("+","")+"@phone.sornpan.app":null}
function accErr(e){var c=e&&e.code||"";return c==="auth/email-already-in-use"||c==="auth/credential-already-in-use"?"บัญชีนี้มีอยู่แล้ว กด เข้าสู่ระบบ แทน":c==="auth/wrong-password"||c==="auth/invalid-credential"||c==="auth/user-not-found"?"อีเมล/เบอร์หรือรหัสผ่านไม่ถูกต้อง":c==="auth/weak-password"?"รหัสผ่านสั้นเกินไป":c==="auth/operation-not-allowed"?"ต้องเปิด Email/Password ที่ Firebase > Authentication ก่อน":c==="permission-denied"?"ต้องเพิ่มกฎ backups ใน Firestore":"ทำรายการไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่"}
function bkData(){var o=JSON.parse(JSON.stringify(S));delete o.bg;if(o.tt)delete o.tt.key;(o.tasks||[]).forEach(function(t){delete t.img});return JSON.stringify(o)}
function backup(){if(!S.acc)return Promise.resolve();return fbInit().then(function(db){var u=firebase.auth().currentUser,d=bkData();if(d.length>900000)throw{code:"big"};return db.collection("backups").doc(u.uid).set({data:d,ts:Date.now()})})}
var _sv2=window.save;window.save=function(){_sv2();if(S.acc){clearTimeout(_bt);_bt=setTimeout(function(){backup().catch(function(){})},8000)}};
function accDo(mode){var id=document.getElementById("ai").value,pw=document.getElementById("ap").value,em=accEmail(id);
  if(!em){accMsg="ใส่อีเมลหรือเบอร์โทรให้ถูกต้อง";render();return}
  if(pw.length<6){accMsg="รหัสผ่านอย่างน้อย 6 ตัว";render();return}
  accMsg="กำลังดำเนินการ...";render();
  fbInit().then(function(){var au=firebase.auth();
    if(mode==="up")return au.currentUser.linkWithCredential(firebase.auth.EmailAuthProvider.credential(em,pw)).then(function(){S.acc={id:id.trim()};_save();return backup()}).then(function(){accMsg="ผูกบัญชีแล้ว ข้อมูลถูกสำรองไว้";render()});
    return au.signInWithEmailAndPassword(em,pw).then(function(r){return firebase.firestore().collection("backups").doc(r.user.uid).get()}).then(function(d){
      if(d.exists){var o=JSON.parse(d.data().data);o.acc={id:id.trim()};Object.keys(o).forEach(function(k){S[k]=o[k]})}else S.acc={id:id.trim()};
      _save();location.reload()})
  }).catch(function(e){accMsg=accErr(e);render()})}
function accBk(){accMsg="กำลังสำรอง...";render();backup().then(function(){accMsg="สำรองข้อมูลแล้ว";render()}).catch(function(e){accMsg=e&&e.code==="big"?"ข้อมูลใหญ่เกินไป":accErr(e);render()})}
function accOut(){if(!confirm("ออกจากระบบ? ข้อมูลในเครื่องนี้จะถูกล้าง (ข้อมูลยังอยู่ในบัญชี)"))return;
  backup().catch(function(){}).then(function(){return firebase.auth().signOut()}).then(function(){localStorage.removeItem(KEY);location.reload()})}
function accCard(){var h='<div class="sec"><h2>บัญชี</h2></div><div class="card">';
  if(S.acc)h+='<div class="muted" style="margin-bottom:10px">เข้าสู่ระบบอยู่: <b>'+esc(S.acc.id)+'</b><br>ข้อมูลสำรองอัตโนมัติ ใช้ย้ายเครื่องได้</div><div class="row"><button class="ghost" onclick="accBk()">สำรองตอนนี้</button><button class="danger" onclick="accOut()">ออกจากระบบ</button></div>';
  else h+='<div class="muted" style="margin-bottom:10px">ไม่บังคับ ใช้แอปได้ปกติ ผูกอีเมลหรือเบอร์โทรเพื่อเก็บข้อมูลไว้ย้ายเครื่อง</div><input id="ai" placeholder="อีเมล หรือ เบอร์โทร" autocapitalize="none" style="margin-bottom:8px"><input id="ap" type="password" placeholder="รหัสผ่าน (อย่างน้อย 6 ตัว)" style="margin-bottom:8px"><div class="row"><button class="ghost" onclick="accDo(\'in\')">เข้าสู่ระบบ</button><button onclick="accDo(\'up\')">สร้าง/ผูกบัญชี</button></div>';
  return h+'<div class="err">'+esc(accMsg)+'</div></div>'}
var _st2=window.settings;window.settings=function(){var s=_st2();
  s=s.replace(/<div class="sw">[\s\S]*?<\/button><\/div>/,function(m){var cu=ACC.indexOf(S.accent)<0;return m.replace(/<\/div>$/,'<label class="cc'+(cu?' on':'')+'" aria-label="เลือกสีเอง"><input type="color" value="'+(/^#[0-9a-f]{6}$/i.test(S.accent)?S.accent:"#5b55d6")+'" onchange="setAcc(this.value)"></label></div>')});
  return s.replace('<div class="sec"><h2>อัปเดตแอป</h2></div>',function(){return accCard()+'<div class="sec"><h2>อัปเดตแอป</h2></div>'})};

/* ---------- 3) แชท: รูป / วิดีโอ / เสียง ---------- */
var PARTS={},BLOB={},ph='<span style="opacity:.7">กำลังโหลดสื่อ...</span>',recM=null,recC=[],recT=0,recI=null,recSend=0,recOn=0;
var IC={img:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="9" cy="10" r="1.8"/><path d="m4 18 5-5 4 4 3-3 4 4"/></svg>',
cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.2" r="3.6"/></svg>',
mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
send:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3.4 20.4 21 12 3.4 3.6 3.3 10l12.6 2-12.6 2z"/></svg>',
bin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/></svg>'};
function barHtml(){if(recOn)return '<button class="rb red" aria-label="ยกเลิก" onclick="recStop(0)">'+IC.bin+'</button><div class="rec"><i></i><span id="rt">0:00</span><span class="muted">กำลังอัดเสียง...</span></div><button class="rb pri" aria-label="ส่งเสียง" onclick="recStop(1)">'+IC.send+'</button>';
  return '<button class="rb" aria-label="รูป/วิดีโอ" onclick="document.getElementById(\'cf\').click()">'+IC.img+'</button><button class="rb" aria-label="ถ่ายภาพ" onclick="document.getElementById(\'cc\').click()">'+IC.cam+'</button><input id="cin" maxlength="500" placeholder="พิมพ์ข้อความ..." autocomplete="off" value="'+esc(chatDraft)+'" oninput="chatDraft=this.value;mbDraw()" onkeydown="if(event.key===\'Enter\')sendMsg()"><button id="mb" class="rb pri" onclick="mainBtn()">'+(chatDraft?IC.send:IC.mic)+'</button>'}
function barDraw(){var b=document.getElementById("cb2");if(b)b.innerHTML=barHtml()}
function mbDraw(){var b=document.getElementById("mb");if(b)b.innerHTML=chatDraft.trim()?IC.send:IC.mic}
function mainBtn(){if(chatDraft.trim())sendMsg();else recStart()}
window.chat=function(){var f=getP(vid);if(!f||f.id==="me")return hd("แชท");
  return hd(esc(f.name))+'<div id="msgs" class="msgs"></div><input id="cf" type="file" accept="image/*,video/*" hidden onchange="pickMedia(this)"><input id="cc" type="file" accept="image/*,video/*" capture hidden onchange="pickMedia(this)"><div class="cb2" id="cb2">'+barHtml()+'</div>'};
function b2d(b){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(r.result)};r.onerror=no;r.readAsDataURL(b)})}
function readImg(f){return new Promise(function(ok,no){var im=new Image(),u=URL.createObjectURL(f);im.onload=function(){var m=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*m);c.height=Math.round(im.height*m);c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL("image/jpeg",.7))};im.onerror=no;im.src=u})}
function shrinkVid(f){return new Promise(function(ok,no){var v=document.createElement("video");v.src=URL.createObjectURL(f);v.playsInline=true;v.preload="auto";v.onerror=function(){no("เปิดวิดีโอนี้ไม่ได้")};
  v.onloadedmetadata=function(){if(v.duration>30){no("วิดีโอยาวเกิน 30 วินาที");return}
    try{var s=Math.min(1,480/Math.max(v.videoWidth,v.videoHeight)),c=document.createElement("canvas");c.width=Math.round(v.videoWidth*s/2)*2;c.height=Math.round(v.videoHeight*s/2)*2;var x=c.getContext("2d"),st=c.captureStream(24),ac=getAC(),d=ac.createMediaStreamDestination();ac.createMediaElementSource(v).connect(d);d.stream.getAudioTracks().forEach(function(t){st.addTrack(t)});
      var mt=["video/webm;codecs=vp8,opus","video/webm","video/mp4"].filter(function(t){return MediaRecorder.isTypeSupported(t)})[0],r=new MediaRecorder(st,{mimeType:mt,videoBitsPerSecond:450000,audioBitsPerSecond:32000}),ch=[];
      r.ondataavailable=function(e){if(e.data.size)ch.push(e.data)};r.onstop=function(){ok(new Blob(ch,{type:mt.split(";")[0]}))};
      var draw=function(){x.drawImage(v,0,0,c.width,c.height);if(!v.ended)requestAnimationFrame(draw)};v.onended=function(){r.stop()};r.start();v.play().then(draw).catch(function(){no("ย่อวิดีโอไม่ได้")})}
    catch(e){no(f.size<=2500000?"":"ย่อวิดีโอไม่ได้ ลองวิดีโอที่สั้นลง")}}})}
function sendMedia(type,s,ex){if(!chatPeer||!S.code){toast("กำลังเชื่อมต่อ ลองอีกครั้งในไม่กี่วินาที");return Promise.resolve()}
  var key=chatKey,peer=chatPeer,mid=Date.now().toString(36)+Math.random().toString(36).slice(2,6),n=Math.ceil(s.length/700000);toast("กำลังส่ง...");
  return fbInit().then(function(db){var me=firebase.auth().currentUser.uid,b={chat:key,from:S.code,fromUid:me,uids:[me,peer]},ps=[];
    for(var i=0;i<n;i++)ps.push(db.collection("messages").add(Object.assign({},b,{type:"part",mid:mid,i:i,data:s.slice(i*700000,(i+1)*700000),text:"",ts:Date.now()})));
    return Promise.all(ps).then(function(){return db.collection("messages").add(Object.assign({},b,{type:type,mid:mid,n:n,mime:(ex&&ex.mime)||"",dur:(ex&&ex.dur)||0,text:"",ts:Date.now()}))})})
  .then(function(){toast("ส่งแล้ว")}).catch(function(e){toast(e&&e.code==="permission-denied"?"ส่งไม่ได้: Firestore ยังไม่อนุญาต":"ส่งไม่สำเร็จ ลองใหม่อีกครั้ง")})}
function pickMedia(inp){var f=inp.files[0];inp.value="";if(!f)return;
  if(/^image\//.test(f.type))readImg(f).then(function(s){return sendMedia("img",s,{mime:"image/jpeg"})}).catch(function(){toast("เปิดรูปนี้ไม่ได้")});
  else if(/^video\//.test(f.type)){toast("กำลังย่อวิดีโอ ใช้เวลาเท่าความยาวคลิป...");shrinkVid(f).then(b2d).then(function(d){return sendMedia("vid",d,{mime:"video/webm"})}).catch(function(m){toast(typeof m==="string"&&m?m:"ส่งวิดีโอไม่ได้")})}}
function recStart(){if(!navigator.mediaDevices||!window.MediaRecorder){toast("เครื่องนี้ยังไม่รองรับการอัดเสียง");return}
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){var mt=["audio/webm;codecs=opus","audio/mp4","audio/webm"].filter(function(t){return MediaRecorder.isTypeSupported(t)})[0];
    recM=new MediaRecorder(st,mt?{mimeType:mt,audioBitsPerSecond:24000}:{audioBitsPerSecond:24000});recC=[];recSend=0;
    recM.ondataavailable=function(e){if(e.data.size)recC.push(e.data)};
    recM.onstop=function(){st.getTracks().forEach(function(t){t.stop()});clearInterval(recI);recOn=0;barDraw();if(!recSend)return;var b=new Blob(recC,{type:recM.mimeType||"audio/webm"}),dur=Math.round((Date.now()-recT)/1000);if(dur<1){toast("สั้นเกินไป");return}b2d(b).then(function(d){return sendMedia("aud",d,{mime:b.type,dur:dur})})};
    recM.start();recT=Date.now();recOn=1;barDraw();
    recI=setInterval(function(){var s=Math.round((Date.now()-recT)/1000),e=document.getElementById("rt");if(e)e.textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0");if(s>=120)recStop(1)},500)
  }).catch(function(){toast("ต้องอนุญาตไมโครโฟนก่อน จึงจะอัดเสียงได้")})}
function recStop(send){recSend=send;if(recM&&recM.state!=="inactive")recM.stop()}
function mUrl(m){if(m.mid in BLOB)return BLOB[m.mid];var p=PARTS[m.mid];if(!p||Object.keys(p).length<m.n)return "";var s="";for(var i=0;i<m.n;i++)s+=p[i];
  if(m.type==="img"){BLOB[m.mid]=s;return s}BLOB[m.mid]="";
  fetch(s).then(function(r){return r.blob()}).then(function(b){BLOB[m.mid]=URL.createObjectURL(b);chatPaint(0)}).catch(function(){delete BLOB[m.mid]});return ""}
function x2view(s){var d=document.createElement("div");d.id="x2v";d.innerHTML='<img alt="" src="'+s+'">';d.onclick=function(){d.remove()};document.body.appendChild(d)}
function bubBody(m){var u;
  if(m.type==="img"){u=mUrl(m);return u?'<img class="cimg" alt="" src="'+u+'" onclick="x2view(this.src)">':ph}
  if(m.type==="vid"){u=mUrl(m);return u?'<video class="cvid" src="'+u+'" controls playsinline preload="metadata"></video>':ph}
  if(m.type==="aud"){u=mUrl(m);return u?'<audio class="caud" src="'+u+'" controls preload="metadata"></audio>':ph}
  return esc(m.text)}
window.chatPaint=function(stick){var box=document.getElementById("msgs");if(!box)return;
  var near=stick||(window.innerHeight+window.scrollY>=document.body.scrollHeight-120);
  box.innerHTML=chatErr?'<div class="card muted">'+esc(chatErr)+'</div>':chatMsgs.length?chatMsgs.map(function(m){var me=m.from===S.code;return '<div class="bub '+(me?'mine':'oth')+(m.type?' med':'')+'">'+bubBody(m)+'<div class="btm" style="padding:'+(m.type?'0 8px 4px':'0')+'">'+fmtT(m.ts)+'</div></div>'}).join(""):'<div class="card muted">ยังไม่มีข้อความ ลองทักเพื่อนได้เลย</div>';
  if(near)window.scrollTo(0,document.body.scrollHeight)};
window.chatMount=function(){var f=getP(vid);if(!f||f.id==="me")return;
  if(!S.code){chatErr="กำลังสร้าง ID ของคุณ ลองเข้าใหม่ในไม่กี่วินาที";syncMe();chatPaint(1);return}
  var key=pairId(S.code,f.id);if(chatKey===key&&chatUnsub){chatPaint(1);return}
  chatStop();chatKey=key;chatPaint(1);
  fbInit().then(function(db){var me=firebase.auth().currentUser.uid;
    var peer=f.uid?Promise.resolve(f.uid):db.collection("users").doc(f.id).get().then(function(d){if(!d.exists)throw 0;f.uid=d.data().owner;_save();return f.uid});
    return peer.then(function(fu){if(chatKey!==key)return;chatPeer=fu;
      chatUnsub=db.collection("messages").where("uids","array-contains",me).where("chat","==",key).onSnapshot(function(snap){
        if(chatKey!==key)return;var l=[];
        snap.forEach(function(d){var x=d.data();if(x.type==="part"){(PARTS[x.mid]=PARTS[x.mid]||{})[x.i]=x.data;return}
          l.push({id:d.id,from:String(x.from||""),text:String(x.text||"").slice(0,500),ts:+x.ts||0,type:x.type||"",mid:x.mid||"",n:+x.n||0})});
        l.sort(function(a,b){return a.ts-b.ts});chatFirst=0;chatErr="";chatMsgs=l.slice(-100);chatPaint(0)},
      function(e){var c=e&&e.code||"";chatErr=c==="permission-denied"?"Firebase ยังไม่อนุญาตให้อ่านแชท ต้องเพิ่มกฎของ messages ใน Firestore":c==="failed-precondition"?"Firestore ต้องสร้าง Index สำหรับแชท ("+((e.message||"").match(/https:\/\/\S+/)||[""])[0]+")":"อ่านข้อความไม่ได้ ตรวจอินเทอร์เน็ต";chatPaint(1)})})
  }).catch(function(){if(chatKey===key){chatErr="เชื่อมต่อแชทไม่ได้ ลองใหม่อีกครั้ง";chatPaint(1)}})};
chatStop();

/* ---------- 4) แจ้งเตือนเมื่อมีคนทัก (ทุกหน้า + ตอนพับแอป) ---------- */
var UNR={},wStart=Date.now()-3000,wOn=0;
function x2watch(){if(wOn||!FB.apiKey||!S.code)return;wOn=1;
  fbInit().then(function(db){var me=firebase.auth().currentUser.uid,q=db.collection("messages").where("uids","array-contains",me);
    var on=function(snap){snap.docChanges().forEach(function(c){if(c.type!=="added")return;var x=c.doc.data();if(c.doc.metadata.hasPendingWrites||x.fromUid===me||/^(part|read|theme)$/.test(x.type)||(+x.ts||0)<=wStart)return;
        if(view==="chat"&&vid===x.from&&!document.hidden)return;
        var f=S.friends.filter(function(q){return q.id===x.from})[0];UNR[x.from]=(UNR[x.from]||0)+1;
        notify("💬 "+(f?f.name:"เพื่อน"),x.type==="img"?"📷 ส่งรูปภาพ":x.type==="vid"?"🎬 ส่งวิดีโอ":x.type==="aud"?"🎤 ส่งข้อความเสียง":String(x.text||"").slice(0,80),"hwchat"+x.from)});
      navDraw()};
    q.where("ts",">",wStart).onSnapshot(on,function(e){if(e&&e.code==="failed-precondition")q.onSnapshot(on,function(){wOn=0});else wOn=0})}).catch(function(){wOn=0})}
var _nd=window.navDraw;window.navDraw=function(){_nd();var n=0;for(var k in UNR)n+=UNR[k];var b=nav.children[2];if(n&&b)b.insertAdjacentHTML("beforeend",'<span class="nb">'+n+'</span>')};
var _r2=window.render;window.render=function(){if(view==="chat"&&UNR[vid])UNR[vid]=0;return _r2.apply(this,arguments)};
setInterval(x2watch,4000);x2watch();

/* ---------- แถบแชทสไตล์ + / ไมค์ / ลูกศร (ตามรูปตัวอย่าง) ---------- */
var x2c=document.createElement("style");x2c.textContent=`
.cb2{background:transparent;border:0;padding:8px 12px calc(10px + env(safe-area-inset-bottom,0px));pointer-events:none}
.pl2{pointer-events:auto;position:relative;display:flex;align-items:center;gap:2px;background:var(--ink);color:var(--onink);border-radius:28px;padding:6px 8px;box-shadow:0 6px 22px rgba(0,0,0,.22);min-height:56px}
.pl2 input#cin{flex:1;min-width:0;background:transparent;color:inherit;border:0;border-radius:0;padding:8px 6px;font-size:17px;outline:0}
.pl2 input#cin::placeholder{color:inherit;opacity:.5}
.pb{width:42px;height:42px;min-height:42px;padding:0;border-radius:50%;background:transparent;color:inherit;display:grid;place-items:center;flex:none}
.pb svg{width:26px;height:26px}.pb.sm{width:26px}.pb.sm svg{width:16px;height:16px;opacity:.7}
.pb.snd{opacity:.45;transition:.15s}.pb.snd.on{opacity:1;background:var(--pur);color:#fff}
.pl2 .rec{color:inherit}
.x2m{position:absolute;left:0;bottom:calc(100% + 10px);background:var(--ink);color:var(--onink);border-radius:20px;padding:6px;box-shadow:0 8px 26px rgba(0,0,0,.3);display:grid;animation:x2f .15s}
.x2m.r{left:auto;right:0}
.x2m button{background:transparent;color:inherit;font-weight:400;min-height:46px;justify-content:flex-start;display:flex;align-items:center;gap:12px;white-space:nowrap;border-radius:14px;padding:0 16px}
.x2m button:active{background:rgba(255,255,255,.14)}
`;document.head.appendChild(x2c);
var x2s=function(p,w){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||1.8)+'" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'};
var X2={plus:x2s('<path d="M12 4.5v15M4.5 12h15"/>',2),chev:x2s('<path d="m6 9 6 6 6-6"/>',2.4),ret:x2s('<path d="M19.5 5v6.5a3 3 0 0 1-3 3H4.5M9 10l-4.5 4.5L9 19"/>',2)};
window.barHtml=function(){
  if(recOn)return '<button class="pb" aria-label="ยกเลิก" onclick="recStop(0)">'+IC.bin+'</button><div class="rec"><i></i><span id="rt">0:00</span><span style="opacity:.7">กำลังอัดเสียง...</span></div><button class="pb snd on" aria-label="ส่งเสียง" onclick="recStop(1)">'+X2.ret+'</button>';
  return '<button class="pb" aria-label="เพิ่ม" onclick="x2menu(\'a\')">'+X2.plus+'</button><input id="cin" maxlength="500" placeholder="พิมพ์ข้อความ..." autocomplete="off" value="'+esc(chatDraft)+'" oninput="chatDraft=this.value;mbDraw()" onkeydown="if(event.key===\'Enter\')sendMsg()"><button class="pb" aria-label="อัดเสียง" onclick="recStart()">'+IC.mic+'</button><button class="pb sm" aria-label="ตัวเลือกเพิ่มเติม" onclick="x2menu(\'b\')">'+X2.chev+'</button><button id="mb" class="pb snd'+(chatDraft.trim()?' on':'')+'" aria-label="ส่ง" onclick="sendMsg()">'+X2.ret+'</button>'};
window.mbDraw=function(){var b=document.getElementById("mb");if(b)b.classList.toggle("on",!!chatDraft.trim())};
window.chat=function(){var f=getP(vid);if(!f||f.id==="me")return hd("แชท");
  return hd(esc(f.name))+'<div id="msgs" class="msgs"></div><input id="cf" type="file" accept="image/*,video/*" hidden onchange="pickMedia(this)"><input id="cc" type="file" accept="image/*" capture hidden onchange="pickMedia(this)"><input id="cv" type="file" accept="video/*" capture hidden onchange="pickMedia(this)"><div class="cb2"><div class="pl2" id="cb2">'+barHtml()+'</div></div>'};
function x2menu(k){var m=document.getElementById("x2m");if(m){var same=m.dataset.k===k;m.remove();if(same)return}
  var it=k==="a"?[["🖼️","รูปภาพ / วิดีโอ จากเครื่อง","cf"],["📷","ถ่ายภาพ","cc"]]:[["🎤","อัดเสียง","rec"],["🎬","ถ่ายวิดีโอ","cv"]];
  m=document.createElement("div");m.id="x2m";m.dataset.k=k;m.className="x2m"+(k==="b"?" r":"");
  m.innerHTML=it.map(function(i){return '<button onclick="x2pick(\''+i[2]+'\')"><span>'+i[0]+'</span>'+i[1]+'</button>'}).join("");
  document.getElementById("cb2").appendChild(m)}
function x2pick(id){var m=document.getElementById("x2m");if(m)m.remove();if(id==="rec")recStart();else document.getElementById(id).click()}
document.addEventListener("click",function(e){var m=document.getElementById("x2m");if(m&&!e.target.closest("#x2m,.pb"))m.remove()});

/* ---------- แจ้งเตือน: ป๊อปอัปด้านบนแป๊บเดียว แล้วเก็บไว้ที่หน้าแจ้งเตือน ---------- */
S.nlog=S.nlog||[];
var x2ts=document.createElement("style");x2ts.textContent="#x2t{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 10px);max-width:496px;margin:0 auto;z-index:80;background:var(--ink);color:var(--onink);padding:12px 16px;border-radius:18px;box-shadow:0 8px 24px rgba(0,0,0,.28);font-size:15px;line-height:1.35;pointer-events:none;animation:x2d .25s ease}#x2t[hidden]{display:none}@keyframes x2d{from{transform:translateY(-120%);opacity:0}}";document.head.appendChild(x2ts);
window.toast=function(m){var o=document.getElementById("tst");if(o)o.remove();var e=document.getElementById("x2t");if(!e){e=document.createElement("div");e.id="x2t";document.body.appendChild(e)}
  e.textContent=m;e.hidden=false;e.style.animation="none";void e.offsetWidth;e.style.animation="";clearTimeout(e._t);e._t=setTimeout(function(){e.hidden=true},2500)};
function logN(t,b,tag){S.nlog.unshift({t:String(t),b:String(b),ts:Date.now(),g:/^hwchat/.test(tag||"")?String(tag).slice(6):""});S.nlog=S.nlog.slice(0,40);_save()}
var _nt=window.notify;window.notify=function(t,b,tag){if(!/^hwtest/.test(tag||""))logN(t,b,tag);_nt(t,b,tag)};
var _bl=window.bell;window.bell=function(){var s=_bl(),l=S.nlog.map(function(n){return '<div class="card"'+(n.g?' onclick="go(\'chat\',\''+esc(n.g)+'\')" style="cursor:pointer"':'')+'><b>'+esc(n.t)+'</b><div>\u200b'+esc(n.b)+'</div><div class="muted">'+fmtT(n.ts)+'</div></div>'}).join("");
  if(l)l+='<button class="ghost" style="width:100%;margin-bottom:14px" onclick="S.nlog=[];_save();render()">ล้างประวัติแจ้งเตือน</button>';
  return s.replace("</h1></div>",function(){return "</h1></div>"+l})};
