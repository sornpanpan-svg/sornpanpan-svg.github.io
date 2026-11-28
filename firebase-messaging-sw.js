/* firebase-messaging-sw.js : ต้องอยู่ที่รากของเว็บ ชื่อไฟล์ต้องตรงตามนี้ */
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

/* ใส่ค่าเดียวกับที่ใช้ใน extras.js (ค่าเหล่านี้เป็นค่าสาธารณะ ไม่ใช่ความลับ) */
firebase.initializeApp({
  apiKey:"AIzaSyAMG_-H_KFuVKSp6yZXsWVxX87XiA-vOv4",
  authDomain:"sornpan.firebaseapp.com",
  projectId:"sornpan",
  appId:"1:933304929485:web:342f19a140144bbbff6d84",
  messagingSenderId:"933304929485"
});

var messaging=firebase.messaging();

messaging.onBackgroundMessage(function(p){
  var d=p.data||{};
  return self.registration.showNotification(d.title||"สมุดการบ้าน",{
    body:d.body||"",
    icon:"icon-192.png",
    badge:"icon-192.png",
    tag:d.tag||"hw",
    renotify:true,
    vibrate:[200,100,200],
    data:{url:"./"}
  });
});

self.addEventListener("notificationclick",function(e){
  e.notification.close();
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){if("focus" in list[i])return list[i].focus()}
    return clients.openWindow((e.notification.data&&e.notification.data.url)||"./");
  }));
});
