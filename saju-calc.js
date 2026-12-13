// 사주 계산 코어 — saju.html과 테스트에서 같이 씀
const ST='갑을병정무기경신임계',STH='甲乙丙丁戊己庚辛壬癸',BR='자축인묘진사오미신유술해',BRH='子丑寅卯辰巳午未申酉戌亥';
const SE=[0,0,1,1,2,2,3,3,4,4],BE=[4,2,0,0,2,1,1,2,3,3,2,4]; // 0木1火2土3金4水
const r=d=>d*Math.PI/180;
function jdUTC(y,m,d,h){if(m<=2){y--;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5+h/24}
function sunLon(jd){const T=(jd-2451545)/36525,L0=280.46646+36000.76983*T+.0003032*T*T,M=357.52911+35999.05029*T-.0001537*T*T,C=(1.914602-.004817*T-.000014*T*T)*Math.sin(r(M))+(.019993-.000101*T)*Math.sin(r(2*M))+.000289*Math.sin(r(3*M)),O=125.04-1934.136*T;return((L0+C-.00569-.00478*Math.sin(r(O)))%360+360)%360}
function jdn(y,m,d){const a=Math.floor((14-m)/12),yy=y+4800-a,mm=m+12*a-3;return d+Math.floor((153*mm+2)/5)+365*yy+Math.floor(yy/4)-Math.floor(yy/100)+Math.floor(yy/400)-32045}
// y,m,d: 양력 날짜, hh,mm: 한국 표준시(KST) 시각 또는 null(모름), adj: 분 단위 보정(예: -30)
function saju(y,m,d,hh,mi,adj){
 const known=hh!=null;let t=known?hh*60+mi+(adj||0):12*60;
 let dt=new Date(Date.UTC(y,m-1,d,0,0)+t*60000); // KST 벽시계 값을 UTC 필드에 담아 다룸
 const Y=dt.getUTCFullYear(),Mo=dt.getUTCMonth()+1,D=dt.getUTCDate(),H=dt.getUTCHours(),Mi=dt.getUTCMinutes();
 const lon=sunLon(jdUTC(Y,Mo,D,H+Mi/60-9)+69/86400); // KST→UTC, ΔT 근사
 const mIdx=Math.floor(((lon-315+360)%360)/30); // 0=인월(입춘~)
 let sy=Y; if(Mo<=2&&mIdx>=10)sy--;
 const ys=((sy-4)%10+10)%10,yb=((sy-4)%12+12)%12;
 const ms=(ys*2+2+mIdx)%10,mb=(mIdx+2)%12;
 let dd=new Date(Date.UTC(Y,Mo-1,D));if(known&&H>=23)dd=new Date(dd.getTime()+864e5); // 자시(23시)부터 다음 날
 const di=((jdn(dd.getUTCFullYear(),dd.getUTCMonth()+1,dd.getUTCDate())+49)%60+60)%60,ds=di%10,db=di%12;
 let hour=null;if(known){const hb=Math.floor((H*60+Mi+60)/120)%12;hour=[(ds*2+hb)%10,hb]}
 return{year:[ys,yb],month:[ms,mb],day:[ds,db],hour,sajuYear:sy,lon}
}
if(typeof module!=='undefined')module.exports={saju,sunLon,jdUTC,jdn,ST,STH,BR,BRH};
// 대운: 성별(m/f)과 연간 음양으로 방향을 정하고, 출생 시점부터 다음(순행)/이전(역행) 절입까지의 날수 ÷ 3 = 대운수
function daewoon(y,m,d,hh,mi,adj,sex){
 const r=saju(y,m,d,hh,mi,adj),known=hh!=null,t=known?hh*60+mi+(adj||0):12*60;
 const dt=new Date(Date.UTC(y,m-1,d,0,0)+t*60000);
 const jd0=jdUTC(dt.getUTCFullYear(),dt.getUTCMonth()+1,dt.getUTCDate(),dt.getUTCHours()+dt.getUTCMinutes()/60-9)+69/86400;
 const fwd=(r.year[0]%2===0)===(sex==='m');
 const seg=j=>Math.floor((((sunLon(j)-15)%360)+360)%360/30),s0=seg(jd0);
 let j=jd0,step=fwd?1/24:-1/24;for(let i=0;i<24*40;i++){j+=step;if(seg(j)!==s0)break}
 let lo=j-step,hi=j;for(let i=0;i<30;i++){const md=(lo+hi)/2;if(seg(md)===s0)lo=md;else hi=md}
 const days=Math.abs(hi-jd0),num=Math.max(1,Math.round(days/3));
 const list=[];for(let k=1;k<=8;k++){const o=fwd?k:-k;list.push({age:num+(k-1)*10,s:((r.month[0]+o)%10+10)%10,b:((r.month[1]+o)%12+12)%12})}
 return{fwd,days,num,list}
}
if(typeof module!=='undefined')module.exports.daewoon=daewoon;
