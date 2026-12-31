/* 몽글테스트 — 블로그 홈·글·심심할 때 모음에서 쓰는 스크립트. 이 파일이 없어도 글과 링크는 그대로 보여요. */
(function(){
var d=document;
function $(s,r){return(r||d).querySelector(s)}
function $$(s,r){return[].slice.call((r||d).querySelectorAll(s))}
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var KST=new Date(Date.now()+324e5).toISOString().slice(0,10);
function left(x){return Math.round((Date.parse(x)-Date.parse(KST))/864e5)}
var prof={};try{prof=JSON.parse(localStorage.getItem('mongle_profile')||'{}')||{}}catch(e){}
var done=prof.r||{};
// 결과가 저장되는 이름이 파일 이름과 다른 것
var KEY={'mbti-quick.html':'mbti','mbti.html':'mbti','enneagram.html':'ennea','saju.html':'saju','newyear.html':'ny27'};
function mine(f){var r=done[f]||done[KEY[f]];return r&&r.v?String(r.v):''}

// 읽던 글 기억하기: 테스트나 게임으로 넘어가면 그 페이지 위쪽에 "읽던 글로" 링크가 보여요(ga.js).
var short=d.body.getAttribute('data-short');
if(short)try{sessionStorage.setItem('mg_from',JSON.stringify({u:location.pathname,t:short}))}catch(e){}

// 다가오는 날: 지난 날은 빼고 며칠 남았는지 보여 줘요(한국 시간).
$$('.b-up').forEach(function(ul){var n=0;$$('li',ul).forEach(function(li){var k=left(li.getAttribute('data-d'));if(k<0||n>=5){li.parentNode.removeChild(li);return}n++;$('b',li).textContent=k===0?'오늘':'D-'+k;if(k<=7)li.className='soon'})});

// 홈: 주제 고르기
var chips=$('.b-chips[hidden]');
if(chips){chips.hidden=false;chips.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var c=b.getAttribute('data-cat'),n=0;
 $$('button',chips).forEach(function(x){x.setAttribute('aria-pressed',x===b)});
 $$('.b-list li').forEach(function(li){var on=!c||li.getAttribute('data-cat')===c;li.hidden=!on;if(on)n++});
 var none=$('.b-none');if(none)none.hidden=n>0})}

// 글 속 1분 테스트: 다른 테스트로 바꾸기. 이미 해 본 테스트면 안 해 본 것으로 바꿔 놓아요.
var ALL=null;
function tests(){return ALL||(ALL=fetch('/play.json').then(function(r){if(!r.ok)throw 0;return r.json()}))}
function put(w,t){w.setAttribute('data-f',t.f);w.style.setProperty('--c',t.c);$('.t',w).textContent=t.n;$('.q',w).textContent=t.q;$('ul',w).innerHTML=t.o.map(function(o,i){return'<li><a href="/'+t.f+'?a='+i+'" rel="nofollow">'+esc(o)+'</a></li>'}).join('')}
function swap(w){return tests().then(function(L){var now=w.getAttribute('data-f'),l=L.filter(function(t){return t.f!==now}),nw=l.filter(function(t){return!done[t.f]});l=nw.length?nw:l;if(l.length)put(w,l[Math.floor(Math.random()*l.length)])})}
$$('.pw').forEach(function(w){var b=$('[data-shuffle]',w);if(!window.fetch)return;b.hidden=false;b.onclick=function(){swap(w).catch(function(){b.hidden=true})};if(done[w.getAttribute('data-f')])swap(w).catch(function(){})});

// 놀거리 칸: 해 본 것은 내 결과를 보여 줘요(이 기기에만 저장된 기록).
$$('.b-tiles li[data-f]').forEach(function(li){var v=mine(li.getAttribute('data-f'));if(v){var s=$('small',li);s.textContent='내 결과: '+v;s.className='did'}});

// 심심할 때: 시간으로 고르기, 아무거나 고르기
var times=$$('[data-time]'),pick=0;
function inTime(m){return!pick||(pick===1?m<=1:pick===5?m>1&&m<10:m>=10)}
times.forEach(function(b){b.onclick=function(){var v=+b.getAttribute('data-time');pick=pick===v?0:v;
 times.forEach(function(x){x.setAttribute('aria-pressed',+x.getAttribute('data-time')===pick)});
 $$('.b-grp').forEach(function(g){var n=0;$$('li[data-min]',g).forEach(function(li){var on=inTime(+li.getAttribute('data-min'));li.hidden=!on;if(on)n++});g.hidden=!n});
 if(pick){var f=$('.b-grp:not([hidden])');if(f&&f.scrollIntoView)f.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}}});
var any=$('[data-any]');
if(any)any.onclick=function(){var l=$$('.b-grp li[data-min]').filter(function(li){return!li.hidden}),nw=l.filter(function(li){return!mine(li.getAttribute('data-f'))});l=nw.length?nw:l;if(l.length)location.href=$('a',l[Math.floor(Math.random()*l.length)]).href};

// 글 보내기
$$('[data-share]').forEach(function(b){b.onclick=function(){var t=$('#toast'),u='https://mongletest.com'+location.pathname;t.textContent='';
 shareText(b.getAttribute('data-share')+'\n'+u).then(function(){setTimeout(function(){if(!t.textContent)t.textContent='링크를 복사했어요. 카톡이나 메시지에 붙여 넣어 주세요.'},10)},function(){t.textContent='복사가 막혀 있어요. 주소창의 링크를 직접 복사해 주세요.'})}});

// 내 몽글 카드
addEventListener('DOMContentLoaded',function(){var m=$('#mcav');if(!m||typeof AV==='undefined')return;m.innerHTML=AV.svg(prof.a||'1072',48);if(prof.n){$('#mct').textContent=prof.n+'의 몽글 카드'}var n=Object.keys(done).length;if(n)$('#mcp').textContent='결과 '+n+'개를 모았어요'});

// 앱처럼 설치하기
(function(){var bs=$$('[data-app]');if(!bs.length)return;
 var ua=navigator.userAgent,dp=null,box=null,ios=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&'ontouchend'in d),and=/Android/i.test(ua);
 if(matchMedia('(display-mode: standalone)').matches||navigator.standalone){bs.forEach(function(b){b.parentNode.hidden=true;b.parentNode.style.display='none'});return}
 var H={and:['갤럭시·안드로이드',['크롬에서 mongletest.com을 열어요','오른쪽 위 ⋮ 메뉴를 눌러요','‘앱 설치’ 또는 ‘홈 화면에 추가’를 눌러요']],ios:['아이폰',['사파리로 mongletest.com을 열어요. 카톡 안에서 열었다면 오른쪽 아래 메뉴에서 사파리로 열어요','공유 버튼(□↑)을 눌러요','‘홈 화면에 추가’를 누르고 오른쪽 위 ‘추가’를 눌러요']],pc:['PC',['크롬이나 엣지로 mongletest.com을 열어요','주소창 오른쪽 끝의 설치 아이콘을 눌러요','안 보이면 ⋮ 메뉴에서 ‘페이지를 앱으로 설치’를 눌러요']]};
 function show(p){$$('.b-ins [data-p]').forEach(function(x){x.setAttribute('aria-pressed',x.getAttribute('data-p')===p)});$('.b-ins ol').innerHTML=H[p][1].map(function(t){return'<li>'+t+'</li>'}).join('')}
 function open(){if(!box){box=d.createElement('dialog');box.className='b-ins';box.innerHTML='<form method="dialog"><h2>앱처럼 설치하기</h2><p>앱스토어 없이 홈 화면에 바로 추가돼요.</p><div class="b-chips">'+['and','ios','pc'].map(function(p){return'<button type="button" data-p="'+p+'">'+H[p][0]+'</button>'}).join('')+'</div><ol></ol><button class="x">닫기</button></form>';d.body.appendChild(box);
   box.addEventListener('click',function(e){var p=e.target.getAttribute&&e.target.getAttribute('data-p');if(p)show(p);else if(e.target===box)box.close()})}
  show(ios?'ios':and?'and':'pc');if(box.showModal)box.showModal();else box.setAttribute('open','')}
 addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e});
 bs.forEach(function(b){b.onclick=function(){if(dp&&!ios){var q=dp;dp=null;q.prompt();return}open()}})})();
// 계산기 결과 보내기: 계산 결과가 나오면 문장과 글 주소를 공유창(또는 복사)으로 넘겨요. 결과는 저장하거나 서버로 보내지 않아요
$$('.b-tool').forEach(function(tool){var o=$('output',tool);if(!o||typeof shareText!=='function')return
var w=document.createElement('div'),b=document.createElement('button'),s=document.createElement('p')
w.className='b-tsh';w.hidden=true;b.type='button';b.textContent=tool.getAttribute('data-send')||'이 계산 결과 친구에게 보내기';s.setAttribute('role','status');w.appendChild(b);w.appendChild(s);tool.appendChild(w)
function sync(){var big=$('.big',o);w.hidden=!big;if(!big)s.textContent=''}
if(window.MutationObserver)new MutationObserver(sync).observe(o,{childList:true,subtree:true,characterData:true});sync()
b.onclick=function(){var big=$('.big',o);if(!big)return;var say=o.getAttribute('data-say')||((tool.getAttribute('aria-label')||document.title)+'로 계산해 보니 '+big.textContent.trim())
s.textContent='';shareText(say+'. '+(tool.getAttribute('data-tail')||'너도 계산해 봐')+'\nhttps://mongletest.com'+location.pathname).then(function(){setTimeout(function(){if(!s.textContent)s.textContent='문구를 복사했어요. 카톡이나 메시지에 붙여 넣어 주세요.'},10)},function(){s.textContent='복사가 막혀 있어요. 주소창의 링크를 직접 복사해 주세요.'})}})
})();
