/* KhutruPay Jyotish calculation core. All angles in degrees; times in UTC milliseconds.
   Astronomy Engine (MIT), Lahiri mean offset with IAU 2006 precession and nutation,
   mean lunar node polynomial, whole-sign houses, traditional rule-based Jyotish. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory;else root.KPAstro=factory(root.Astronomy,root.KPBS)})(typeof globalThis!=='undefined'?globalThis:this,function(A,BS){
'use strict';
const DAY=86400000,YEAR=365.2425*DAY,R=Math.PI/180,NAK=40/3;
const NAMES=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const DASHA=['Ketu','Venus','Sun','Moon','Mars','Rahu','Jupiter','Saturn','Mercury'],YEARS={Ketu:7,Venus:20,Sun:6,Moon:10,Mars:7,Rahu:18,Jupiter:16,Saturn:19,Mercury:17};
const LORDS=['Mars','Venus','Mercury','Moon','Sun','Mercury','Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];
const EXALT={Sun:0,Moon:1,Mars:9,Mercury:5,Jupiter:3,Venus:11,Saturn:6};
const FRIENDS={
 Sun:['Moon','Mars','Jupiter'],Moon:['Sun','Mercury'],Mars:['Sun','Moon','Jupiter'],Mercury:['Sun','Venus'],Jupiter:['Sun','Moon','Mars'],Venus:['Mercury','Saturn'],Saturn:['Mercury','Venus']
};
const ENEMIES={Sun:['Venus','Saturn'],Moon:[],Mars:['Mercury'],Mercury:['Moon'],Jupiter:['Mercury','Venus'],Venus:['Sun','Moon'],Saturn:['Sun','Moon','Mars']};
const norm=x=>((x%360)+360)%360,sign=x=>Math.min(11,Math.floor(norm(x)/30)),sep=(a,b)=>Math.abs(((a-b+540)%360)-180),dist=(a,b)=>((b-a+12)%12)+1;
const angleDiff=(a,b)=>((a-b+540)%360)-180;
const asDate=x=>new Date(x);
const gregorian=(y,m,d)=>{let x=Date.UTC(y,m-1,d);let dt=asDate(x);if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d)throw Error('date');return x};
const anchor=Date.UTC(1943,3,14);
const bsTotals=(BS||[]).map(r=>r.reduce((a,b)=>a+b,0));
function bsToAd(y,m,d){if(!BS||y<2000||y>=2000+BS.length||m<1||m>12||d<1||d>BS[y-2000][m-1])throw Error('bs');let off=bsTotals.slice(0,y-2000).reduce((a,b)=>a+b,0)+BS[y-2000].slice(0,m-1).reduce((a,b)=>a+b,0)+d-1;const dt=asDate(anchor+off*DAY);return [dt.getUTCFullYear(),dt.getUTCMonth()+1,dt.getUTCDate()]}
function adToBs(y,m,d){let off=Math.round((gregorian(y,m,d)-anchor)/DAY);if(off<0||!BS)return null;let i=0;while(i<BS.length&&off>=bsTotals[i])off-=bsTotals[i++];if(i>=BS.length)return null;let j=0;while(off>=BS[i][j])off-=BS[i][j++];return [2000+i,j+1,off+1]}
function monthLength(cal,y,m){if(m<1||m>12)return 0;if(cal==='bs')return BS?.[y-2000]?.[m-1]||0;return new Date(Date.UTC(y,m,0)).getUTCDate()}
// Resolve civil wall clock with historical IANA offsets. Return zero, one or two UTC candidates.
// Using the zone's actual offset, not a guessed modern offset; DST gaps and overlaps are explicit.
function resolveLocal(y,m,d,h,min,sec,zone){
 const wall=gregorian(y,m,d)+((h*60+min)*60+sec)*1000;
 if(!zone||!Number.isInteger(h)||h<0||h>23||min<0||min>59||sec<0||sec>59)throw Error('time');
 const offsets=new Set();for(let i=-3;i<=3;i++)offsets.add(zone.utcOffset(wall+i*DAY));
 return [...offsets].map(o=>Math.round(wall+o*60000)).filter(t=>Math.abs(t-zone.utcOffset(t)*60000-wall)<1000).sort((a,b)=>a-b).filter((v,i,a)=>!i||v!==a[i-1]);
}
function ayanParts(time){
 const t=A.MakeTime(asDate(time)),T=t.tt/36525,et=A.e_tilt(t);
 const mean=23.857092+(5028.796195*T+1.1054348*T*T+0.00007964*T**3-0.000023857*T**4-0.0000000383*T**5)/3600;
 return {t,T,et,mean,trueAyan:mean+et.dpsi/3600};
}
function lon(name,time,p=ayanParts(time)){
 if(name==='Rahu'||name==='Ketu'){
  const T=p.T,node=125.0445479-1934.1362891*T+0.0020754*T*T+T**3/467441-T**4/60616000;
  return norm(node-p.mean+(name==='Ketu'?180:0));
 }
 return norm(A.Ecliptic(A.GeoVector(name,p.t,true)).elon-p.trueAyan);
}
function pos(time,withSpeed=true){const p=ayanParts(time),delta=0.02*DAY,prior=withSpeed?ayanParts(time-delta):null,after=withSpeed?ayanParts(time+delta):null;
 return NAMES.map(name=>{const l=lon(name,time,p),speed=withSpeed?angleDiff(lon(name,time+delta,after),lon(name,time-delta,prior))/.04:null;return {name,lon:l,sign:sign(l),degree:norm(l)%30,speed,retro:speed!==null&&speed<0,nak:Math.floor(l/NAK),pada:Math.min(4,1+Math.floor((l%NAK)/(NAK/4)))}})
}
function ascendant(time,lat,lonDeg){if(!Number.isFinite(lat)||Math.abs(lat)>=90||!Number.isFinite(lonDeg)||Math.abs(lonDeg)>180)throw Error('coordinates');
 const p=ayanParts(time),theta=(A.SiderealTime(p.t)*15+lonDeg)*R,eps=p.et.tobl*R,asc=norm(Math.atan2(-Math.cos(theta),Math.sin(theta)*Math.cos(eps)+Math.tan(lat*R)*Math.sin(eps))/R+180-p.trueAyan);
 return {lon:asc,sign:sign(asc),degree:asc%30};
}
function dignity(name,s){if(!Object.hasOwn(EXALT,name))return 'node';if(s===EXALT[name])return 'exalted';if(s===(EXALT[name]+6)%12)return 'debilitated';if(LORDS[s]===name)return 'own';if(FRIENDS[name]?.includes(LORDS[s]))return 'friend';if(ENEMIES[name]?.includes(LORDS[s]))return 'enemy';return 'neutral'}
function d9(l){return Math.floor(norm(l)*9/30)%12}
function d10(l){let s=sign(l);return (s+(s%2?8:0)+Math.floor((norm(l)%30)/3))%12}
const panchang=(sun,moon)=>{const diff=norm(moon-sun),tithi=Math.floor(diff/12),k=Math.floor(diff/6);return {tithi,paksha:tithi<15?0:1,tithiNo:tithi%15+1,karana:k===0?0:k>=57?k-49:1+(k-1)%7,yoga:Math.floor(norm(sun+moon)/NAK),nak:Math.floor(moon/NAK),pada:1+Math.floor((moon%NAK)/(NAK/4)),elongation:diff}};
function aspects(planet){if(['Rahu','Ketu'].includes(planet.name))return [];return [...({Mars:[4,7,8],Jupiter:[5,7,9],Saturn:[3,7,10]}[planet.name]||[7])].map(n=>(planet.sign+n-1)%12)}
function compute(input){
 const time=input.utc,planet=pos(time),by=Object.fromEntries(planet.map(p=>[p.name,p])),asc=input.unknown?null:ascendant(time,input.lat,input.lon),moon=by.Moon;
 for(const p of planet){
  p.house=asc?dist(asc.sign,p.sign):null;p.moonHouse=dist(moon.sign,p.sign);p.dignity=dignity(p.name,p.sign);
  p.aspectSigns=aspects(p);p.aspectedHouses=asc?p.aspectSigns.map(s=>dist(asc.sign,s)):[];p.conjunctions=planet.filter(q=>q!==p&&q.sign===p.sign).map(q=>({name:q.name,angle:sep(p.lon,q.lon)}));
 }
 const pc=panchang(by.Sun.lon,moon.lon),p=ayanParts(time);
 let lastSunrise=null;
 try{lastSunrise=A.SearchRiseSet(A.Body.Sun,new A.Observer(input.lat,input.lon,0),+1,asDate(time),-2)?.date.getTime()??null}catch{}
 const houses=asc?Array.from({length:12},(_,i)=>{const s=(asc.sign+i)%12;return {n:i+1,sign:s,lord:LORDS[s],planets:planet.filter(p=>p.sign===s).map(p=>p.name),aspects:planet.filter(p=>p.aspectSigns.includes(s)).map(p=>p.name)}}):[];
 const charts=asc?[
 {id:'d1',asc:asc.sign,items:planet.map(p=>({name:p.name,sign:p.sign}))},
 {id:'moon',asc:moon.sign,items:planet.map(p=>({name:p.name,sign:p.sign}))},
 {id:'d9',asc:d9(asc.lon),items:planet.map(p=>({name:p.name,sign:d9(p.lon)}))},
 {id:'d10',asc:d10(asc.lon),items:planet.map(p=>({name:p.name,sign:d10(p.lon)}))}
 ]:[{id:'moon',asc:moon.sign,items:planet.map(p=>({name:p.name,sign:p.sign}))}];
 return {input,planet,by,asc,moon,pc,ayan:p.mean,lastSunrise,houses,charts,dashas:dashas(time,moon.lon),yogas:yogas(planet,asc)};
}
function split(parent){let start=parent.start,i=DASHA.indexOf(parent.lord),duration=parent.end-parent.start;
 return Array.from({length:9},(_,j)=>{const lord=DASHA[(i+j)%9],end=j===8?parent.end:start+duration*YEARS[lord]/120,o={lord,start,end};start=end;return o})}
function dashas(birth,moon){let i=Math.floor(norm(moon)/NAK)%9,lord=DASHA[i],fraction=(norm(moon)%NAK)/NAK;
 let start=birth-fraction*YEARS[lord]*YEAR,out=[];
 while(start<birth+120*YEAR&&out.length<20){lord=DASHA[i%9];const end=start+YEARS[lord]*YEAR;out.push({lord,start,end});start=end;i++}
 return out
}
function activeDasha(dashas,date){let md=dashas.findIndex(x=>date>=x.start&&date<x.end);if(md<0)return null;let ad=split(dashas[md]),ai=ad.findIndex(x=>date>=x.start&&date<x.end),pd=split(ad[ai]),pi=pd.findIndex(x=>date>=x.start&&date<x.end);return {md,ai,pi,maha:dashas[md],antara:ad[ai],pratyantara:pd[pi]}}
function yogas(planet,asc){
 const p=Object.fromEntries(planet.map(x=>[x.name,x])),kendra=[1,4,7,10],trikona=[1,5,9],out=[],entry=(id,found,detail=[],note='')=>out.push({id,found,detail,note});
 entry('gajakesari',kendra.includes(dist(p.Moon.sign,p.Jupiter.sign)),['Moon','Jupiter']);
 entry('budhaditya',p.Sun.sign===p.Mercury.sign,['Sun','Mercury']);
 const mah=[['ruchaka','Mars'],['bhadra','Mercury'],['hamsa','Jupiter'],['malavya','Venus'],['shasha','Saturn']];
 for(const [id,n] of mah)entry(id,asc?(['exalted','own'].includes(p[n].dignity)&&kendra.includes(p[n].house)):null,[n]);
 function houseLords(ns){return [...new Set(ns.map(n=>LORDS[(asc.sign+n-1)%12]))]}
 function linked(a,b){return p[a].sign===p[b].sign||dist(p[a].sign,p[b].sign)===7}
 if(asc){
  const raj=[],dhan=[];
  for(const a of houseLords(kendra))for(const b of houseLords(trikona))if(a!==b&&linked(a,b))raj.push(a+'+'+b);
  for(const a of houseLords([2,11]))for(const b of houseLords([5,9]))if(a!==b&&linked(a,b))dhan.push(a+'+'+b);
  // Single lord of both non-Lagna kendra and trine (yogakaraka) is included separately.
  const yk=houseLords([4,7,10]).filter(n=>houseLords([5,9]).includes(n));entry('raj',!!(raj.length||yk.length),[...new Set([...raj,...yk])]);entry('dhan',dhan.length>0,[...new Set(dhan)]);
 }else{entry('raj',null);entry('dhan',null)}
 const mangal=[['asc',asc?.sign],['moon',p.Moon.sign],['venus',p.Venus.sign]].filter(x=>x[1]!=null).filter(x=>[1,2,4,7,8,12].includes(dist(x[1],p.Mars.sign))).map(x=>x[0]);
 entry('mangal',mangal.length>0?true:asc?false:null,mangal);
 const angles=NAMES.slice(0,7).map(n=>norm(p[n].lon-p.Rahu.lon));
 entry('kaalsarp',angles.every(a=>a<=180)||angles.every(a=>a>=180)||angles.every(a=>a<1e-8||a>=180),['Rahu','Ketu']);
 entry('pitru',p.Sun.sign===p.Rahu.sign||p.Sun.sign===p.Ketu.sign,[p.Sun.sign===p.Rahu.sign?'Rahu':p.Sun.sign===p.Ketu.sign?'Ketu':'Sun']);
 return out
}
function sadeSati(sat,moon){const d=(sat-moon+12)%12;return d===11?1:d===0?2:d===1?3:0}
function transits(time,birth){const planets=pos(time);for(const p of planets){p.house=birth.asc?dist(birth.asc.sign,p.sign):null;p.moonHouse=dist(birth.moon.sign,p.sign)}
 return {planets,sade:sadeSati(planets.find(p=>p.name==='Saturn').sign,birth.moon.sign)}
}
function transitEvents(start,days,names){
 const end=start+days*DAY,step=(days<=1?1/12:days<=31?1/4:1/2)*DAY,events=[];
 for(const name of names){let prevT=start,oldSign=sign(lon(name,start));
  for(let t=Math.min(end,start+step);prevT<end;t=Math.min(end,t+step)){
   const next=sign(lon(name,t));if(next!==oldSign){let a=prevT,b=t;for(let k=0;k<18&&b-a>60000;k++){const m=(a+b)/2;if(sign(lon(name,m))===oldSign)a=m;else b=m}
    events.push({name,at:b,from:oldSign,to:next});oldSign=next}
   prevT=t;
  }
 }
 return events.sort((a,b)=>a.at-b.at)
}
return {DAY,YEAR,NAK,NAMES,DASHA,YEARS,LORDS,sign,norm,sep,dist,bsToAd,adToBs,monthLength,gregorian,resolveLocal,ayanParts,lon,pos,ascendant,d9,d10,panchang,dignity,compute,split,dashas,activeDasha,yogas,sadeSati,transits,transitEvents};
});
