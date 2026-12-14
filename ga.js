// 방문 통계(구글 애널리틱스 4). 측정 ID(G-로 시작)를 넣으면 모든 페이지에서 켜져요.
(function(){
 var ID=''; // 예: 'G-XXXXXXXXXX'
 if(!ID||location.hostname==='localhost')return;
 var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.appendChild(s);
 window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',ID);
})();

if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(function(){});

// 방문자 수: 페이지를 열 때마다 조회수를, 브라우저마다 하루 한 번 방문자 수를 세요.
// 홈 화면(#vc)에는 누적 이용이 1,000회를 넘으면 보여 줘요(그 전에는 숨김).
(function(){
 var API=window.MONGLE_API||'https://script.google.com/macros/s/AKfycbzLpUiHLj26WAJVdJjNp8o2lYGkT8WpzGhixB-5q-UlHgqYLfQ5bNrNV97L2DxeUjz_Ng/exec',SHOW=1000;
 function go(){
  var d=new Date(Date.now()+324e5).toISOString().slice(0,10),k=null;try{k=localStorage.getItem('vd')}catch(e){}
  var add=k!==d,box=document.getElementById('vc');
  fetch(API+'?visit='+(add?1:2)).then(function(r){return r.json()}).then(function(j){
   if(!j||typeof j.total!=='number')return;
   if(add)try{localStorage.setItem('vd',d)}catch(e){}
   if(box&&j.views>=SHOW){var f=function(n){return n.toLocaleString('ko-KR')};box.querySelector('[data-t]').textContent=f(j.today);box.querySelector('[data-a]').textContent=f(j.views);box.hidden=false}
  }).catch(function(){});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
