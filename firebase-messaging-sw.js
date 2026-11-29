/* firebase-messaging-sw.js : รับ push ตอนปิดแอป (เวอร์ชันเรียบง่าย ไม่พึ่ง Firebase SDK ฝั่ง service worker)
   ต้องอยู่ที่รากของเว็บ ชื่อไฟล์ต้องตรงตามนี้ */
self.addEventListener("install",function(){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim())});

self.addEventListener("push",function(e){
  var p={};
  try{p=e.data?e.data.json():{}}catch(x){try{p={data:{body:e.data.text()}}}catch(y){}}
  var d=p.data||p.notification||p||{};
  e.waitUntil(self.registration.showNotification(d.title||"สมุดการบ้าน",{
    body:d.body||"",
    icon:"icon-192.png",
    badge:"icon-192.png",
    tag:d.tag||"hw",
    renotify:true,
    vibrate:[200,100,200],
    data:{url:"./"}
  }));
});

self.addEventListener("notificationclick",function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){if("focus" in list[i])return list[i].focus()}
    return self.clients.openWindow((e.notification.data&&e.notification.data.url)||"./");
  }));
});
