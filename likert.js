// 5점 척도 검사 공용 엔진: runLikert({key, items:[{t}], per, onDone(answers)})
function runLikert(o){
 const $=id=>document.getElementById(id),N=o.items.length,per=o.per||8,pages=Math.ceil(N/per);
 let a=new Array(N).fill(0),pg=0;
 try{const s=JSON.parse(localStorage.getItem(o.key)||'null');if(s&&s.length===N){a=s;pg=Math.min(Math.floor(a.findIndex(v=>!v)/per),pages-1);if(pg<0)pg=pages-1}}catch(e){}
 const save=()=>{try{localStorage.setItem(o.key,JSON.stringify(a))}catch(e){}};
 const L=['전혀 아니다','아니다','보통','그렇다','매우 그렇다'];
 const draw=()=>{
  const s=pg*per,e=Math.min(N,s+per),done=a.filter(Boolean).length;
  $('lkBar').style.width=(done/N*100)+'%';$('lkNum').textContent=`${done} / ${N} 문항`;
  let h='';for(let i=s;i<e;i++)h+=`<fieldset class="lq${a[i]?' ok':''}" id="q${i}"><legend>${i+1}. ${o.items[i].t}</legend><div class="lk">${[1,2,3,4,5].map(v=>`<button type="button" data-i="${i}" data-v="${v}" class="s${v}${a[i]===v?' on':''}" aria-label="${L[v-1]}"></button>`).join('')}</div><div class="lkl"><span>아니다</span><span>그렇다</span></div></fieldset>`;
  $('lkList').innerHTML=h;
  $('lkPrev').style.visibility=pg?'visible':'hidden';
  $('lkNext').textContent=pg===pages-1?'결과 보기':'다음';
  $('lkNext').disabled=a.slice(s,e).some(v=>!v);
 };
 $('lkList').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;a[i]=+b.dataset.v;save();draw();
  const nx=document.getElementById('q'+(i+1));if(nx&&!a[i+1]){const r=nx.getBoundingClientRect();if(r.top>innerHeight*.6)window.scrollBy({top:r.top-innerHeight*.3,behavior:'smooth'})}};
 $('lkPrev').onclick=()=>{if(pg>0){pg--;draw();$('lk').scrollIntoView()}};
 $('lkNext').onclick=()=>{if(pg<pages-1){pg++;draw();$('lk').scrollIntoView()}else{try{localStorage.removeItem(o.key)}catch(e){}o.onDone(a.slice())}};
 draw();
}

// 한 버튼만 누른 성의 없는 응답 감지 → 웃긴 결과
const LAZY={
 5:['YES맨 유형','모든 문항에 "매우 그렇다"를 누르셨어요. 외향적이면서 내향적이고, 계획적이면서 즉흥적인 사람… 그런 사람은 세상에 없어요. 혹시 휴대폰이 대신 눌렀나요?'],
 4:['대충 그렇다 유형','거의 전부 "그렇다"예요. 긍정적인 건 좋은데, 질문은 읽고 누르신 거 맞죠? 문제는 안 읽고 정답만 찍는 수능 전략은 여기서 안 통해요.'],
 3:['중립 기어 장인','전부 "보통"이에요. 어느 편에도 서지 않는 평화주의 인정합니다. 하지만 이러면 검사도 당신이 누군지 전혀 모르겠대요.'],
 2:['대충 아니다 유형','거의 전부 "아니다"예요. 오늘 기분이 별로인가요? 세상 모든 질문을 밀어내는 철벽은 잘 봤어요.'],
 1:['반항아 유형','모든 문항에 "전혀 아니다"를 누르셨어요. 사람을 만나는 것도 아니고 혼자 있는 것도 아니고 계획도 즉흥도 아닌… 혹시 사람이 아니신가요?']
};
function lazyOf(a){const c={};a.forEach(v=>c[v]=(c[v]||0)+1);const top=Object.keys(c).sort((x,y)=>c[y]-c[x])[0];return c[top]/a.length>=.9?+top:0}
function showLazy(v){
 const $=id=>document.getElementById(id),t=LAZY[v];if(!t||!$('rc'))return;
 $('rc').innerHTML=`<div class="tag">검사 결과</div><h2 id="rName" style="font-size:clamp(34px,10vw,48px)">똑바로 해<br>이놈아~</h2><p id="rLine">${t[0]}</p><p id="rDesc">${t[1]}</p>
 <div class="sec"><h3>제대로 하는 요령</h3><ul><li>질문을 끝까지 읽고 평소의 나를 떠올려 주세요</li><li>정말 반반일 때만 "보통"을 눌러 주세요</li><li>정답은 없어요. 솔직할수록 결과가 정확해져요</li></ul></div>
 <div class="acts"><button class="share" id="redo">다시 제대로 하기</button><button class="again" id="lzShare">혼난 결과 친구한테 보내기</button></div><div id="toast" role="status"></div>`;
 ['intro','lk'].forEach(id=>{if($(id))$(id).style.display='none'});$('result').style.display='block';window.scrollTo(0,0);
 try{history.replaceState(null,'','#lazy-'+v)}catch(e){}
 $('redo').onclick=()=>{try{history.replaceState(null,'',location.pathname)}catch(e){}location.reload()};
 $('lzShare').onclick=async()=>{try{await navigator.clipboard.writeText(`검사 대충 했다가 "똑바로 해 이놈아~" 소리 들음 ㅋㅋ 너도 해 봐 ${location.href}`);$('toast').textContent='링크를 복사했어요.'}catch(e){$('toast').textContent='주소창의 링크를 직접 복사해 주세요.'}};
}
{const _run=runLikert;runLikert=function(o){const done=o.onDone;o.onDone=a=>{const v=lazyOf(a);if(v)showLazy(v);else done(a)};_run(o)}}
document.addEventListener('DOMContentLoaded',()=>{const m=location.hash.match(/^#lazy-([1-5])$/);if(m)showLazy(+m[1])});
