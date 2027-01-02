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
 {f:'nori.html',n:'나랑 닮은 전통 놀이는?',c:'#5b8c2a'},
 {f:'tteok.html',n:'나랑 닮은 떡은?',c:'#9c4a4a'},
 {f:'winterflower.html',n:'나랑 닮은 겨울 꽃은?',c:'#d64c63'},
 {f:'wintersport.html',n:'나랑 닮은 겨울 스포츠는?',c:'#3069c9'},
 {f:'clock.html',n:'나랑 닮은 시계는?',c:'#b8862b'},
 {f:'vehicle.html',n:'나랑 닮은 탈것은?',c:'#6c7fd8'},
 {f:'bird.html',n:'나랑 닮은 새는?',c:'#3d9ac4'},
 {f:'memory.html',n:'나랑 닮은 추억의 물건은?',c:'#b4583c'},
 {f:'trainsnack.html',n:'나랑 닮은 기차 간식은?',c:'#4a7c59'},
 {f:'banchan.html',n:'나랑 닮은 밥반찬은?',c:'#c25a2e'},
 {f:'sunrise.html',n:'2027 새해 첫 해돋이 시간',c:'#f08a4b'},
 {f:'recap.html',n:'2026 나의 한 해 결산 카드',c:'#2d3a8c'},
 {f:'bingo.html',n:'2027 새해 다짐 빙고',c:'#f0605d'},
 {f:'mbti-quick.html',n:'5분 성격유형 검사',c:'#7b6cf0'},
 {f:'saju.html',n:'내 사주 풀어보기',c:'#1c1714'},
 {f:'namefit.html',n:'이름 궁합',c:'#ff7aa2'}
];
// 해돋이 페이지는 2027년 1월 2일부터 추천에서 스스로 빠져요.
{const i=TESTS.findIndex(x=>x.f==='sunrise.html');if(i>-1&&Date.now()>=Date.parse('2027-01-02T00:00:00+09:00'))TESTS.splice(i,1)}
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
  <div class="acts"><button class="share" id="shareBtn">결과 링크 복사하기</button><button class="again" id="saveBtn">스토리용 이미지 저장</button><button class="again" id="againBtn">다시 하기</button></div>
  <div id="toast" role="status"></div>
  <img id="rImg" alt="스토리용 결과 카드" hidden style="display:none;width:100%;border-radius:16px;margin-top:12px">
  <div id="rNext" style="display:none;margin-top:16px;padding-top:18px;border-top:1px solid var(--line)"></div>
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
let pal=null,vs=null,img=null;
// 결과 카드 이미지(1080×1920, 인스타 스토리 크기). 결과가 뜰 때 미리 그려 두고, 버튼을 누르면 바로 저장/공유해요.
const FN='"Pretendard Variable",Pretendard,"Noto Sans KR","Apple SD Gothic Neo",sans-serif';
const rrect=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
const fitF=(c,t,max,size,wt)=>{let z=size;do{c.font=`${wt} ${z}px ${FN}`;if(c.measureText(t).width<=max)break;z-=2}while(z>24);return z};
const wrapL=(c,txt,max)=>{const out=[];let ln='';for(const w of txt.split(' ')){const x=ln?ln+' '+w:w;if(ln&&c.measureText(x).width>max){out.push(ln);ln=w}else ln=x}if(ln)out.push(ln);return out};
async function card(k,pair){
 const t=T[k],W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
 const cs=getComputedStyle(document.body),bg=cs.getPropertyValue('--bg').trim()||t.s;
 const title=D.title.split('\n'),site='mongletest.com/'+PG,cta='너는 뭐 나와? 몽글테스트에서 해 보기',vsl=pair?`친구는 ${T[pair[0]].n}, 나는 ${T[pair[1]].n} · ${cmp(...pair)}`:'';
 const txt=D.title+D.tag+t.n+t.l+t.t.join('#')+t.d+D.good+D.bad+t.g+t.b+site+cta+vsl+'·';
 try{await Promise.race([Promise.all(['900','800','700','500'].map(w=>document.fonts.load(`${w} 40px "Pretendard Variable"`,txt))),new Promise(r=>setTimeout(r,2500))])}catch(e){}
 c.fillStyle=bg;c.fillRect(0,0,W,H);
 c.fillStyle='rgba(255,255,255,.12)';[[990,110,240],[80,1800,230],[1010,1560,110]].forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,7);c.fill()});
 c.textAlign='center';c.textBaseline='alphabetic';
 title.forEach((ln,j)=>{const y=(title.length>1?190:250)+j*118;fitF(c,ln,940,104,900);c.fillStyle='rgba(0,0,0,.18)';c.fillText(ln,W/2+6,y+6);c.fillStyle='#fff';c.fillText(ln,W/2,y)});
 rrect(c,70,430,940,1250,56);c.fillStyle='#fff';c.fill();
 c.fillStyle='#8a8a94';c.font=`700 36px ${FN}`;c.fillText(D.tag,W/2,515);
 try{const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(face(k,'width="400" height="311"').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));await im.decode();c.drawImage(im,340,545,400,311)}catch(e){}
 fitF(c,t.n,860,110,900);c.fillStyle=t.s;c.fillText(t.n,W/2,980);
 fitF(c,t.l,860,42,700);c.fillStyle='#2b2b33';c.fillText(t.l,W/2,1048);
 fitF(c,t.t.map(x=>'#'+x).join('  '),860,36,700);c.fillStyle=t.s;c.fillText(t.t.map(x=>'#'+x).join('  '),W/2,1112);
 c.strokeStyle='#ebebef';c.lineWidth=4;c.beginPath();c.moveTo(150,1160);c.lineTo(930,1160);c.stroke();
 c.font=`500 34px ${FN}`;c.fillStyle='#44444c';
 if(vsl){fitF(c,vsl,860,36,800);c.fillStyle=t.s;c.fillText(vsl,W/2,1225);c.font=`500 34px ${FN}`;c.fillStyle='#44444c'}
 const sen=t.d.replace(/([요다][.!?])\s+/g,'$1\n').split('\n'),max=vsl?4:5;let lines=[];
 for(const x of sen){const nx=wrapL(c,(lines.length?lines.join(' ')+' ':'')+x.trim(),840);if(nx.length>max)break;lines=nx}
 if(!lines.length)lines=wrapL(c,t.d,840).slice(0,max);
 lines.forEach((ln,j)=>c.fillText(ln,W/2,(vsl?1290:1235)+j*54));
 const py=1540;[[D.good,t.g,300],[D.bad,t.b,780]].forEach(([a,v,x])=>{rrect(c,x-210,py,420,104,28);c.fillStyle='#f3f3f6';c.fill();c.fillStyle='#8a8a94';c.font=`700 28px ${FN}`;c.fillText(a,x,py+40);c.fillStyle='#2b2b33';fitF(c,v,380,38,800);c.fillText(v,x,py+86)});
 c.font=`800 44px ${FN}`;const bw=Math.min(940,c.measureText(cta).width+110);rrect(c,(W-bw)/2,1730,bw,96,48);c.fillStyle='#ffd23f';c.fill();c.fillStyle='#2b1a17';c.fillText(cta,W/2,1794);
 c.fillStyle='rgba(255,255,255,.92)';c.font=`700 34px ${FN}`;c.fillText(site,W/2,1880);
 return await new Promise(r=>cv.toBlob(r,'image/jpeg',.92));
}
const cmp=(a,b)=>a===b?'똑 닮은 사이! 말 안 해도 통해요':T[a].g===T[b].n||T[b].g===T[a].n?'찰떡 사이! 같이 있으면 더 빛나요':T[a].b===T[b].n||T[b].b===T[a].n?'서로 달라서 더 재밌는 사이':'은근히 잘 어울리는 사이';
// 결과 아래 "하나 더 해 볼까요?": 아직 안 해 본 1분 테스트 하나와 조금 더 깊은 콘텐츠 하나를 추천해요.
// DEEP의 값은 내 몽글 카드(profile.js)에 결과가 저장되는 이름이에요. 앞에 있는 것부터 추천해요(TESTS 순서).
const DEEP={'recap.html':'recap.html','bingo.html':'bingo.html','sunrise.html':'','mbti-quick.html':'mbti','saju.html':'saju','namefit.html':''};let nx=null;
const nextUp=()=>{let r={};try{r=MP.get().r||{}}catch(e){}
 const q=TESTS.filter(x=>!(x.f in DEEP)),did=q.filter(x=>r[x.f]).length,pick=l=>l[Math.floor(Math.random()*l.length)];
 if(!nx){const other=q.filter(x=>x.f!==PG),left=other.filter(x=>!r[x.f]),deep=TESTS.filter(x=>x.f in DEEP&&!(DEEP[x.f]&&r[DEEP[x.f]]));
  const a=pick(left.length?left:other);nx=[a,deep[0]||pick(other.filter(x=>x!==a))]}
 $('rNext').innerHTML=`<b style="display:block;font-size:17px;font-weight:800">하나 더 해 볼까요?</b>${did?`<span style="display:block;font-size:13px;color:var(--mute);margin-top:3px">${did<q.length?`1분 테스트 ${q.length}개 중 ${did}개 해 봤어요`:`1분 테스트 ${q.length}개를 모두 해 봤어요!`}</span>`:''}<div class="more" style="grid-template-columns:1fr 1fr;text-align:left">${nx.map(x=>`<a href="${x.f}" style="background:${x.c}">${x.n}</a>`).join('')}</div><p id="rRead" style="margin:14px 0 0;text-align:left;font-size:15px"></p>`;
 // 읽을거리: posts.json에서 방금 읽던 글이 아닌 맨 앞 글 하나 (읽던 글로 돌아가는 링크는 ga.js가 위쪽 메뉴에 보여 줘요)
 if(window.fetch)fetch('/posts.json').then(x=>x.json()).then(l=>{let u='';try{u=(JSON.parse(sessionStorage.getItem('mg_from')||'{}')||{}).u||''}catch(e){}const p=(l||[]).find(x=>x.f!==u),el=$('rRead');if(!p||!el||!/^\/[a-z0-9/.-]+$/i.test(p.f))return;const a=document.createElement('a');a.href=p.f;a.textContent=p.n;a.style.cssText='color:var(--ink);font-weight:700;text-underline-offset:4px';el.textContent='읽을거리 ';el.appendChild(a)}).catch(()=>{})};
const view=(k,me)=>{const fr=pal&&k===pal&&!me;vs=me&&pal?[pal,me]:null;
 $('rTag').textContent=fr?`친구의 결과 · ${D.tag}`:D.tag;
 $('rCmp').hidden=!vs;if(vs)$('rCmp').innerHTML=`<b>친구는 ${T[pal].n}, 나는 ${T[me].n}</b><br>${cmp(pal,me)}`;
 $('shareBtn').textContent=fr?'나는 뭐가 나올까? 테스트하기':vs?'친구에게 내 결과 보내기':'결과 링크 복사하기';
 $('shareBtn').dataset.go=fr?'1':'';$('againBtn').hidden=!!fr;$('saveBtn').hidden=!!fr;$('rImg').style.display='none';$('rImg').hidden=true;img=null;const own=!!k&&!fr;$('rNext').style.display=own?'block':'none';if(own){nextUp();img={k,vs,p:card(k,vs).catch(()=>null)}}};
const result=(k,me)=>{const t=T[k];if(!t)return;view(k,me);$('rArt').innerHTML=face(k,'width="180" height="140"');$('rName').textContent=t.n;$('rLine').textContent=t.l;$('rDesc').textContent=t.d;$('rTraits').innerHTML=t.t.map(x=>`<li>#${x}</li>`).join('');$('rGood').textContent=t.g;$('rBad').textContent=t.b;$('toast').textContent='';try{history.replaceState(null,'','#'+k)}catch(e){location.hash=k}show('result')};
const LZ=['첫 번째','두 번째','세 번째','네 번째'];
const lazy=j=>{view(null);$('rArt').innerHTML='<svg viewBox="0 0 180 140" width="180" height="140" aria-hidden="true"><rect x="25" y="25" width="130" height="95" rx="40" fill="#ffd9d9" stroke="#2b1a17" stroke-width="5"/><path d="M55 58 L80 66 M125 58 L100 66" stroke="#2b1a17" stroke-width="5" stroke-linecap="round"/><circle cx="70" cy="74" r="6" fill="#2b1a17"/><circle cx="110" cy="74" r="6" fill="#2b1a17"/><path d="M76 100 Q90 90 104 100" stroke="#2b1a17" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
 $('rName').innerHTML='똑바로 해<br>이놈아~';$('rLine').textContent=`${LZ[j]} 답만 ${Q.length}번 연속으로 누르셨어요`;
 $('rDesc').textContent='손가락 운동은 잘 봤어요. 그런데 이러면 결과가 당신이 아니라 버튼 위치를 닮게 돼요. 질문을 읽고 진짜 내 모습에 가까운 답을 골라 주세요.';
 $('rTraits').innerHTML='<li>#성의없음</li><li>#손가락운동</li><li>#다시해</li>';$('rGood').textContent='다시 하기';$('rBad').textContent='대충 하기';$('toast').textContent='';
 $('saveBtn').hidden=true;try{history.replaceState(null,'','#lazy-'+j)}catch(e){}show('result')};
const finish=()=>{if(location.search)try{history.replaceState(null,'',location.pathname)}catch(e){}if(sel.length===Q.length&&sel.every(x=>x===sel[0]))return lazy(sel[0]);const _s={},_l={};ans.forEach((k,j)=>{_s[k]=(_s[k]||0)+1;_l[k]=j});const _b=Object.keys(_s).sort((a,b)=>_s[b]-_s[a]||_l[b]-_l[a])[0];if(typeof MP!=='undefined'&&T[_b])MP.rec(location.pathname.split('/').pop()||'test',(D.shareText||D.tag||'테스트'),T[_b].n);const s={},last={};ans.forEach((k,j)=>{s[k]=(s[k]||0)+1;last[k]=j});result(Object.keys(s).sort((a,b)=>s[b]-s[a]||last[b]-last[a])[0],_b)};
$('goBtn').onclick=()=>{i=0;ans=[];sel=[];draw();show('quiz')};
$('opts').onclick=e=>{const b=e.target.closest('.opt');if(!b)return;ans[i]=Q[i][1][+b.dataset.j][1];sel[i]=+b.dataset.j;if(++i<Q.length)draw();else{ans.length=Q.length;sel.length=Q.length;finish()}};
$('backBtn').onclick=()=>{if(i>0){i--;draw()}};
$('againBtn').onclick=()=>{try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}show('start')};
$('shareBtn').onclick=async()=>{if($('shareBtn').dataset.go)return $('goBtn').onclick();const url=location.origin+location.pathname+'?f=1'+location.hash;try{await shareText(vs?`[${D.title.replace('\n',' ')}] 너는 ${T[vs[0]].n}, 나는 ${T[vs[1]].n}! ${cmp(...vs)} ${url}`:`${D.shareText} ${$('rName').textContent}! 너는 뭐 나와? ${url}`);$('toast').textContent='링크를 복사했어요. 카톡에 붙여 넣어 보내 보세요.'}catch(e){$('toast').textContent='복사가 막혀 있어요. 주소창의 링크를 직접 복사해 주세요.'}};
$('saveBtn').onclick=async()=>{if(!img)return;const cur=img;$('toast').textContent='이미지를 만드는 중이에요…';
 const blob=await cur.p;if(!blob){$('toast').textContent='이미지를 만들지 못했어요. 결과 화면을 캡처해 주세요.';return}
 const name=`mongle-${PG.replace(/\.html$/,'')}-${cur.k}.jpg`;
 try{const file=new File([blob],name,{type:'image/jpeg'});
  if(/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file]});$('toast').textContent='공유창을 열었어요. "이미지 저장"을 누르면 사진첩에 들어가요.';return}
 }catch(e){if(e&&e.name==='AbortError'){$('toast').textContent='';return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
 // 카톡·인스타 안에서 열면 다운로드가 막힐 수 있어서, 저장됐다고 단정하지 않고 이미지를 같이 보여 줘요.
 const fr=new FileReader();fr.onload=()=>{if(img!==cur)return;$('rImg').src=fr.result;$('rImg').hidden=false;$('rImg').style.display='block'};fr.readAsDataURL(blob);
 $('toast').textContent='이미지를 만들었어요. 저장이 안 됐으면 아래 이미지를 길게 누르거나 캡처해 주세요.'};
if(dl)dl.onclick=e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();result(a.dataset.k)};
const h=location.hash.slice(1);if(T[h]){const mine=myKey();if(/[?&]f=1/.test(location.search)||!mine)pal=h;result(h)}else{const lm=h.match(/^lazy-([0-3])$/),am=location.search.match(/[?&]a=([0-3])(?:&|$)/);if(lm)lazy(+lm[1]);else if(am){/* 글 속에서 1번 질문을 풀고 넘어온 경우: 2번부터 이어서 */sel=[+am[1]];ans=[Q[0][1][sel[0]][1]];i=1;draw();show('quiz')}}
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(T[k])result(k)});
}
