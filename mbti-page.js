// mbti-quick.html, mbti.html 공용 화면
function mbPage(full){
 const $=id=>document.getElementById(id),items=full?MB_FULL:MB_QUICK;
 const face=(c)=>`<svg viewBox="0 0 180 140" width="160" height="124" aria-hidden="true"><rect x="25" y="25" width="130" height="95" rx="40" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="5"/><circle cx="68" cy="68" r="6" fill="#2b1a17"/><circle cx="112" cy="68" r="6" fill="#2b1a17"/><path d="M78 84 Q90 96 102 84" stroke="#2b1a17" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="54" cy="84" r="8" fill="#ff6f9c" opacity=".5"/><circle cx="126" cy="84" r="8" fill="#ff6f9c" opacity=".5"/></svg>`;
 const show=(p)=>{
  const ty=mbType(p),t=MB_T[ty];
  const ax=p.map((v,i)=>{const a=MB_AX[i],L=v>=50;const w=L?v:100-v;return `<div class="ax"><div class="lbl"><span>${a[2]} ${a[0]}${L?' '+v+'%':''}</span><span>${!L?100-v+'% ':''}${a[1]} ${a[3]}</span></div><div class="tr"><i style="${L?'left:0':'right:0'};width:${w}%"></i></div></div>`}).join('');
  const sec=(h,b)=>`<div class="sec"><h3>${h}</h3>${b}</div>`,ul=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
  let h=`<div class="tag">나의 성격 유형은</div>${face(t.c)}<h2 id="rName">${ty}</h2><p id="rLine">${t.n}</p><p id="rDesc">${t.s}</p><div class="axes">${ax}</div>`;
  h+=sec('이런 점이 강점이에요',ul(t.g));
  if(full){h+=sec('이런 점은 조심해요',ul(t.w))+sec('일할 때의 나',`<p>${t.job}</p>`)+sec('연애할 때의 나',`<p>${t.love}</p>`)+sec('스트레스를 받을 때',`<p>${t.st}</p>`)+sec('잘 어울리는 유형',`<p>${t.m.map(x=>`<b>${x}</b> ${MB_T[x].n}`).join(', ')}</p>`)}
  else h+=sec('더 자세히 알고 싶다면',`<p>약식 검사는 대략적인 경향만 보여 줘요. 80문항 정밀 검사를 하면 일, 연애, 스트레스 상황에서의 모습까지 자세히 알 수 있어요.</p><p><a class="go" style="display:inline-block;text-decoration:none;padding:10px 20px" href="mbti.html">정밀 검사 하러 가기</a></p>`);
  h+=`<p class="disc">각 축의 비율이 50%에 가까울수록 두 성향이 비슷하게 섞여 있다는 뜻이에요. 그날의 기분에 따라 결과가 달라질 수도 있어요. 이 검사는 재미와 자기 이해를 위해 자체 제작한 것으로, 공식 MBTI® 검사가 아니며 심리 진단을 대신하지 않아요.</p>
  <div class="acts"><button class="share" id="shareBtn">결과 링크 복사하기</button><button class="again" id="againBtn">다시 검사하기</button></div><div id="toast" role="status"></div>`;
  $('rc').innerHTML=h;$('intro').style.display='none';$('lk').style.display='none';$('result').style.display='block';window.scrollTo(0,0);
  try{history.replaceState(null,'','#'+ty+'-'+p.join('-'))}catch(e){}
  $('shareBtn').onclick=async()=>{try{await shareText(`내 성격 유형은 ${ty} ${t.n}! 너도 해 봐 ${location.href}`);$('toast').textContent='링크를 복사했어요.'}catch(e){$('toast').textContent='주소창의 링크를 직접 복사해 주세요.'}};
  $('againBtn').onclick=()=>{try{history.replaceState(null,'',location.pathname)}catch(e){}location.reload()};
 };
 const m=location.hash.match(/^#([EI][SN][TF][JP])-(\d+)-(\d+)-(\d+)-(\d+)$/);
 if(m){show([m[2],m[3],m[4],m[5]].map(Number));return}
 $('goBtn').onclick=()=>{$('intro').style.display='none';$('lk').style.display='block';runLikert({key:full?'mbf':'mbq',items,per:full?8:7,onDone:a=>{const p=mbScore(items,a),ty=mbType(p);if(typeof MP!=='undefined')MP.rec('mbti','성격유형',ty+' '+MB_T[ty].n);show(p)}})};
}
