/* 몽글테스트 광고 자리 관리 (애드센스 승인 뒤 _tools/adsense_on.py 가 각 페이지에 연결해요. 그 전에는 어느 페이지도 이 파일을 불러오지 않아요.)
 * 규칙: 답·공유·저장·다음 테스트 버튼 바로 옆에는 광고를 두지 않아요. 광고 위 문구는 "광고"만. 자동 새로고침·팝업 없음.
 * - 바로 앞이 글(문단·제목)인 광고 칸만 채워요.
 * - 버튼 가까이 있는 칸은 아래 설명 글(.info)의 첫 문단 뒤로 옮기고, 옮길 곳이 없으면 숨겨요.
 * - slot 이 비어 있으면 칸을 채우지 않고 모두 숨겨요 (자동 광고만 쓰는 경우). */
(function(){
 var AD={client:'ca-pub-7275002129604689',slot:''};
 if(!AD.slot||!/^\d{6,}$/.test(AD.slot))AD.slot='';
 var css=document.createElement('style');
 css.textContent='.ad.on{visibility:visible;display:block;height:auto;min-height:0;margin:28px 0;border:0;overflow:visible;background:transparent}'+
  '.ad.on::before{content:"광고";display:block;font-size:12px;line-height:1;color:var(--mute,#888);margin:0 0 6px}.ad.off{display:none}';
 document.head.appendChild(css);
 var TEXT=/^(P|H2|H3|H4|UL|OL|BLOCKQUOTE)$/;
 function safe(el){
  var p=el.previousElementSibling,n=el.nextElementSibling;
  if(!p||!TEXT.test(p.tagName)||p.querySelector('button,input,select'))return false;
  if(n&&(n.tagName==='BUTTON'||/(^| )(more|acts|dlist|pw|b-act|b-tiles|b-tool)( |$)/.test(n.className)))return false;
  return true;
 }
 function run(){
  var ads=[].slice.call(document.querySelectorAll('.ad')),spot=null,info=document.querySelector('.info');
  if(info){var fp=info.querySelector(':scope > p');if(fp&&fp.nextElementSibling&&!/(^| )ad( |$)/.test(fp.nextElementSibling.className))spot=fp}
  for(var i=0;i<ads.length;i++){
   var el=ads[i];
   if(!safe(el)){
    if(spot&&!document.querySelector('.info > p + .ad')){spot.parentNode.insertBefore(el,spot.nextSibling);spot=null}
    else{el.className='ad off';continue}
   }
   if(!AD.slot){el.className='ad off';continue}
   el.className='ad on';el.innerHTML='<ins class="adsbygoogle" style="display:block" data-ad-client="'+AD.client+'" data-ad-slot="'+AD.slot+'" data-ad-format="auto" data-full-width-responsive="true"></ins>';
   try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
