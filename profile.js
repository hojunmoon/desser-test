// 내 몽글 카드: 이 기기에만 저장되는 프로필(결과 모음, 연속 참여)
const MP={
 K:'mongle_profile',
 get(){try{return JSON.parse(localStorage.getItem(this.K)||'{}')||{}}catch(e){return{}}},
 set(p){try{localStorage.setItem(this.K,JSON.stringify(p))}catch(e){}},
 rec(key,label,value){const p=this.get();p.r=p.r||{};p.r[key]={l:label,v:value,t:Date.now()};this.set(p)},
 day(){const k=new Date(Date.now()+9*3600e3);return k.toISOString().slice(0,10).replace(/-/g,'')},
 streak(game){const p=this.get(),d=this.day();p.s=p.s||{};const s=p.s[game]||{last:'',n:0,best:0};
  if(s.last===d)return s.n;
  const y=new Date(Date.now()+9*3600e3-864e5).toISOString().slice(0,10).replace(/-/g,'');
  s.n=s.last===y?s.n+1:1;s.last=d;s.best=Math.max(s.best||0,s.n);p.s[game]=s;this.set(p);return s.n}
};
