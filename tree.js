// 크리스마스 메모 트리: 트리·장식 그리기 (SVG)
const TR={
 K:'#2b1a17',
 trees:['#3fa46a','#2b7a4b','#6fd3b5','#ff9ab8','#b59be8','#eef3f6'],
 treeN:['초록','진초록','민트','분홍','보라','눈꽃'],
 tops:['별','하트','리본','몽글이'],
 bgs:[{a:'#1d2a4d',b:'#3b5091',dk:1},{a:'#3b2350',b:'#7a3f73',dk:1},{a:'#b3263a',b:'#e0525f',dk:1},{a:'#fff4e0',b:'#ffe1b8',dk:0},{a:'#dff5ee',b:'#bfe9dc',dk:0},{a:'#dbe9ff',b:'#b8d2ff',dk:0}],
 bgN:['밤하늘','보랏빛 밤','산타 빨강','크림','민트','하늘'],
 extras:['반짝 전구','리본 줄','소복한 눈','없음'],
 ornN:['빨간 방울','금빛 방울','별','양말','지팡이 사탕','선물 상자','종','진저쿠키','눈사람','하트','벙어리장갑','몽글이'],
 // 트리 한 그루에 걸 수 있는 자리(14개)
 slots:[[180,116],[152,174],[208,174],[124,234],[180,230],[236,234],[100,294],[153,290],[207,290],[260,294],[80,354],[142,350],[218,350],[280,354]],
 dec(c){c=String(c||'');const v=c.split('').map(x=>parseInt(x,36));if(c.length!==4||v.some(isNaN))return{t:0,p:0,g:0,x:0};return{t:v[0]%6,p:v[1]%4,g:v[2]%6,x:v[3]%4}},
 enc(a){return[a.t,a.p,a.g,a.x].map(n=>(n|0).toString(36)).join('')},
 tier(top,bot,hw,col){const K=this.K,n=Math.max(3,Math.round(hw/26)),w=hw*2/n;let d=`M180 ${top}L${180+hw} ${bot}`;
  for(let i=0;i<n;i++){const x1=180+hw-w*(i+1);d+=`Q${x1+w/2} ${bot+16} ${x1} ${bot}`}
  return `<path d="${d}Z" fill="${col}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`},
 shade(hex,f){const n=parseInt(hex.slice(1),16);const c=[n>>16,n>>8&255,n&255].map(v=>Math.round(v*f)).map(v=>Math.min(255,v));return'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')},
 top(p){const K=this.K;return[
  `<path d="M180 30l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z" fill="#ffd23f" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`,
  `<path d="M180 86c-30-18-34-44-16-50 8-3 14 2 16 8 2-6 8-11 16-8 18 6 14 32-16 50z" fill="#ff5c8a" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`,
  `<path d="M180 62l-30-18v36zM180 62l30-18v36z" fill="#e94b5a" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><circle cx="180" cy="62" r="9" fill="#e94b5a" stroke="${K}" stroke-width="4"/>`,
  `<rect x="152" y="34" width="56" height="48" rx="20" fill="#ffb3c7" stroke="${K}" stroke-width="4"/><circle cx="170" cy="56" r="4" fill="${K}"/><circle cx="190" cy="56" r="4" fill="${K}"/><path d="M174 66q6 6 12 0" stroke="${K}" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="162" cy="65" r="5" fill="#ff6f9c" opacity=".7"/><circle cx="198" cy="65" r="5" fill="#ff6f9c" opacity=".7"/>`][p]},
 extra(x,col){const K=this.K;
  if(x===0){const L=[[150,120,210,140],[115,190,250,215],[85,262,280,290],[70,318,292,342]];const cs=['#ffd23f','#ff5c8a','#7fd3ff','#fff'];let s='';
   L.forEach((l,j)=>{s+=`<path d="M${l[0]} ${l[1]}Q180 ${(l[1]+l[3])/2+24} ${l[2]} ${l[3]}" stroke="${K}" stroke-width="2" fill="none" opacity=".55"/>`;
    for(let i=1;i<6;i++){const t=i/6,x1=(1-t)*(1-t)*l[0]+2*t*(1-t)*180+t*t*l[2],y1=(1-t)*(1-t)*l[1]+2*t*(1-t)*((l[1]+l[3])/2+24)+t*t*l[3];s+=`<circle class="lt" style="animation-delay:${(i+j)*.23%1.4}s" cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="5" fill="${cs[(i+j)%4]}" stroke="${K}" stroke-width="1.5"/>`}});return s}
  if(x===1){return[[148,128,214,146],[112,196,252,222],[84,268,282,296]].map(l=>`<path d="M${l[0]} ${l[1]}Q180 ${(l[1]+l[3])/2+26} ${l[2]} ${l[3]}" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M${l[0]} ${l[1]}Q180 ${(l[1]+l[3])/2+26} ${l[2]} ${l[3]}" stroke="#e94b5a" stroke-width="9" fill="none" stroke-dasharray="10 10" stroke-linecap="butt"/>`).join('')}
  if(x===2){const P=[[168,96],[196,120],[150,150],[214,140],[132,200],[230,186],[178,182],[110,250],[256,240],[190,236],[96,320],[270,312],[150,330],[230,330],[176,276]];
   return P.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="4" fill="#fff" opacity=".9"/>`).join('')+[[62,170,70],[110,265,105],[185,360,140]].map(t=>{const n=Math.max(3,Math.round(t[2]/26)),w=t[2]*2/n;let d='';for(let i=0;i<n;i++){const x1=180+t[2]-w*(i+1);d+=`M${x1+w} ${t[1]}Q${x1+w/2} ${t[1]+16} ${x1} ${t[1]}`}return`<path d="${d}" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`}).join('')}
  return''},
 orn(i,x,y,s){const K=this.K,g=`<g transform="translate(${x} ${y}) scale(${s||1})">`,st=`stroke="${K}" stroke-width="2.6" stroke-linejoin="round"`;const o=[
  `<rect x="-5" y="-21" width="10" height="7" rx="2" fill="#d9b64c" ${st}/><circle r="16" fill="#e94b5a" ${st}/><path d="M-8-6q3-5 8-6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`,
  `<rect x="-5" y="-21" width="10" height="7" rx="2" fill="#bbb" ${st}/><circle r="16" fill="#f4c542" ${st}/><path d="M-15 2q15 8 30 0" stroke="#e94b5a" stroke-width="4" fill="none"/><path d="M-8-7q3-4 7-5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`,
  `<path d="M0-19l5.5 11 12 1.8-8.7 8.5 2 12L0 8.6l-10.8 5.7 2-12-8.7-8.5 12-1.8z" fill="#ffd23f" ${st}/><circle cx="-4" cy="-1" r="1.8" fill="${K}"/><circle cx="4" cy="-1" r="1.8" fill="${K}"/>`,
  `<path d="M-7-18h14v18l8 4c5 3 3 12-4 11l-16-3c-5-1-6-6-4-9z" fill="#e94b5a" ${st}/><rect x="-9" y="-21" width="18" height="8" rx="3" fill="#fff" ${st}/>`,
  `<path d="M4 18V-6a7 7 0 0 0-14 0" stroke="${K}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M4 18V-6a7 7 0 0 0-14 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M4 18V-6a7 7 0 0 0-14 0" stroke="#e94b5a" stroke-width="6" fill="none" stroke-dasharray="5 5"/>`,
  `<rect x="-15" y="-10" width="30" height="26" rx="4" fill="#4aa3ff" ${st}/><rect x="-3" y="-10" width="6" height="26" fill="#ffd23f"/><path d="M0-10c-6-10-16-6-10-1zM0-10c6-10 16-6 10-1z" fill="#ffd23f" ${st}/><rect x="-15" y="-10" width="30" height="26" rx="4" fill="none" ${st}/>`,
  `<path d="M0-18c-10 0-13 8-13 18l-4 8h34l-4-8c0-10-3-18-13-18z" fill="#f4c542" ${st}/><circle cy="12" r="4.5" fill="#d9822b" ${st}/><circle cy="-20" r="3" fill="none" ${st}/>`,
  `<path d="M0-20a7 7 0 0 1 7 7c0 2-1 3-1 4h8c4 0 4 6 0 6h-7l5 14c1 4-4 6-6 2l-6-9-6 9c-2 4-7 2-6-2l5-14h-7c-4 0-4-6 0-6h8c0-1-1-2-1-4a7 7 0 0 1 7-7z" fill="#c8844a" ${st}/><circle cx="-2.5" cy="-14" r="1.4" fill="${K}"/><circle cx="2.5" cy="-14" r="1.4" fill="${K}"/><circle cy="-2" r="1.6" fill="#fff"/><circle cy="4" r="1.6" fill="#fff"/>`,
  `<circle cy="7" r="12" fill="#fff" ${st}/><circle cy="-11" r="9" fill="#fff" ${st}/><circle cx="-3" cy="-12" r="1.5" fill="${K}"/><circle cx="3" cy="-12" r="1.5" fill="${K}"/><path d="M0-9l6 2-6 1z" fill="#ff8f3f"/><path d="M-9-2h18" stroke="#e94b5a" stroke-width="4" stroke-linecap="round"/><circle cy="6" r="1.5" fill="${K}"/><circle cy="12" r="1.5" fill="${K}"/>`,
  `<path d="M0 17C-22 3-20-14-9-15c5 0 8 3 9 6 1-3 4-6 9-6 11 1 13 18-9 32z" fill="#ff5c8a" ${st}/><path d="M-10-7q2-4 6-4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`,
  `<path d="M-8 18v-22c0-10 16-10 16 0v6l5-5c4-4 9 1 5 5l-10 11v5z" fill="#6fd3b5" ${st}/><rect x="-10" y="12" width="20" height="8" rx="3" fill="#fff" ${st}/>`,
  `<rect x="-17" y="-15" width="34" height="31" rx="12" fill="#ffb3c7" ${st}/><circle cx="-6" cy="-1" r="2.6" fill="${K}"/><circle cx="6" cy="-1" r="2.6" fill="${K}"/><path d="M-4 6q4 4 8 0" stroke="${K}" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="-11" cy="5" r="3" fill="#ff6f9c" opacity=".7"/><circle cx="11" cy="5" r="3" fill="#ff6f9c" opacity=".7"/>`][i]||'';
  return g+o+'</g>'},
 ornSvg(i,size){return `<svg viewBox="-24 -24 48 48" width="${size}" height="${size}" aria-hidden="true">${this.orn(i,0,0,1)}</svg>`},
 // 트리 전체: notes=[{o,f}] (이 페이지에 걸 메모들), opt.labels=이름표 표시
 svg(code,notes,opt){opt=opt||{};const a=this.dec(code),K=this.K,col=this.trees[a.t],dk=this.shade(col,.82);
  let s=`<svg viewBox="0 0 360 440" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="크리스마스 트리">`;
  s+=`<ellipse cx="180" cy="402" rx="150" ry="22" fill="#fff" opacity=".92" stroke="${K}" stroke-width="3"/>`;
  s+=`<rect x="160" y="352" width="40" height="46" rx="6" fill="#9a6236" stroke="${K}" stroke-width="4"/>`;
  s+=this.tier(185,360,140,dk)+this.tier(110,265,105,this.shade(col,.91))+this.tier(62,170,70,col);
  s+=this.extra(a.x,col)+this.top(a.p);
  (notes||[]).forEach((n,k)=>{const p=this.slots[k];if(!p)return;
   s+=`<g class="on" data-k="${k}" tabindex="0" role="button" aria-label="${esc(n.f)}님의 메모" style="animation-delay:${(k*.37)%2}s;transform-origin:${p[0]}px ${p[1]-20}px"><path d="M${p[0]} ${p[1]-30}v10" stroke="${K}" stroke-width="2"/>${this.orn(n.o,p[0],p[1],1.05)}`;
   if(opt.labels!==false){const t=[...n.f].slice(0,4).join('')+([...n.f].length>4?'…':'');s+=`<text x="${p[0]}" y="${p[1]+33}" text-anchor="middle" class="nm">${esc(t)}</text>`}
   s+=`<circle cx="${p[0]}" cy="${p[1]}" r="24" fill="transparent"/></g>`});
  return s+'</svg>'}
};
function esc(t){return String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
