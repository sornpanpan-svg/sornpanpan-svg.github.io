/* extras3.js : ปุ่ม Back ของมือถือ = ย้อนกลับในแอป (ไม่ออกจากแอป)
   วางข้าง index.html แล้วเพิ่มบรรทัดนี้ต่อจาก extras2.js:  <script src="extras3.js"></script> */
(function(){
  var armed=false,armT=null;
  function buf(){try{history.pushState({app:1},"")}catch(e){}}
  try{history.replaceState({app:0},"");buf()}catch(e){}
  window.addEventListener("popstate",function(){
    var lock=document.getElementById("lock");
    var canBack=(typeof hist!=="undefined"&&hist.length>0)||(typeof view!=="undefined"&&view!=="home");
    if(lock&&!lock.hidden){buf();return}
    if(canBack){
      armed=false;
      back();            /* ย้อนหน้าในแอป */
      buf();             /* คงสถานะกันไว้ ไม่ให้ออกจากแอป */
      return}
    /* อยู่หน้าแรกแล้ว: กดครั้งแรกเตือน กดซ้ำภายใน 2 วิถึงจะออก */
    if(armed){clearTimeout(armT);history.back();return}
    armed=true;buf();
    if(typeof toast==="function")toast("กดย้อนกลับอีกครั้งเพื่อออกจากแอป");
    clearTimeout(armT);armT=setTimeout(function(){armed=false},2000)});
})();
