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

// 위쪽 메뉴 오른쪽 링크: 글을 읽다가 테스트나 게임으로 온 사람에게는 "읽던 글로", 그 밖에는 "심심할 때"(모음 페이지)를 보여 줘요.
(function(){
 function go(){
  var n=document.querySelector('nav.top');if(!n||n.querySelectorAll('a').length!==1)return;
  var f=null;try{f=JSON.parse(sessionStorage.getItem('mg_from')||'null')}catch(e){}
  var ok=f&&/^\/[a-z0-9\/.-]+$/i.test(f.u||'')&&f.u!==location.pathname,a=document.createElement('a'),s=document.createElement('style');
  s.textContent='.top a.mg-nav{margin-left:auto;font-size:14px;font-weight:700;min-height:44px}.top a.mg-nav::before{display:none}';document.head.appendChild(s);
  a.className='tl mg-nav';a.href=ok?f.u:'/play.html';a.textContent=ok?'읽던 글로 ›':'심심할 때 ›';if(ok&&f.t)a.setAttribute('aria-label','읽던 글로 돌아가기: '+f.t);n.appendChild(a);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
