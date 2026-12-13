// 몽글이 아바타: 코드 4자리(몸 색·표정·소품·배경) → SVG
const AV={
 body:['#ffb3c7','#9be7c4','#ffd23f','#9db4ff','#c3a6e8','#ffb562','#a8dadc','#f2a541','#e6e6ee','#7ad3c0','#ff8f6b','#d7c4a3'],
 bg:['#fff0f4','#eafaf3','#fff8dc','#eef1ff','#f5eeff','#fff1e3','#e8f6f6','#f2f2f5','#1c1714','#3f51b5','#ff5c8a','#1f8a8a'],
 faces:['방긋','윙크','반짝','졸림','부끄','멍'],
 items:['없음','리본','왕관','안경','모자','꽃','헤드폰','고양이귀'],
 bgs:['분홍','민트','노랑','하늘','보라','살구','청록','회색','먹색','남색','진분홍','초록'],
 enc(a){return [a.b,a.f,a.i,a.g].map(n=>(n|0).toString(36)).join('')},
 dec(c){c=String(c||'');const v=c.split('').map(x=>parseInt(x,36));if(c.length!==4||v.some(isNaN))return{b:0,f:0,i:0,g:0};return{b:v[0]%this.body.length,f:v[1]%this.faces.length,i:v[2]%this.items.length,g:v[3]%this.bg.length}},
 ok(c){return /^[0-9a-z]{4}$/.test(String(c||''))},
 svg(code,size){const a=this.dec(code),B=this.body[a.b],G=this.bg[a.g],K='#2b1a17',s=size||120;
  const eyes=[
   `<circle cx="72" cy="78" r="6" fill="${K}"/><circle cx="108" cy="78" r="6" fill="${K}"/>`,
   `<circle cx="72" cy="78" r="6" fill="${K}"/><path d="M100 78h16" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`,
   `<path d="M72 70l2.5 6 6 2-6 2-2.5 6-2.5-6-6-2 6-2z M108 70l2.5 6 6 2-6 2-2.5 6-2.5-6-6-2 6-2z" fill="${K}"/>`,
   `<path d="M64 79q8 5 16 0M100 79q8 5 16 0" stroke="${K}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
   `<path d="M64 78q8-7 16 0M100 78q8-7 16 0" stroke="${K}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
   `<circle cx="72" cy="78" r="3" fill="${K}"/><circle cx="108" cy="78" r="3" fill="${K}"/>`][a.f];
  const mouth=[`<path d="M80 94q10 10 20 0" stroke="${K}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,`<path d="M80 94q10 10 20 0" stroke="${K}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,`<path d="M78 92q12 16 24 0z" fill="${K}"/>`,`<ellipse cx="90" cy="98" rx="5" ry="4" fill="${K}"/>`,`<path d="M84 96q6 5 12 0" stroke="${K}" stroke-width="4" fill="none" stroke-linecap="round"/>`,`<path d="M82 98h16" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>`][a.f];
  const blush=a.f===4?`<ellipse cx="60" cy="92" rx="10" ry="6" fill="#ff6f9c" opacity=".7"/><ellipse cx="120" cy="92" rx="10" ry="6" fill="#ff6f9c" opacity=".7"/>`:`<circle cx="58" cy="92" r="8" fill="#ff6f9c" opacity=".45"/><circle cx="122" cy="92" r="8" fill="#ff6f9c" opacity=".45"/>`;
  const item=['',
   `<path d="M90 40l-22-12v24zM90 40l22-12v24z" fill="#ff5c8a" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><circle cx="90" cy="40" r="7" fill="#ff5c8a" stroke="${K}" stroke-width="4"/>`,
   `<path d="M62 46l8-24 12 14 8-18 8 18 12-14 8 24z" fill="#ffd23f" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><circle cx="90" cy="34" r="3.5" fill="#ff5c8a"/>`,
   `<circle cx="72" cy="78" r="14" fill="rgba(255,255,255,.35)" stroke="${K}" stroke-width="4"/><circle cx="108" cy="78" r="14" fill="rgba(255,255,255,.35)" stroke="${K}" stroke-width="4"/><path d="M86 78h8" stroke="${K}" stroke-width="4"/>`,
   `<path d="M52 52q38-36 76 0z" fill="#3f51b5" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M118 50q22 0 26 8" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
   `<g transform="translate(124 46)"><circle r="7" fill="#fff" stroke="${K}" stroke-width="3" transform="translate(0 -9)"/><circle r="7" fill="#fff" stroke="${K}" stroke-width="3" transform="translate(9 0)"/><circle r="7" fill="#fff" stroke="${K}" stroke-width="3" transform="translate(0 9)"/><circle r="7" fill="#fff" stroke="${K}" stroke-width="3" transform="translate(-9 0)"/><circle r="6" fill="#ffd23f" stroke="${K}" stroke-width="3"/></g>`,
   `<path d="M40 86q0-58 50-58t50 58" stroke="${K}" stroke-width="7" fill="none"/><rect x="30" y="76" width="18" height="28" rx="8" fill="#ff5c8a" stroke="${K}" stroke-width="4"/><rect x="132" y="76" width="18" height="28" rx="8" fill="#ff5c8a" stroke="${K}" stroke-width="4"/>`,
   `<path d="M52 52l6-26 20 18zM128 52l-6-26-20 18z" fill="${B}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M60 46l3-12 8 8zM120 46l-3-12-8 8z" fill="#ff9ab8"/>`][a.i];
  const back=a.i===7?item:'',front=a.i===7?'':item;
  return `<svg viewBox="0 0 180 160" width="${s}" height="${s*160/180}" role="img" aria-label="몽글이 캐릭터"><rect width="180" height="160" rx="28" fill="${G}"/>${back}<rect x="34" y="40" width="112" height="92" rx="40" fill="${B}" stroke="${K}" stroke-width="5"/><ellipse cx="62" cy="56" rx="11" ry="6" fill="#fff" opacity=".55"/>${blush}${eyes}${mouth}${front}</svg>`}
};
