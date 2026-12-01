/* firebase-messaging-sw.js : รับ push ตอนปิดแอป (ไม่พึ่ง Firebase SDK ฝั่ง service worker)
   ต้องอยู่ที่รากของเว็บ ชื่อไฟล์ต้องตรงตามนี้ */
self.addEventListener("install",function(){self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(self.clients.claim())});

var APPLE=/iPhone|iPad|iPod/.test(self.navigator.userAgent||"");

self.addEventListener("push",function(e){
  var p={};
  try{p=e.data?e.data.json():{}}catch(x){try{p={data:{body:e.data.text()}}}catch(y){}}
  var d=p.data||p.notification||p||{};
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(list){
    /* แอปเปิดอยู่หน้าจอ: แอปแจ้งเองอยู่แล้ว ไม่ต้องเด้งซ้ำ (iPhone ต้องแสดงทุกครั้ง ไม่งั้นระบบยกเลิกสิทธิ์) */
    var seen=list.some(function(c){return c.visibilityState==="visible"&&c.focused});
    if(seen&&!APPLE)return;
    return self.registration.showNotification(d.title||"สมุดการบ้าน",{
      body:d.body||"",
      icon:"icon-192.png",
      badge:"icon-192.png",
      tag:d.tag||"hw",
      renotify:true,
      vibrate:[200,100,200],
      data:{url:"./",chat:d.chat||""}
    });
  }));
});

self.addEventListener("notificationclick",function(e){
  e.notification.close();
  var chat=(e.notification.data&&e.notification.data.chat)||"";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(list){
    if(list.length){
      var c=list[0];for(var i=0;i<list.length;i++)if(list[i].visibilityState==="visible")c=list[i];
      if(chat){
        try{var b=new BroadcastChannel("hw-open");b.postMessage({chat:chat});b.close()}catch(x){}
        try{c.postMessage({type:"open-chat",chat:chat})}catch(x){}
      }
      return "focus" in c?c.focus():undefined;
    }
    return self.clients.openWindow("./"+(chat?"?chat="+encodeURIComponent(chat):""));
  }));
});
