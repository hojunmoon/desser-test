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
