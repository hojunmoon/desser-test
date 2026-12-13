// 방문 통계(구글 애널리틱스 4). 측정 ID(G-로 시작)를 넣으면 모든 페이지에서 켜져요.
(function(){
 var ID=''; // 예: 'G-XXXXXXXXXX'
 if(!ID||location.hostname==='localhost')return;
 var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.appendChild(s);
 window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',ID);
})();

if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('/sw.js').catch(function(){});
