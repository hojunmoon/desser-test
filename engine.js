{
const TESTS=[
 {f:'dessert.html',n:'나랑 닮은 디저트는?',c:'#ff6f9c'},
 {f:'animal.html',n:'나랑 닮은 동물은?',c:'#3d9bff'},
 {f:'love.html',n:'연애할 때 나는 어떤 유형?',c:'#ff5a5f'},
 {f:'travel.html',n:'나에게 어울리는 여행지는?',c:'#14a6b8'},
 {f:'mbti-quick.html',n:'5분 성격유형 검사',c:'#7b6cf0'},
 {f:'saju.html',n:'내 사주 풀어보기',c:'#5b4bdb'}
];
const D=window.TEST,T=D.types,Q=D.q;
const $=id=>document.getElementById(id);
const face=(k,w)=>{const t=T[k];return `<svg viewBox="0 0 180 140" ${w||''} aria-hidden="true"><ellipse cx="90" cy="128" rx="70" ry="8" fill="${t.s}" opacity=".2"/><rect x="25" y="25" width="130" height="95" rx="40" fill="${t.c}" stroke="${t.s}" stroke-width="5"/><circle cx="68" cy="68" r="6" fill="#2b1a17"/><circle cx="112" cy="68" r="6" fill="#2b1a17"/><path d="M78 84 Q90 96 102 84" stroke="#2b1a17" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="54" cy="84" r="8" fill="#ff6f9c" opacity=".5"/><circle cx="126" cy="84" r="8" fill="#ff6f9c" opacity=".5"/><ellipse cx="55" cy="42" rx="12" ry="6" fill="#fff" opacity=".5"/></svg>`};
$('app').innerHTML=`
<section id="start">
 <h1>${D.title.replace('\n','<br>')}</h1>
 <p>질문 ${Q.length}개, 1분이면 끝나요</p>
 <div class="hero">${Object.keys(T).map(k=>face(k)).join('')}</div>
 <button class="go" id="goBtn">시작하기</button>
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
  <div class="tag">${D.tag}</div>
  <div id="rArt"></div>
  <h2 id="rName"></h2>
  <p id="rLine"></p>
  <ul class="traits" id="rTraits"></ul>
  <p id="rDesc"></p>
  <div class="pair"><div>${D.good}<b id="rGood"></b></div><div>${D.bad}<b id="rBad"></b></div></div>
  <div class="acts"><button class="share" id="shareBtn">결과 링크 복사하기</button><button class="again" id="againBtn">다시 하기</button></div>
  <div id="toast" role="status"></div>
 </div>
</section>`;
const dl=$('dList');if(dl)dl.innerHTML=Object.entries(T).map(([k,t])=>`<a href="#${k}" data-k="${k}"><b>${t.n}</b><span>${t.l}</span></a>`).join('');
const mo=$('more');if(mo)mo.innerHTML=TESTS.filter(x=>!location.pathname.endsWith(x.f)).map(x=>`<a href="${x.f}" style="background:${x.c}">${x.n}</a>`).join('');
let i=0,ans=[];
const show=id=>{['start','quiz','result'].forEach(s=>$(s).style.display=s===id?'block':'none');window.scrollTo(0,0)};
const draw=()=>{const [q,o]=Q[i];$('qNum').textContent=`${i+1} / ${Q.length}`;$('qText').textContent=q;$('barFill').style.width=(i/Q.length*100)+'%';$('opts').innerHTML=o.map((x,j)=>`<button class="opt" data-j="${j}">${x[0]}</button>`).join('');$('backBtn').style.visibility=i?'visible':'hidden'};
const result=k=>{const t=T[k];if(!t)return;$('rArt').innerHTML=face(k,'width="180" height="140"');$('rName').textContent=t.n;$('rLine').textContent=t.l;$('rDesc').textContent=t.d;$('rTraits').innerHTML=t.t.map(x=>`<li>#${x}</li>`).join('');$('rGood').textContent=t.g;$('rBad').textContent=t.b;$('toast').textContent='';try{history.replaceState(null,'','#'+k)}catch(e){location.hash=k}show('result')};
const finish=()=>{const s={},last={};ans.forEach((k,j)=>{s[k]=(s[k]||0)+1;last[k]=j});result(Object.keys(s).sort((a,b)=>s[b]-s[a]||last[b]-last[a])[0])};
$('goBtn').onclick=()=>{i=0;ans=[];draw();show('quiz')};
$('opts').onclick=e=>{const b=e.target.closest('.opt');if(!b)return;ans[i]=Q[i][1][+b.dataset.j][1];if(++i<Q.length)draw();else{ans.length=Q.length;finish()}};
$('backBtn').onclick=()=>{if(i>0){i--;draw()}};
$('againBtn').onclick=()=>{try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}show('start')};
$('shareBtn').onclick=async()=>{try{await navigator.clipboard.writeText(`${D.shareText} ${$('rName').textContent}! 너는 뭐 나와? ${location.href}`);$('toast').textContent='링크를 복사했어요. 카톡에 붙여 넣어 보내 보세요.'}catch(e){$('toast').textContent='복사가 막혀 있어요. 주소창의 링크를 직접 복사해 주세요.'}};
if(dl)dl.onclick=e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();result(a.dataset.k)};
const h=location.hash.slice(1);if(T[h])result(h);
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(T[k])result(k)});
}
