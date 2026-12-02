/* extras7.js : แยกหน้าตั้งค่าเป็นหมวดหมู่
   หน้า "ตั้งค่า" เดิมต่อหัวข้อยาวหน้าเดียว (index.html + extras / extras2 / extras5 ช่วยกันเติมหัวข้อ)
   ไฟล์นี้โหลดท้ายสุด เอา HTML ที่ได้มาแบ่งตามหัวข้อ แล้วแสดงเป็นเมนูหมวดหมู่ กดเข้าไปดูทีละหมวด
   อยากย้ายหัวข้อไปหมวดอื่น หรือเพิ่มหมวดใหม่ แก้ที่ SET_CATS ด้านล่างอย่างเดียว */

var setCat=null,setPend=null;

/* secs = ชื่อหัวข้อ (ตัวหนังสือใน <h2>) ที่อยู่ในหมวดนั้น เรียงตามลำดับที่จะแสดง
   หัวข้อที่ไม่ได้อยู่ในรายการไหนเลย (เช่นเพิ่มใหม่ภายหลัง) จะตกไปอยู่หมวดสุดท้ายให้เอง */
var SET_CATS=[
  {id:"profile",ic:"👤",name:"โปรไฟล์",desc:"ชื่อที่แสดง และรูปประจำตัว",secs:["โปรไฟล์"]},
  {id:"look",ic:"🎨",name:"หน้าตาแอป",desc:"ธีม สีหลัก พื้นหลัง อนิเมชั่น",secs:["ธีม","สีของ UI","พื้นหลัง","อนิเมชั่นเปลี่ยนหน้า"]},
  {id:"notify",ic:"🔔",name:"การแจ้งเตือน",desc:"เวลาเตือน เสียง และตรวจระบบ",secs:["การแจ้งเตือน","ตรวจระบบแจ้งเตือน"]},
  {id:"acct",ic:"🔒",name:"บัญชีและความปลอดภัย",desc:"รหัสผ่านล็อกแอป และบัญชีสำรองข้อมูล",secs:["รหัสผ่าน","บัญชี"]},
  {id:"about",ic:"ℹ️",name:"เกี่ยวกับแอป",desc:"เวอร์ชัน อัปเดต และผู้สร้าง",secs:["อัปเดตแอป","ผู้สร้าง"]}
];

function setCatOf(title){
  for(var i=0;i<SET_CATS.length;i++)if(SET_CATS[i].secs.indexOf(title)>=0)return SET_CATS[i].id;
  return SET_CATS[SET_CATS.length-1].id}

/* แยก HTML ของหน้าตั้งค่าเป็น ส่วนหัว / หัวข้อต่าง ๆ / ข้อความท้ายหน้า */
function setSplit(html){
  var i=html.indexOf('<div class="sec">');
  if(i<0)return null;
  var head=html.slice(0,i),rest=html.slice(i),foot="";
  var m=rest.match(/<p class="muted">[^<]*<\/p>\s*$/);
  if(m){foot=m[0];rest=rest.slice(0,m.index)}
  var secs=[];
  rest.split(/(?=<div class="sec"><h2>)/).forEach(function(p){
    var t=p.match(/<h2>([^<]*)<\/h2>/);
    if(t)secs.push({t:t[1].trim(),h:p,c:setCatOf(t[1].trim())})});
  return secs.length?{head:head,secs:secs,foot:foot}:null}

function setMenuHtml(p){
  var h=p.head+'<div style="margin-top:4px">';
  SET_CATS.forEach(function(c){
    if(!c.n)return;
    h+='<button class="who" onclick="setOpen(\''+c.id+'\')"><span class="medal" style="font-size:26px">'+c.ic+'</span><div class="t">'+c.name+'<div class="muted">'+c.desc+'</div></div><span class="muted" style="font-size:24px">›</span></button>'});
  return h+'</div>'+p.foot}

function setCatHtml(p,c){
  var h=p.head.replace(/<h1>[^<]*<\/h1>/,'<h1>'+c.name+'</h1>');
  var mine=p.secs.filter(function(s){return s.c===c.id});
  /* เรียงตามลำดับใน SET_CATS ก่อน ที่เหลือต่อท้าย */
  mine.sort(function(a,b){var x=c.secs.indexOf(a.t),y=c.secs.indexOf(b.t);return (x<0?99:x)-(y<0?99:y)});
  mine.forEach(function(s){
    var sec=s.h;
    /* หัวข้อแรกที่ชื่อซ้ำกับชื่อหมวด ไม่ต้องโชว์ซ้ำ */
    if(s===mine[0]&&s.t===c.name)sec=sec.replace(/^<div class="sec"><h2>[^<]*<\/h2><\/div>/,'');
    h+=sec});
  return h}

var _s7=window.settings;
window.settings=function(){
  var html=_s7.apply(this,arguments),p=setSplit(html);
  if(!p)return html;                       /* โครงสร้างเปลี่ยนจนแยกไม่ได้ ก็แสดงหน้าเดิมไปก่อน */
  SET_CATS.forEach(function(c){c.n=0});
  p.secs.forEach(function(s){SET_CATS.forEach(function(c){if(c.id===s.c)c.n++})});
  var cur=null;
  SET_CATS.forEach(function(c){if(c.id===setCat&&c.n)cur=c});
  if(!cur)setCat=null;
  return cur?setCatHtml(p,cur):setMenuHtml(p)};

window.setOpen=function(id){setCat=id;render();window.scrollTo(0,0)};

/* เข้าหน้าตั้งค่าจากที่ไหนก็ตามให้เริ่มที่เมนูหมวดหมู่ (ยกเว้นปุ่ม "แก้ไขโปรไฟล์" ที่ตั้งใจเปิดหมวดโปรไฟล์) */
var _go7=window.go;
window.go=function(v,id){if(v==="set"){setCat=setPend;setPend=null}return _go7.apply(this,arguments)};

/* ปุ่มกลับ: ถ้าอยู่ในหมวดให้กลับมาที่เมนูตั้งค่าก่อน */
var _b7=window.back;
window.back=function(){
  if(view==="set"&&setCat){setCat=null;render();window.scrollTo(0,0);return}
  return _b7.apply(this,arguments)};

/* หน้าโปรไฟล์ > แก้ไขโปรไฟล์ ให้ข้ามไปหมวดโปรไฟล์เลย (ปุ่มนี้เรียก nv('set') จาก extras.js) */
var _pf7=window.prof;
window.prof=function(){
  var h=_pf7.apply(this,arguments);
  return h.replace(/onclick="(nv|go)\('set'\)">แก้ไขโปรไฟล์/,function(m,f){return 'onclick="setPend=\'profile\';'+f+'(\'set\')">แก้ไขโปรไฟล์'})};
