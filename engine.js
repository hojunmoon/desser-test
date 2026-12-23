{
const TESTS=[
 {f:'dessert.html',n:'나랑 닮은 디저트는?',c:'#ff6f9c'},
 {f:'animal.html',n:'나랑 닮은 동물은?',c:'#3d9bff'},
 {f:'love.html',n:'연애할 때 나는 어떤 유형?',c:'#ff5a5f'},
 {f:'travel.html',n:'나에게 어울리는 여행지는?',c:'#14a6b8'},
 {f:'ornament.html',n:'나랑 닮은 트리 장식은?',c:'#2f9e5b'},
 {f:'chatroom.html',n:'단톡방 속 나는 어떤 캐릭터?',c:'#ff8a4c'},
 {f:'winteritem.html',n:'나랑 닮은 겨울 아이템은?',c:'#b5714a'},
 {f:'stationery.html',n:'나랑 닮은 문방구 아이템은?',c:'#c2577a'},
 {f:'bunsik.html',n:'나랑 닮은 분식 메뉴는?',c:'#e8573a'},
 {f:'weather.html',n:'나랑 닮은 날씨는?',c:'#4f7cac'},
 {f:'fruit.html',n:'나랑 닮은 과일은?',c:'#ef8a17'},
 {f:'winterdrink.html',n:'나랑 닮은 겨울 음료는?',c:'#8d5b9c'},
 {f:'instrument.html',n:'나랑 닮은 악기는?',c:'#2a8c82'},
 {f:'planet.html',n:'나랑 닮은 행성은?',c:'#4b3fa0'},
 {f:'recap.html',n:'2026 나의 한 해 결산 카드',c:'#2d3a8c'},
 {f:'mbti-quick.html',n:'5분 성격유형 검사',c:'#7b6cf0'},
 {f:'saju.html',n:'내 사주 풀어보기',c:'#1c1714'},
 {f:'namefit.html',n:'이름 궁합',c:'#ff7aa2'}
];
const D=window.TEST,T=D.types,Q=D.q;
const $=id=>document.getElementById(id);
const face=(k,w)=>{const t=T[k];return `<svg viewBox="0 0 180 140" ${w||''} aria-hidden="true"><ellipse cx="90" cy="128" rx="70" ry="8" fill="${t.s}" opacity=".2"/><rect x="25" y="25" width="130" height="95" rx="40" fill="${t.c}" stroke="${t.s}" stroke-width="5"/><circle cx="68" cy="68" r="6" fill="#2b1a17"/><circle cx="112" cy="68" r="6" fill="#2b1a17"/><path d="M78 84 Q90 96 102 84" stroke="#2b1a17" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="54" cy="84" r="8" fill="#ff6f9c" opacity=".5"/><circle cx="126" cy="84" r="8" fill="#ff6f9c" opacity=".5"/><ellipse cx="55" cy="42" rx="12" ry="6" fill="#fff" opacity=".5"/></svg>`};
$('app').innerHTML=`
<section id="start">
 <div class="stage"><span class="kick">1분 테스트 · 질문 ${Q.length}개</span><h1>${D.title.replace('\n','<br>')}</h1><div class="hero">${Object.keys(T).map(k=>face(k)).join('')}</div></div>
 <p>정답은 없어요. 가장 먼저 떠오르는 답을 골라 주세요.</p>
 <button class="go" id="goBtn">테스트 시작하기</button>
 <div class="meta">결과 ${Object.keys(T).length}가지 · 로그인 없이 무료</div>
</section>
<section id="quiz" aria-live="polite">
 <div class="bar"><i id="barFill"></i></div>
 <div class="qn" id="qNum"></div>
 <h2 id="qText"></h2>
 <div id="opts"></div>
 <button class="back" id="backBtn">← 이전 질문</button>
</section>
<section id="result">
 <div class="rcard">
  <div class="tag" id="rTag">${D.tag}</div>
  <div id="rArt"></div>
  <h2 id="rName"></h2>
  <p id="rLine"></p>
  <ul class="traits" id="rTraits"></ul>
  <div id="rCmp" hidden style="background:var(--soft);border-radius:16px;padding:14px 12px;margin:14px 0"></div>
  <p id="rDesc"></p>
  <div class="pair"><div>${D.good}<b id="rGood"></b></div><div>${D.bad}<b id="rBad"></b></div></div>
  <div class="acts"><button class="share" id="shareBtn">결과 링크 복사하기</button><button class="again" id="againBtn">다시 하기</button></div>
  <div id="toast" role="status"></div>
 </div>
</section>`;
const dl=$('dList');if(dl)dl.innerHTML=Object.entries(T).map(([k,t])=>`<a href="#${k}" data-k="${k}"><b>${t.n}</b><span>${t.l}</span></a>`).join('');
const mo=$('more');if(mo)mo.innerHTML=TESTS.filter(x=>!location.pathname.endsWith(x.f)).map(x=>`<a href="${x.f}" style="background:${x.c}">${x.n}</a>`).join('');
let i=0,ans=[],sel=[];
const show=id=>{['start','quiz','result'].forEach(s=>$(s).style.display=s===id?'block':'none');window.scrollTo(0,0)};
const draw=()=>{const [q,o]=Q[i];$('qNum').textContent=`${i+1} / ${Q.length}`;$('qText').textContent=q;$('barFill').style.width=(i/Q.length*100)+'%';$('opts').innerHTML=o.map((x,j)=>`<button class="opt" data-j="${j}">${x[0]}</button>`).join('');$('backBtn').style.visibility=i?'visible':'hidden'};
// 공유 링크(?f=1#유형)로 들어온 친구: 보낸 사람 결과를 보여 주고, 테스트를 마치면 둘을 비교해 줘요.
const PG=location.pathname.split('/').pop()||'test';
const myKey=()=>{try{const r=MP.get().r[PG];return Object.keys(T).find(k=>T[k].n===r.v)}catch(e){}};
let pal=null,vs=null;
const cmp=(a,b)=>a===b?'똑 닮은 사이! 말 안 해도 통해요':T[a].g===T[b].n||T[b].g===T[a].n?'찰떡 사이! 같이 있으면 더 빛나요':T[a].b===T[b].n||T[b].b===T[a].n?'서로 달라서 더 재밌는 사이':'은근히 잘 어울리는 사이';
const view=(k,me)=>{const fr=pal&&k===pal&&!me;vs=me&&pal?[pal,me]:null;
 $('rTag').textContent=fr?`친구의 결과 · ${D.tag}`:D.tag;
 $('rCmp').hidden=!vs;if(vs)$('rCmp').innerHTML=`<b>친구는 ${T[pal].n}, 나는 ${T[me].n}</b><br>${cmp(pal,me)}`;
 $('shareBtn').textContent=fr?'나는 뭐가 나올까? 테스트하기':vs?'친구에게 내 결과 보내기':'결과 링크 복사하기';
 $('shareBtn').dataset.go=fr?'1':'';$('againBtn').hidden=!!fr};
const result=(k,me)=>{const t=T[k];if(!t)return;view(k,me);$('rArt').innerHTML=face(k,'width="180" height="140"');$('rName').textContent=t.n;$('rLine').textContent=t.l;$('rDesc').textContent=t.d;$('rTraits').innerHTML=t.t.map(x=>`<li>#${x}</li>`).join('');$('rGood').textContent=t.g;$('rBad').textContent=t.b;$('toast').textContent='';try{history.replaceState(null,'','#'+k)}catch(e){location.hash=k}show('result')};
const LZ=['첫 번째','두 번째','세 번째','네 번째'];
const lazy=j=>{view(null);$('rArt').innerHTML='<svg viewBox="0 0 180 140" width="180" height="140" aria-hidden="true"><rect x="25" y="25" width="130" height="95" rx="40" fill="#ffd9d9" stroke="#2b1a17" stroke-width="5"/><path d="M55 58 L80 66 M125 58 L100 66" stroke="#2b1a17" stroke-width="5" stroke-linecap="round"/><circle cx="70" cy="74" r="6" fill="#2b1a17"/><circle cx="110" cy="74" r="6" fill="#2b1a17"/><path d="M76 100 Q90 90 104 100" stroke="#2b1a17" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
 $('rName').innerHTML='똑바로 해<br>이놈아~';$('rLine').textContent=`${LZ[j]} 답만 ${Q.length}번 연속으로 누르셨어요`;
 $('rDesc').textContent='손가락 운동은 잘 봤어요. 그런데 이러면 결과가 당신이 아니라 버튼 위치를 닮게 돼요. 질문을 읽고 진짜 내 모습에 가까운 답을 골라 주세요.';
 $('rTraits').innerHTML='<li>#성의없음</li><li>#손가락운동</li><li>#다시해</li>';$('rGood').textContent='다시 하기';$('rBad').textContent='대충 하기';$('toast').textContent='';
 try{history.replaceState(null,'','#lazy-'+j)}catch(e){}show('result')};
const finish=()=>{if(location.search)try{history.replaceState(null,'',location.pathname)}catch(e){}if(sel.length===Q.length&&sel.every(x=>x===sel[0]))return lazy(sel[0]);const _s={},_l={};ans.forEach((k,j)=>{_s[k]=(_s[k]||0)+1;_l[k]=j});const _b=Object.keys(_s).sort((a,b)=>_s[b]-_s[a]||_l[b]-_l[a])[0];if(typeof MP!=='undefined'&&T[_b])MP.rec(location.pathname.split('/').pop()||'test',(D.shareText||D.tag||'테스트'),T[_b].n);const s={},last={};ans.forEach((k,j)=>{s[k]=(s[k]||0)+1;last[k]=j});result(Object.keys(s).sort((a,b)=>s[b]-s[a]||last[b]-last[a])[0],_b)};
$('goBtn').onclick=()=>{i=0;ans=[];sel=[];draw();show('quiz')};
$('opts').onclick=e=>{const b=e.target.closest('.opt');if(!b)return;ans[i]=Q[i][1][+b.dataset.j][1];sel[i]=+b.dataset.j;if(++i<Q.length)draw();else{ans.length=Q.length;sel.length=Q.length;finish()}};
$('backBtn').onclick=()=>{if(i>0){i--;draw()}};
$('againBtn').onclick=()=>{try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}show('start')};
$('shareBtn').onclick=async()=>{if($('shareBtn').dataset.go)return $('goBtn').onclick();const url=location.origin+location.pathname+'?f=1'+location.hash;try{await shareText(vs?`[${D.title.replace('\n',' ')}] 너는 ${T[vs[0]].n}, 나는 ${T[vs[1]].n}! ${cmp(...vs)} ${url}`:`${D.shareText} ${$('rName').textContent}! 너는 뭐 나와? ${url}`);$('toast').textContent='링크를 복사했어요. 카톡에 붙여 넣어 보내 보세요.'}catch(e){$('toast').textContent='복사가 막혀 있어요. 주소창의 링크를 직접 복사해 주세요.'}};
if(dl)dl.onclick=e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();result(a.dataset.k)};
const h=location.hash.slice(1);if(T[h]){const mine=myKey();if(/[?&]f=1/.test(location.search)||!mine)pal=h;result(h)}else{const lm=h.match(/^lazy-([0-3])$/);if(lm)lazy(+lm[1])}
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(T[k])result(k)});
}
