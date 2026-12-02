/* timetable.js : ตารางเรียน + ให้ AI อ่านรูปตาราง + แจ้งเตือนก่อนเรียน
   วางต่อจาก extras4.js:  <script src="timetable.js"></script> */
(function(){
var DAYS=["อาทิตย์","จันทร์","อังคาร","พุธ","พฤหัสบดี","ศุกร์","เสาร์"],ORDER=[1,2,3,4,5,6,0],LEADS=[5,10,15,20,30,45,60];
var MODELS=["gemini-3.8-flash","gemini-3.5-flash-lite","gemini-3.1-flash-lite"];
S.tt=Object.assign({on:false,lead:10,classes:[],key:"",model:"",prompt:""},S.tt||{});S.ttl=S.ttl||{};
/* ใส่ลิงก์ Cloudflare Worker ตรงนี้ (ดูวิธีใน worker.js) ถ้าใส่แล้วทุกเครื่องใช้ AI ได้เลยโดยไม่ต้องใส่คีย์ */
var TT_PROXY="";
var ttDraft=null,ttBusy=false,ttMsg="",ttErr="",ttEd=null,ttSrc="",ttTm=null,ttImg="",ttFix=null,ttFixBusy=false;

/* ---------- ตัวช่วย ---------- */
function toMin(s){var p=String(s).split(":");return(+p[0])*60+(+p[1]||0)}
function p2(n){return String(n).padStart(2,"0")}
function nowMin(){var d=new Date();return d.getHours()*60+d.getMinutes()}
function sortC(a,b){return a.day-b.day||toMin(a.start)-toMin(b.start)}
function todayList(){var d=new Date().getDay();return S.tt.classes.filter(function(c){return c.day===d}).sort(sortC)}
function sub(c){var a=[];if(c.code)a.push(esc(c.code));if(c.room)a.push("ห้อง "+esc(c.room));return a.length?'<div class="muted">'+a.join(" · ")+'</div>':""}
function rng(c){return c.start+" – "+c.end}
function nextClass(){var n=nowMin();return todayList().filter(function(c){return toMin(c.start)>n&&toMin(c.end)>n})[0]||null}
function curClass(){var n=nowMin();return todayList().filter(function(c){return toMin(c.start)<=n&&n<toMin(c.end)})[0]||null}

/* ---------- การ์ดหน้าแรก ---------- */
window.ttHero=function(){
  var T=S.tt,go_=' onclick="go(\'tt\')" style="cursor:pointer"';
  if(!T.classes.length)return '<div class="hero tt"'+go_+'><div class="tk">ตารางเรียน</div><div class="tv">ยังไม่มีตารางเรียน</div><div class="tn"><span>อัปโหลดรูปตาราง ให้ AI ช่วยอ่านให้</span><b>เริ่มเลย ›</b></div></div>';
  var l=todayList(),c=curClass(),x=nextClass(),line;
  if(!l.length)return '<div class="hero tt"'+go_+'><div class="tk">ตารางเรียนวันนี้</div><div class="tv">วันนี้ไม่มีคาบเรียน</div><div class="tn"><span>พักผ่อนหรือทบทวนบทเรียนได้เลย</span><b>ดูตาราง ›</b></div></div>';
  if(c)line='<span>กำลังเรียน · '+esc(c.subject)+'</span><b>ถึง '+c.end+'</b>';
  else if(x)line='<span>คาบถัดไป · '+esc(x.subject)+'</span><b>'+x.start+'</b>';
  else line='<span>เรียนครบทุกคาบแล้ววันนี้</span><b>เก่งมาก</b>';
  return '<div class="hero tt"'+go_+'><div class="tk">ตารางเรียนวันนี้</div><div class="tv">'+l.length+' คาบ<small> · '+l[0].start+' – '+l[l.length-1].end+'</small></div><div class="tn">'+line+'</div></div>'};

/* ---------- หน้าตารางเรียน ---------- */
function summary(){var l=todayList();if(!l.length)return "";
  var names=[];l.forEach(function(c){if(names.indexOf(c.subject)<0)names.push(c.subject)});
  return 'วันนี้เรียน '+names.join(" · ")}
function todayCard(){var T=S.tt,l=todayList(),n=new Date(),c=curClass(),x=nextClass();
  var h='<div class="card ttc"><div class="muted">วัน'+DAYS[n.getDay()]+'ที่ '+n.getDate()+'</div>';
  if(!T.classes.length)return h+'<h2 style="margin-top:4px">ยังไม่มีตารางเรียน</h2><div class="muted" style="margin-top:6px">กดเมนู 1 ด้านล่างเพื่ออัปโหลดตาราง</div></div>';
  if(!l.length)return h+'<h2 style="margin-top:4px">วันนี้ไม่มีคาบเรียน</h2></div>';
  h+='<h2 style="margin:4px 0 4px">วันนี้เรียน '+l.length+' คาบ</h2><div class="muted" style="margin-bottom:10px">'+esc(summary())+'</div>';
  h+=l.map(function(k){var st=k===c?'<span class="bd on">กำลังเรียน</span>':k===x?'<span class="bd">ถัดไป</span>':toMin(k.end)<=nowMin()?'<span class="bd dn">จบแล้ว</span>':'';
    return '<div class="trow'+(toMin(k.end)<=nowMin()?' past':'')+'"><div class="tm"><b>'+k.start+'</b><span>'+k.end+'</span></div><div class="t"><b>'+esc(k.subject)+'</b>'+sub(k)+'</div>'+st+'</div>'}).join("");
  return h+'</div>'}
function rowHtml(c,w){var del=w==="d"?"ttDraftDel":"ttDel";
  return '<div class="swr"><button class="swd l" aria-label="ลบคาบนี้" onclick="'+del+'('+c.id+')">ลบ</button><button class="swd r" aria-label="ลบคาบนี้" onclick="'+del+'('+c.id+')">ลบ</button><div class="trow swi"><div class="tm"><b>'+c.start+'</b><span>'+c.end+'</span></div><div class="t"><b>'+esc(c.subject)+'</b>'+sub(c)+'</div><button class="ghost ed" onclick="ttEdit(\''+w+'\','+c.id+')">แก้ไข</button></div></div>'}
function weekCard(){var T=S.tt;if(!T.classes.length)return"";
  var h='<div class="sec"><h2>ตารางทั้งสัปดาห์</h2><span class="muted">'+T.classes.length+' คาบ</span></div><div class="muted" style="margin:-4px 0 10px">เลื่อนวิชาไปทางซ้ายหรือขวาเพื่อลบ</div><button class="ghost" style="width:100%;margin-bottom:10px" onclick="ttFixOpen(\'w\')">⏰ แก้ไขเวลาเรียน (ให้ AI ตรวจ)</button>',td=new Date().getDay();
  ORDER.forEach(function(d){var l=T.classes.filter(function(c){return c.day===d}).sort(sortC);if(!l.length)return;
    h+='<div class="card"><div class="dh'+(d===td?' now':'')+'">'+DAYS[d]+(d===td?' · วันนี้':'')+'</div>'+l.map(function(c){return rowHtml(c,"w")}).join("")+'</div>'});
  return h+'<button class="danger" style="width:100%" onclick="ttClear()">ลบตารางทั้งหมด</button>'}
function notiCard(){var T=S.tt,ok=nfGranted(),custom=LEADS.indexOf(T.lead)<0;
  var h='<div class="sec"><h2>แจ้งเตือนก่อนเรียน</h2></div><div class="card"><div class="fxb" style="margin-top:0"><span><b>เตือนเมื่อใกล้ถึงคาบเรียน</b><div class="muted">'+(T.on&&ok?'เปิดอยู่':T.on?'ต้องอนุญาตการแจ้งเตือนของเครื่องก่อน':'ปิดอยู่')+'</div></span><button class="'+(T.on&&ok?'on':'')+'" onclick="ttToggle()">'+(T.on&&ok?'เปิด':'ปิด')+'</button></div>';
  h+='<div class="muted" style="margin:14px 0 8px">เตือนก่อนเริ่มเรียนกี่นาที</div><div class="chips" style="flex-wrap:wrap">'+LEADS.map(function(m){return '<button class="'+(T.lead===m?'on':'')+'" onclick="ttLead('+m+')">'+m+' นาที</button>'}).join("")+'</div>';
  h+='<div class="row" style="margin:10px 0 0;align-items:center"><input id="ttl" type="number" inputmode="numeric" min="1" max="180" placeholder="กำหนดเอง (นาที)" value="'+(custom?T.lead:'')+'"><button style="flex:none;max-width:90px" onclick="ttLead(document.getElementById(\'ttl\').value)">ตกลง</button></div>';
  return h+'<div class="muted" style="margin-top:10px">ตอนนี้ตั้งไว้ ก่อนเรียน '+T.lead+' นาที</div></div>'}
function manualCard(){return '<details class="card"><summary><b>เพิ่มคาบเรียนเอง</b></summary><div style="margin-top:10px"><select id="mdy">'+ORDER.map(function(d){return '<option value="'+d+'">วัน'+DAYS[d]+'</option>'}).join("")+'</select><div class="row" style="margin-top:8px"><input id="mst" type="time" value="08:30"><input id="men" type="time" value="09:20"></div><input id="msb" maxlength="40" placeholder="ชื่อวิชา" style="margin-bottom:8px"><input id="mrm" maxlength="20" placeholder="ห้องเรียน (ไม่บังคับ)" style="margin-bottom:8px"><div class="err">'+esc(ttErr)+'</div><button style="width:100%" onclick="ttAdd()">เพิ่มคาบเรียน</button></div></details>'}
function keyCard(){var T=S.tt,px=!!TT_PROXY;
  var h='<details class="card"'+(T.key||px?'':' open')+'><summary><b>ตั้งค่า AI อ่านตาราง</b> <span class="muted">'+(px?'':(T.key?'· ใส่คีย์แล้ว':'· ต้องใส่คีย์ก่อนใช้'))+(T.prompt?' · มีคำสั่งเพิ่มเติม':'')+'</span></summary>';
  if(!px)h+='<div style="margin-top:10px" class="muted">AI ใช้ Google Gemini (มีแพ็กเกจฟรี) สร้างคีย์ที่ aistudio.google.com/apikey แล้ววางที่นี่ครั้งเดียว คีย์เก็บในเครื่องนี้เท่านั้น รูปตารางจะถูกส่งไปให้ Google อ่านเฉพาะตอนกดอัปโหลด</div><input id="tk" type="password" autocomplete="off" placeholder="วาง API key" value="'+esc(T.key)+'" style="margin:10px 0 8px"><input id="tmd" placeholder="ชื่อโมเดล (เว้นว่าง = อัตโนมัติ)" value="'+esc(T.model)+'" style="margin-bottom:8px">';
  h+='<div style="margin:'+(px?'10px':'6px')+' 0 6px"><b>คำสั่งเพิ่มเติมถึง AI</b></div><div class="muted" style="margin-bottom:8px">เขียนสั่ง AI เพิ่มได้ ใช้ทั้งตอนอ่านตารางและตอนตรวจเวลาเรียน เช่น "คาบพักเที่ยงคือ 12:00-13:00 ไม่ต้องนับเป็นคาบ" หรือ "คาบละ 50 นาที เริ่มเรียน 08:30"</div><textarea id="tpr" maxlength="800" rows="4" placeholder="พิมพ์คำสั่งที่นี่ (เว้นว่างได้)" style="width:100%;box-sizing:border-box;margin-bottom:8px;font:inherit">'+esc(T.prompt||"")+'</textarea>';
  return h+'<div class="row"><button onclick="ttSaveKey()">บันทึก</button>'+(T.prompt?'<button class="ghost" onclick="ttClearPrompt()">ล้างคำสั่ง</button>':'')+(!px&&T.key?'<button class="ghost" onclick="ttRmKey()">ลบคีย์</button>':'')+'</div></details>'}
function shareCard(){if(!S.tt.classes.length)return"";
  return '<div class="sec"><h2>แชร์ตารางให้เพื่อน</h2></div><div class="card"><div class="muted" style="margin-bottom:10px">ส่งลิงก์ให้เพื่อนที่ยังไม่มีตาราง เพื่อนเปิดลิงก์แล้วกด "ใช้ตารางนี้" ได้เลย ไม่ต้องอัปโหลดรูปใหม่</div><div class="row" style="margin:0"><button class="ghost" onclick="ttCopyLink()">คัดลอกลิงก์</button><button onclick="ttShare()">ส่งให้เพื่อน</button></div></div>'}
function recvCard(){return '<details class="card"'+(S.tt.classes.length?'':' open')+'><summary><b>รับตารางจากเพื่อน</b></summary><div class="muted" style="margin-top:10px">วางลิงก์ที่เพื่อนส่งมา แล้วกดดูตาราง</div><div class="row" style="margin:10px 0 0;align-items:center"><input id="tgi" placeholder="วางลิงก์ตารางที่นี่" autocomplete="off"><button style="flex:none;max-width:110px" onclick="ttRecv()">ดูตาราง</button></div></details>'}
function editHtml(){var E=ttEd,l=E.w==="d"?ttDraft:S.tt.classes,c=l.filter(function(x){return x.id===E.id})[0];if(!c){ttEd=null;return ttView()}
  var v=function(x){return esc(x||"")};
  return '<div class="top"><button class="ib" aria-label="กลับ" onclick="ttEdCancel()" style="font-size:30px">‹</button><h1>แก้ไขคาบเรียน</h1></div><div class="card"><select id="edy">'+ORDER.map(function(d){return '<option value="'+d+'"'+(d===c.day?' selected':'')+'>วัน'+DAYS[d]+'</option>'}).join("")+'</select><div class="row" style="margin-top:8px"><input id="est" type="time" value="'+c.start+'"><input id="een" type="time" value="'+c.end+'"></div><input id="esb" maxlength="60" placeholder="ชื่อวิชา" value="'+v(c.subject)+'" style="margin-bottom:8px"><input id="ecd" maxlength="20" placeholder="รหัสวิชา (ไม่บังคับ)" value="'+v(c.code)+'" style="margin-bottom:8px"><input id="erm" maxlength="20" placeholder="ห้องเรียน (ไม่บังคับ)" value="'+v(c.room)+'" style="margin-bottom:8px"><div class="err">'+esc(ttErr)+'</div><div class="row" style="margin-top:8px"><button class="ghost" onclick="ttEdCancel()">ยกเลิก</button><button onclick="ttEdSave()">บันทึก</button></div></div>'}
function draftHtml(){var d=ttDraft,sh=ttSrc==="share",h=hd(sh?"ตารางที่เพื่อนแชร์มา":"ตรวจตารางที่ AI อ่านได้");
  h+='<div class="card"><b>'+(sh?'พบ ':'AI พบ ')+d.length+' คาบเรียน</b><div class="muted" style="margin-top:4px">'+(sh?'ตรวจดูตารางของเพื่อน แก้ไขหรือเลื่อนลบคาบที่ไม่ต้องการได้ก่อนบันทึก':'ตรวจชื่อวิชาและเวลาให้ถูกต้อง แก้ไขหรือเลื่อนลบคาบที่ผิดได้ก่อนบันทึก')+'</div></div>';
  ORDER.forEach(function(k){var l=d.filter(function(c){return c.day===k}).sort(sortC);if(!l.length)return;
    h+='<div class="card"><div class="dh">'+DAYS[k]+'</div>'+l.map(function(c){return rowHtml(c,"d")}).join("")+'</div>'});
  h+='<button class="ghost" style="width:100%;margin-top:6px" onclick="ttFixOpen(\'d\')">⏰ แก้ไขเวลาเรียน (ให้ AI ตรวจ)</button>';
  return h+'<div class="row" style="margin-top:14px"><button class="ghost" onclick="ttDraft=null;ttSrc=\'\';render()">ยกเลิก</button><button onclick="ttUse()"'+(d.length?'':' disabled')+'>ใช้ตารางนี้</button></div>'}
window.ttView=function(){
  if(ttFixBusy)return hd("แก้ไขเวลาเรียน")+'<div class="card ttmsg"><b>AI กำลังตรวจเวลาเรียนจากรูปตาราง...</b><div class="muted" style="margin-top:4px">รอสักครู่ ประมาณ 10-30 วินาที</div></div>';
  if(ttFix)return fixHtml();
  if(ttTm)return timeHtml();
  if(ttEd)return editHtml();
  if(ttDraft)return draftHtml();
  var h=hd("ตารางเรียน")+todayCard();
  h+='<div class="sec"><h2>เมนู</h2></div><label class="ttm'+(ttBusy?' busy':'')+'"><span class="num">1</span><div class="t"><b>'+(ttBusy?'AI กำลังอ่านตาราง...':'อัปโหลดตารางเรียน')+'</b><div class="muted">'+(ttBusy?'รอสักครู่ ประมาณ 10-30 วินาที':'ถ่ายรูปหรือเลือกรูปตารางเรียน แล้วให้ AI วิเคราะห์ว่าเรียนอะไรบ้าง')+'</div></div><span class="chev">›</span><input type="file" accept="image/*" hidden onchange="ttPick(this)"'+(ttBusy?' disabled':'')+'></label>';
  if(ttMsg)h+='<div class="card ttmsg">'+esc(ttMsg)+'</div>';
  h+=recvCard();
  return h+notiCard()+weekCard()+shareCard()+'<div class="sec"><h2>ตั้งค่าเพิ่มเติม</h2></div>'+manualCard()+keyCard()};

/* ---------- การทำงาน ---------- */
function nid(){return Date.now()*100+Math.floor(Math.random()*100)}
window.ttDel=function(id){S.tt.classes=S.tt.classes.filter(function(c){return c.id!==id});save();render()};
window.ttClear=function(){if(!confirm("ลบตารางเรียนทั้งหมดใช่ไหม"))return;S.tt.classes=[];S.ttl={};save();render()};
window.ttEdit=function(w,id){ttEd={w:w,id:id};ttErr="";render();window.scrollTo(0,0)};
window.ttEdCancel=function(){ttEd=null;ttErr="";render()};
window.ttEdSave=function(){var g=function(i){return document.getElementById(i).value.trim()},E=ttEd,l=E.w==="d"?ttDraft:S.tt.classes,c=l.filter(function(x){return x.id===E.id})[0];if(!c){ttEd=null;render();return}
  var a=g("est"),b=g("een"),n=g("esb");
  if(!n){ttErr="ใส่ชื่อวิชาก่อน";render();return}
  if(!a||!b||toMin(b)<=toMin(a)){ttErr="เวลาเลิกต้องหลังเวลาเริ่ม";render();return}
  c.day=+document.getElementById("edy").value;c.start=a;c.end=b;c.subject=n.slice(0,60);c.code=g("ecd").slice(0,20);c.room=g("erm").slice(0,20);
  ttEd=null;ttErr="";if(E.w!=="d"){S.ttl={};save()}render();toast("แก้ไขแล้ว")};

/* ---------- แก้ไขเวลาเรียน (แก้ทุกคาบที่เวลาเดียวกันพร้อมกัน) ---------- */
function tmList(w){return w==="d"?ttDraft:S.tt.classes}
function timeHtml(){var E=ttTm,l=tmList(E.w);
  var h='<div class="top"><button class="ib" aria-label="กลับ" onclick="ttTimeCancel()" style="font-size:30px">‹</button><h1>แก้ไขเวลาเรียน</h1></div>';
  h+='<div class="card"><div class="muted">วิชาที่อ่านได้ถูกต้องแล้ว แก้เฉพาะเวลาได้ที่นี่ คาบไหนที่เวลาเดียวกันจะถูกแก้พร้อมกันทั้งหมด</div></div>';
  E.slots.forEach(function(sl,i){
    var names=[];l.forEach(function(c){if(c.start===sl.os&&c.end===sl.oe){var t=c.subject+" ("+DAYS[c.day]+")";if(names.indexOf(t)<0)names.push(t)}});
    h+='<div class="card"><div class="fxb" style="margin-top:0"><b>'+sl.os+' – '+sl.oe+'</b><span class="muted">'+sl.n+' คาบ</span></div>'
      +'<div class="muted" style="margin:6px 0 10px">'+names.map(esc).join(" · ")+'</div>'
      +'<div class="row" style="margin:0"><input id="tms'+i+'" type="time" value="'+sl.ns+'"><input id="tme'+i+'" type="time" value="'+sl.ne+'"></div></div>'});
  return h+'<div class="err">'+esc(ttErr)+'</div><div class="row" style="margin-top:8px"><button class="ghost" onclick="ttTimeCancel()">ยกเลิก</button><button onclick="ttTimeSave()">บันทึกเวลา</button></div>'}
window.ttTimeOpen=function(w){var l=tmList(w)||[],m={},slots=[];
  l.slice().sort(sortC).forEach(function(c){var k=c.start+"|"+c.end;if(!m[k]){m[k]={os:c.start,oe:c.end,ns:c.start,ne:c.end,n:0};slots.push(m[k])}m[k].n++});
  slots.sort(function(a,b){return toMin(a.os)-toMin(b.os)||toMin(a.oe)-toMin(b.oe)});
  if(!slots.length){toast("ยังไม่มีคาบเรียน");return}
  ttTm={w:w,slots:slots};ttErr="";render();window.scrollTo(0,0)};
window.ttTimeCancel=function(){ttTm=null;ttErr="";render()};
window.ttTimeSave=function(){var E=ttTm,bad="";
  E.slots.forEach(function(sl,i){sl.ns=document.getElementById("tms"+i).value;sl.ne=document.getElementById("tme"+i).value;
    if(!bad&&(!sl.ns||!sl.ne||toMin(sl.ne)<=toMin(sl.ns)))bad="เวลาเลิกต้องหลังเวลาเริ่ม (ช่วง "+sl.os+" – "+sl.oe+")"});
  if(bad){ttErr=bad;render();return}
  var l=tmList(E.w),ch=0;
  l.forEach(function(c){E.slots.some(function(sl){if(c.start===sl.os&&c.end===sl.oe){if(sl.ns!==sl.os||sl.ne!==sl.oe){c.start=sl.ns;c.end=sl.ne;ch++}return true}return false})});
  ttTm=null;ttErr="";if(E.w!=="d"){S.ttl={};save()}render();toast(ch?"แก้ไขเวลาแล้ว "+ch+" คาบ":"ไม่มีการเปลี่ยนแปลง")};

/* ---------- ให้ AI ตรวจเวลาเรียนให้ถูกต้องที่สุด ---------- */
function fixPrompt(l){
  var rows=l.map(function(c,i){return i+": day="+c.day+" ("+DAYS[c.day]+"), code="+(c.code||"-")+", subject="+c.subject+", room="+(c.room||"-")+", current="+c.start+"-"+c.end}).join("\n");
  return "You are verifying the TIMES of classes in a Thai school or vocational college timetable image. The subjects, days and rooms below were already read and are correct; only the start and end times may be wrong. First read the time header row of the weekly grid very carefully and list every column with its exact start and end time (24-hour). Then, for each class, find its cell in the grid (the row of that day, matching the course code or room) and work out the exact start and end time from the columns the cell covers: a cell spanning several columns is ONE class from the first column's start to the last column's end. Do not guess; use only what is printed in the image. Classes:\n"+rows+
  "\nReply with ONLY one JSON object: {\"columns\":[{\"start\":\"HH:MM\",\"end\":\"HH:MM\"}],\"times\":[{\"i\":0,\"start\":\"HH:MM\",\"end\":\"HH:MM\"}]} with one entry in times for every class index above.";
}
function parseFix(j,l){var t=((((j.candidates||[])[0]||{}).content||{}).parts||[]).map(function(p){return p.text||""}).join("").replace(/```json|```/g,"").trim(),a;
  try{a=JSON.parse(t)}catch(e){var m=t.match(/\{[\s\S]*\}/);try{a=m?JSON.parse(m[0]):null}catch(e2){a=null}}
  var arr=a&&(Array.isArray(a)?a:a.times);if(!Array.isArray(arr))return null;
  var fix=function(x){var q=String(x||"").match(/(\d{1,2})[:.](\d{2})/);if(!q||+q[1]>23||+q[2]>59)return null;return p2(+q[1])+":"+q[2]};
  var out=[];arr.forEach(function(r){var i=Math.round(+r.i),c=l[i],ns=fix(r.start),ne=fix(r.end);
    if(!c||!ns||!ne||toMin(ne)<=toMin(ns))return;
    if(ns!==c.start||ne!==c.end)out.push({c:c,ns:ns,ne:ne})});
  return out}
function runFix(w,b64){var l=tmList(w).slice().sort(sortC);
  ttFixBusy=true;ttMsg="";render();window.scrollTo(0,0);
  callAI(b64,fixPrompt(l)).then(function(j){var ch=parseFix(j,l);ttFixBusy=false;
    if(ch===null){ttMsg="AI ตรวจเวลาไม่สำเร็จ ลองใหม่อีกครั้ง หรือถ่ายรูปให้ชัดขึ้น";render();return}
    if(!ch.length){toast("AI ตรวจแล้ว เวลาเรียนถูกต้องตรงกับรูปทุกคาบ");render();return}
    ttFix={w:w,items:ch};render();window.scrollTo(0,0)})
  .catch(function(e){ttFixBusy=false;ttMsg=(e&&e.message)||"AI ตรวจเวลาไม่สำเร็จ ลองใหม่อีกครั้ง";render()})}
window.ttFixOpen=function(w){var l=tmList(w);if(!l||!l.length){toast("ยังไม่มีคาบเรียน");return}
  if(!S.tt.key&&!TT_PROXY){ttMsg="ต้องใส่ API key ของ AI ก่อน เลื่อนลงไปที่หัวข้อตั้งค่า AI อ่านตาราง";if(w==="d"){toast(ttMsg)}else render();return}
  if(ttImg){runFix(w,ttImg);return}
  var inp=document.createElement("input");inp.type="file";inp.accept="image/*";
  inp.onchange=function(){var f=inp.files&&inp.files[0];if(!f)return;
    shrink(f).then(function(b){ttImg=b;runFix(w,b)}).catch(function(){toast("เปิดรูปไม่ได้ ลองรูปอื่น")})};
  inp.click()};
function fixHtml(){var E=ttFix;
  var h='<div class="top"><button class="ib" aria-label="กลับ" onclick="ttFixCancel()" style="font-size:30px">‹</button><h1>AI ตรวจเวลาเรียนแล้ว</h1></div>';
  h+='<div class="card"><b>พบ '+E.items.length+' คาบที่เวลาไม่ตรงกับรูป</b><div class="muted" style="margin-top:4px">ตรวจเวลาใหม่ที่ AI อ่านจากรูป แล้วกดใช้เวลาที่ถูกต้อง</div></div>';
  E.items.forEach(function(x){h+='<div class="card"><div class="trow"><div class="t"><b>'+esc(x.c.subject)+'</b><div class="muted">'+DAYS[x.c.day]+(x.c.code?' · '+esc(x.c.code):'')+'</div></div></div><div class="fxb" style="margin-top:8px"><span class="muted" style="text-decoration:line-through">'+x.c.start+' – '+x.c.end+'</span><b>'+x.ns+' – '+x.ne+'</b></div></div>'});
  return h+'<div class="row" style="margin-top:14px"><button class="ghost" onclick="ttFixCancel()">ยกเลิก</button><button onclick="ttFixApply()">ใช้เวลาที่ AI ตรวจ</button></div><button class="ghost" style="width:100%;margin-top:8px" onclick="ttFixManual()">แก้เวลาเอง</button>'}
window.ttFixCancel=function(){ttFix=null;render()};
window.ttFixManual=function(){var w=ttFix.w;ttFix=null;ttTimeOpen(w)};
window.ttFixApply=function(){var E=ttFix;E.items.forEach(function(x){x.c.start=x.ns;x.c.end=x.ne});
  ttFix=null;if(E.w!=="d"){S.ttl={};save()}render();toast("แก้ไขเวลาแล้ว "+E.items.length+" คาบ")};
window.ttDraftDel=function(id){ttDraft=ttDraft.filter(function(c){return c.id!==id});render()};
window.ttUse=function(){if(ttSrc==="share"&&S.tt.classes.length&&!confirm("คุณมีตารางเรียนอยู่แล้ว ต้องการแทนที่ด้วยตารางของเพื่อนไหม"))return;S.tt.classes=ttDraft.slice();ttDraft=null;ttSrc="";ttMsg="บันทึกตารางเรียนแล้ว";S.ttl={};save();render();
  if(!S.tt.on)toast("บันทึกแล้ว เลื่อนลงไปเปิดแจ้งเตือนก่อนเรียนได้")};
window.ttLead=function(v){v=Math.round(+v);if(!(v>=1&&v<=180)){toast("ใส่เวลา 1 ถึง 180 นาที");return}S.tt.lead=v;save();render()};
window.ttToggle=function(){var T=S.tt;
  if(T.on&&nfGranted()){T.on=false;save();render();return}
  if(!nfSupported()){toast("เครื่องนี้ยังไม่รองรับการแจ้งเตือน");return}
  Notification.requestPermission().then(function(p){
    if(p!=="granted"){T.on=false;save();render();toast("ยังไม่ได้อนุญาตการแจ้งเตือน");return}
    T.on=true;save();render();
    notify("เปิดแจ้งเตือนก่อนเรียนแล้ว","จะเตือนก่อนเริ่มเรียน "+T.lead+" นาที","tttest");
    if(typeof pushReady==="function"&&pushReady())pushRegister().then(ttPushSync).catch(function(){})})};
window.ttAdd=function(){var g=function(i){return document.getElementById(i).value.trim()},s=g("mst"),e=g("men"),n=g("msb");
  if(!n){ttErr="ใส่ชื่อวิชาก่อน";render();return}
  if(!s||!e||toMin(e)<=toMin(s)){ttErr="เวลาเลิกต้องหลังเวลาเริ่ม";render();return}
  S.tt.classes.push({id:nid(),day:+document.getElementById("mdy").value,start:s,end:e,subject:n.slice(0,40),room:g("mrm").slice(0,20)});ttErr="";save();render()};
window.ttSaveKey=function(){var k=document.getElementById("tk"),m=document.getElementById("tmd"),p=document.getElementById("tpr");if(k)S.tt.key=k.value.trim();if(m)S.tt.model=m.value.trim();if(p)S.tt.prompt=p.value.trim().slice(0,800);save();render();toast("บันทึกการตั้งค่า AI แล้ว")};
window.ttClearPrompt=function(){S.tt.prompt="";save();render();toast("ล้างคำสั่งแล้ว")};
window.ttRmKey=function(){S.tt.key="";save();render()};

/* ---------- AI อ่านรูปตาราง ---------- */
var PROMPT="You are reading a Thai vocational college or school timetable image. It usually has TWO parts: (A) a legend table near the top listing course codes (รหัสวิชา) with their course names (ชื่อรายวิชา), and (B) a weekly grid with days (วันจันทร์ ... วันอาทิตย์) as rows and time slots as columns. Cells in the grid contain a course code, a room and sometimes a teacher name; the subject name is usually only in the legend. Return ONE JSON object: {\"legend\":[{\"code\":\"20000-1402\",\"name\":\"course name in Thai exactly as written\"}],\"classes\":[{\"day\":0-6 (0=Sunday,1=Monday,2=Tuesday,3=Wednesday,4=Thursday,5=Friday,6=Saturday),\"start\":\"HH:MM\" 24-hour,\"end\":\"HH:MM\" 24-hour,\"code\":\"course code in the cell, or empty\",\"subject\":\"course name from the legend for that code (or the name written in the cell), never the code itself unless no name exists anywhere\",\"room\":\"room in the cell, or empty\"}]}. Read the times from the time header row and convert the columns a cell covers into real start and end times; a cell spanning several columns is ONE class from the first column's start to the last column's end. Skip empty cells, breaks, lunch and activity periods. Reply with only the JSON object.";
function fullPrompt(prm){var p=String(S.tt.prompt||"").trim().slice(0,800);return (prm||PROMPT)+(p?"\n\nAdditional instructions from the user (follow them where they apply to the image, but still reply with ONLY the JSON format described above):\n"+p:"")}
function shrink(file){return new Promise(function(ok,no){var fr=new FileReader();fr.onerror=no;fr.onload=function(){var im=new Image();im.onerror=no;im.onload=function(){
  var m=Math.min(1,1800/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*m);c.height=Math.round(im.height*m);
  var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.85).split(",")[1])};im.src=fr.result};fr.readAsDataURL(file)})}
function callProxy(b64,prm){
  return fbInit().then(function(){return firebase.auth().currentUser.getIdToken()}).then(function(tok){
    return fetch(TT_PROXY,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+tok},body:JSON.stringify({image:b64,prompt:fullPrompt(prm)})})
  }).then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok)throw new Error(j.error||"AI ผิดพลาด ("+r.status+")");return j})},
    function(e){if(e instanceof TypeError)throw new Error("เชื่อมต่อ AI ไม่ได้ ตรวจอินเทอร์เน็ต");throw e})}
function callAI(b64,prm){if(TT_PROXY)return callProxy(b64,prm);var T=S.tt,list=[T.model].concat(MODELS).filter(function(m,i,a){return m&&a.indexOf(m)===i}),last="";
  var body=JSON.stringify({contents:[{parts:[{text:fullPrompt(prm)},{inline_data:{mime_type:"image/jpeg",data:b64}}]}],generationConfig:{responseMimeType:"application/json"}});
  function tryM(i){if(i>=list.length)return Promise.reject(new Error(last||"AI ไม่ตอบกลับ ลองใหม่อีกครั้ง"));
    return fetch("https://generativelanguage.googleapis.com/v1beta/models/"+list[i]+":generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":T.key},body:body}).then(function(r){
      if(r.ok)return r.json();
      if(r.status===429){throw new Error("โควตาฟรีของ AI เต็มชั่วคราว ลองใหม่ภายหลัง")}
      return r.json().catch(function(){return{}}).then(function(j){var m=(j.error&&j.error.message)||"";
        if(r.status===400&&/api key/i.test(m))throw new Error("API key ไม่ถูกต้อง ตรวจคีย์ในหัวข้อตั้งค่า AI อ่านตาราง");
        if(r.status===403)throw new Error("คีย์นี้ใช้ไม่ได้หรือยังไม่เปิดสิทธิ์ ลองสร้างคีย์ใหม่");
        last="AI ตอบกลับผิดพลาด ("+r.status+")";return tryM(i+1)})
    }).then(function(j){if(!j||!j.candidates)return j;return j},function(e){if(e instanceof TypeError){throw new Error("เชื่อมต่อ AI ไม่ได้ ตรวจอินเทอร์เน็ต")}throw e})}
  return tryM(0)}
function parse(j){var t=((((j.candidates||[])[0]||{}).content||{}).parts||[]).map(function(p){return p.text||""}).join("").replace(/```json|```/g,"").trim(),a;
  try{a=JSON.parse(t)}catch(e){var m=t.match(/[\[{][\s\S]*[\]}]/);try{a=m?JSON.parse(m[0]):null}catch(e2){a=null}}
  var lg={},ck=function(x){return String(x||"").replace(/\s+/g,"").toUpperCase()};
  if(a&&!Array.isArray(a)){(a.legend||[]).forEach(function(r){if(r&&r.code&&r.name)lg[ck(r.code)]=String(r.name).trim()});a=a.classes||a.items||null}
  if(!Array.isArray(a))return[];
  var fix=function(s){var m=String(s||"").match(/(\d{1,2})[:.](\d{2})/);if(!m||+m[1]>23||+m[2]>59)return null;return p2(+m[1])+":"+m[2]};
  return a.map(function(c,i){var d=Math.round(+c.day),s=fix(c.start),e=fix(c.end),n=String(c.subject||"").trim(),cd=String(c.code||"").trim();var isCode=/^[0-9A-Za-z]{3,}[-–][0-9A-Za-z]{3,}$/.test(n);if((!n||isCode)&&lg[ck(cd||n)])n=lg[ck(cd||n)];if(!cd&&isCode)cd=String(c.subject||"").trim();if(!n)n=cd;
    if(!(d>=0&&d<=6)||!s||!e||!n||toMin(e)<=toMin(s))return null;
    return{id:nid()+i,day:d,start:s,end:e,subject:n.slice(0,60),code:cd===n?"":cd.slice(0,20),room:String(c.room||"").trim().slice(0,20)}}).filter(Boolean).sort(sortC)}
window.ttPick=function(inp){var f=inp.files&&inp.files[0];if(!f)return;
  if(!S.tt.key&&!TT_PROXY){ttMsg="ต้องใส่ API key ของ AI ก่อน เลื่อนลงไปที่หัวข้อตั้งค่า AI อ่านตาราง";inp.value="";render();return}
  ttBusy=true;ttMsg="";render();
  shrink(f).then(function(b){ttImg=b;return callAI(b)}).then(function(j){var l=parse(j);ttBusy=false;
    if(!l.length){ttMsg="AI อ่านตารางไม่ได้ ลองถ่ายรูปให้ชัดและตรงขึ้น หรือเพิ่มคาบเองก็ได้";render();return}
    ttDraft=l;render();window.scrollTo(0,0)}).catch(function(e){ttBusy=false;ttMsg=(e&&e.message)||"อ่านตารางไม่สำเร็จ ลองใหม่อีกครั้ง";render()})};


/* ---------- แชร์ตารางให้เพื่อน (ลิงก์ ไม่ต้องใช้เซิร์ฟเวอร์) ---------- */
var SHARE_URL="https://sornpanpan-svg.github.io/";
function b64e(t){return btoa(unescape(encodeURIComponent(t))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function b64d(t){t=t.replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";return decodeURIComponent(escape(atob(t)))}
function shareLink(){var a=S.tt.classes.map(function(c){return[c.day,c.start,c.end,c.subject,c.code||"",c.room||""]});return SHARE_URL+"#tt="+b64e(JSON.stringify(a))}
function decodeShare(raw){try{var s=String(raw||"").trim(),m=/tt=([A-Za-z0-9_-]+)/.exec(s),a=JSON.parse(b64d(m?m[1]:s));if(!Array.isArray(a))return null;
  var fix=function(x){var q=String(x||"").match(/^(\d{1,2}):(\d{2})$/);if(!q||+q[1]>23||+q[2]>59)return null;return p2(+q[1])+":"+q[2]};
  return a.slice(0,120).map(function(r,i){if(!Array.isArray(r))return null;var d=Math.round(+r[0]),st=fix(r[1]),en=fix(r[2]),n=String(r[3]||"").trim().slice(0,60);
    if(!(d>=0&&d<=6)||!st||!en||!n||toMin(en)<=toMin(st))return null;
    return{id:nid()+i,day:d,start:st,end:en,subject:n,code:String(r[4]||"").trim().slice(0,20),room:String(r[5]||"").trim().slice(0,20)}}).filter(Boolean).sort(sortC)}catch(e){return null}}
function cp(t){if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(function(){toast("คัดลอกลิงก์แล้ว")},function(){toast("คัดลอกไม่ได้")});else toast("คัดลอกไม่ได้")}
window.ttCopyLink=function(){if(!S.tt.classes.length)return;cp(shareLink())};
window.ttShare=function(){if(!S.tt.classes.length)return;var u=shareLink(),t="ตารางเรียนของฉัน ("+S.tt.classes.length+" คาบ) เปิดลิงก์นี้เพื่อรับตารางไปใช้ได้เลย";
  if(navigator.share)navigator.share({title:"ตารางเรียน",text:t,url:u}).catch(function(){});else cp(t+"\n"+u)};
window.ttRecv=function(){var el=document.getElementById("tgi"),l=decodeShare(el&&el.value);
  if(!l||!l.length){ttMsg="ลิงก์ตารางไม่ถูกต้อง ลองให้เพื่อนส่งลิงก์ใหม่";render();return}
  ttMsg="";ttDraft=l;ttSrc="share";render();window.scrollTo(0,0)};
function ttFromHash(){var m=/^#tt=/.test(location.hash);if(!m)return;var l=decodeShare(location.hash.slice(1));
  try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
  if(!l||!l.length){toast("ลิงก์ตารางไม่ถูกต้อง");return}
  ttDraft=l;ttSrc="share";ttEd=null;if(view!=="tt")go("tt");else render()}
window.addEventListener("hashchange",ttFromHash);
setTimeout(ttFromHash,500);

/* ---------- ปัดลบคาบเรียน (เลื่อนซ้ายหรือขวา) ---------- */
var SW=88,swS=null;
function swClose(ex){document.querySelectorAll(".swi.open").forEach(function(e){if(e!==ex){e.classList.remove("open");e.style.transform="";e.dataset.o=0}})}
document.addEventListener("pointerdown",function(e){var r=e.target.closest&&e.target.closest(".swi");
  if(!r){swClose();return}if(e.target.closest("button"))return;swClose(r);
  swS={el:r,x:e.clientX,y:e.clientY,base:r.classList.contains("open")?(+r.dataset.o||0):0,lock:0,t:0,id:e.pointerId}});
document.addEventListener("pointermove",function(e){if(!swS||e.pointerId!==swS.id)return;var dx=e.clientX-swS.x,dy=e.clientY-swS.y;
  if(!swS.lock){if(Math.abs(dx)<8&&Math.abs(dy)<8)return;if(Math.abs(dy)>Math.abs(dx)){swS=null;return}swS.lock=1;swS.el.classList.add("drag");try{swS.el.setPointerCapture(e.pointerId)}catch(x){}}
  swS.t=Math.max(-SW,Math.min(SW,swS.base+dx));swS.el.style.transform="translateX("+swS.t+"px)"});
function swEnd(){if(!swS)return;var el=swS.el;el.classList.remove("drag");
  if(swS.lock){var t=swS.t;if(Math.abs(t)>SW/2){var o=t>0?SW:-SW;el.style.transform="translateX("+o+"px)";el.classList.add("open");el.dataset.o=o}else{el.style.transform="";el.classList.remove("open");el.dataset.o=0}}
  else if(el.classList.contains("open")){el.classList.remove("open");el.style.transform="";el.dataset.o=0}
  swS=null}
document.addEventListener("pointerup",swEnd);document.addEventListener("pointercancel",swEnd);

/* ---------- แจ้งเตือนใกล้เรียน (ตอนเปิดแอปอยู่) ---------- */
function ttCheck(){var T=S.tt;if(!T.on||!nfGranted()||!T.classes.length)return;
  var today=ymd(new Date()),n=nowMin(),fired=false;
  Object.keys(S.ttl).forEach(function(k){if(k.split("|")[1]!==today){delete S.ttl[k];fired=true}});
  todayList().forEach(function(c){var st=toMin(c.start),key=c.id+"|"+today;
    if(n<st-T.lead||n>=st||S.ttl[key])return;
    S.ttl[key]=1;fired=true;var left=st-n;
    notify("ใกล้ถึงเวลาเรียนแล้ว",c.subject+" เริ่ม "+c.start+(c.room?" · ห้อง "+c.room:"")+" (อีก "+left+" นาที)","tt"+c.id)});
  if(fired)try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
setInterval(ttCheck,20000);
document.addEventListener("visibilitychange",function(){if(!document.hidden)ttCheck()});
setInterval(function(){var a=document.activeElement,t=a&&a.tagName;if(document.hidden||t==="INPUT"||t==="SELECT"||ttDraft||ttBusy||ttEd||ttTm||ttFix||ttFixBusy||document.querySelector(".swi.open"))return;if(view==="home"||view==="tt")render()},60000);

/* ---------- แจ้งเตือนตอนปิดแอป: ส่งตารางขึ้น Firestore ให้เซิร์ฟเวอร์ ---------- */
var _tpt;
window.ttPushSync=function(){if(typeof pushReady!=="function"||!pushReady()||!S.pt)return;var T=S.tt;
  return fbInit().then(function(db){var u=firebase.auth().currentUser.uid;
    return db.collection("push").doc(u).set({token:S.pt,tokens:firebase.firestore.FieldValue.arrayUnion(S.pt),tz:-new Date().getTimezoneOffset(),
      tt:{on:!!(T.on&&nfGranted()),lead:+T.lead,classes:T.classes.map(function(c){return{id:String(c.id),d:c.day,s:c.start,n:c.subject,r:c.room||""}})},ts:Date.now()},{merge:true})}).catch(function(){})};
var _s4=window.save;window.save=function(){_s4();clearTimeout(_tpt);_tpt=setTimeout(window.ttPushSync,5000)};
setTimeout(function(){ttCheck();window.ttPushSync()},3000);

/* ---------- สไตล์ ---------- */
var css=`
.hero.tt{min-height:0;padding:24px 22px 20px}
.hero.tt .tk{font-size:17px;font-weight:600;opacity:.9;letter-spacing:.2px}
.hero.tt .tv{font-size:38px;font-weight:700;line-height:1.15;margin-top:10px}
.hero.tt .tv small{font-size:17px;font-weight:600;opacity:.85}
.hero.tt .tn{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:18px;padding:12px 16px;border-radius:18px;background:rgba(255,255,255,.18);font-size:16px}
.hero.tt .tn span{min-width:0;overflow-wrap:anywhere}.hero.tt .tn b{flex:none;font-size:18px}
.mini{display:flex;flex-direction:column;justify-content:space-between;padding:20px 18px;min-height:140px}
.mini .hh{display:block;font-size:17px;font-weight:600;line-height:1.35}
.mini .n{margin:0;font-size:48px;line-height:1;display:flex;align-items:baseline;gap:6px}
.mini .n small{font-size:16px;font-weight:600;opacity:.7}
.trow{display:flex;align-items:center;gap:12px;padding:8px 0}.trow+.trow{border-top:1px solid var(--line)}
.trow.past{opacity:.5}
.trow .tm{width:56px;flex:none;text-align:center;line-height:1.25}.trow .tm b{display:block;font-size:17px}.trow .tm span{font-size:14px;color:var(--muted)}
.bd{flex:none;font-size:13px;font-weight:600;padding:4px 10px;border-radius:12px;background:var(--chip);color:var(--text)}
.bd.on{background:var(--pur);color:#fff}.bd.dn{background:transparent;color:var(--muted)}
.dh{font-weight:700;margin-bottom:2px}.dh.now{color:var(--pur)}
.ttm{display:flex;align-items:center;gap:14px;background:var(--card);border-radius:20px;padding:16px;margin-bottom:12px;cursor:pointer}
.ttm.busy{opacity:.6;pointer-events:none}
.ttm .num{width:40px;height:40px;border-radius:50%;background:var(--pur);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:18px;flex:none}
.ttm .t{flex:1;min-width:0}.ttm .chev{font-size:28px;color:var(--muted);flex:none}
.ttmsg{color:var(--text);font-size:16px}
.swr{position:relative;overflow:hidden}.swr+.swr{border-top:1px solid var(--line)}
.swi{position:relative;z-index:1;background:var(--card);touch-action:pan-y;user-select:none;-webkit-user-select:none;transition:transform .2s ease;will-change:transform}
.swi.drag{transition:none}
.swd{position:absolute;top:0;bottom:0;width:88px;min-height:0;padding:0;border:0;border-radius:0;background:#d64545;color:#fff;font-weight:700;font-size:16px}
.swd.l{left:0}.swd.r{right:0}
.ed{flex:none;min-height:36px;padding:0 14px;font-size:14px;border-radius:12px}
details.card summary{cursor:pointer;list-style:none}details.card summary::-webkit-details-marker{display:none}
`;
var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
render();
})();
