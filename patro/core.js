/* KhutruPay Patro: astronomical daily almanac + carefully labelled civil event layer.
   Reuses the already installed KPAstro, Astronomy Engine and IANA time zones.
   All public functions take a UTC civil-date key (midnight UTC), never the device's
   local timezone. Nepal sunrise/sunset are calculated for the selected city. */
(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory;
 else root.KPPatro=factory(root.KPAstro,root.Astronomy,root.moment,root.KPPatroData);
})(typeof globalThis!=='undefined'?globalThis:this,function(K,A,M,D){
'use strict';
const DAY=K.DAY, HOUR=3600000, zone=M.tz.zone('Asia/Kathmandu');
const ad=t=>{const x=new Date(t);return [x.getUTCFullYear(),x.getUTCMonth()+1,x.getUTCDate()]};
const key=(y,m,d)=>K.gregorian(y,m,d);
const fromBS=(y,m,d)=>key(...K.bsToAd(y,m,d));
const min=fromBS(2000,1,1),max=fromBS(2090,12,K.monthLength('bs',2090,12));
const bs=t=>K.adToBs(...ad(t));
const iso=t=>{const a=ad(t);return a.map((x,i)=>String(x).padStart(i?2:4,'0')).join('-')};
const parse=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s))throw Error('Invalid date');return key(...s.split('-').map(Number))};
const now=()=>{const today=M.tz(Date.now(),'Asia/Kathmandu');return key(today.year(),today.month()+1,today.date())};
const locations=[
 {id:'ktm',ne:'काठमाडौँ',en:'Kathmandu',lat:27.7172,lon:85.3240},
 {id:'lalitpur',ne:'ललितपुर',en:'Lalitpur',lat:27.6667,lon:85.3167},
 {id:'pokhara',ne:'पोखरा',en:'Pokhara',lat:28.2096,lon:83.9856},
 {id:'biratnagar',ne:'विराटनगर',en:'Biratnagar',lat:26.4525,lon:87.2718},
 {id:'janakpur',ne:'जनकपुर',en:'Janakpur',lat:26.7288,lon:85.9263},
 {id:'birgunj',ne:'वीरगञ्ज',en:'Birgunj',lat:27.0104,lon:84.8796},
 {id:'butwal',ne:'बुटवल',en:'Butwal',lat:27.7006,lon:83.4484},
 {id:'nepalgunj',ne:'नेपालगञ्ज',en:'Nepalgunj',lat:28.05,lon:81.6167},
 {id:'dhangadhi',ne:'धनगढी',en:'Dhangadhi',lat:28.7010,lon:80.5750},
 {id:'surkhet',ne:'सुर्खेत',en:'Surkhet',lat:28.6019,lon:81.6339},
 {id:'dharan',ne:'धरान',en:'Dharan',lat:26.8144,lon:87.2797},
 {id:'jumla',ne:'जुम्ला',en:'Jumla',lat:29.2747,lon:82.1838}
];
const location=id=>locations.find(x=>x.id===id)||locations[0];
const eclipseCache=new Map(),phases=new Map(),sunCache=new Map(),dayCache=new Map(),eventCache=new Map(),lunations=[];
const limit=(map,k,v,n)=>{if(map.size>=n)map.delete(map.keys().next().value);map.set(k,v);return v};
function localMid(t){const [y,m,d]=ad(t);return K.resolveLocal(y,m,d,0,0,0,zone)[0]}
function dayKey(t){const local=M.tz(t,'Asia/Kathmandu');return key(local.year(),local.month()+1,local.date())}
function phase(t){t=Math.round(t);if(phases.has(t))return phases.get(t);const p=K.ayanParts(t),sun=K.lon('Sun',t,p),moon=K.lon('Moon',t,p);return limit(phases,t,{...K.panchang(sun,moon),sun,moon,moonSign:K.sign(moon),sunSign:K.sign(sun)},22000)}
function solar(t,loc=locations[0]){const id=loc.id+'|'+t;if(sunCache.has(id))return sunCache.get(id);const start=localMid(t),end=localMid(t+DAY),obs=new A.Observer(loc.lat,loc.lon,0);
 const find=(body,dir)=>{const hit=A.SearchRiseSet(body,obs,dir,new Date(start),1.1);const at=hit?.date.getTime();return Number.isFinite(at)&&at<end?at:null};
 const rise=find(A.Body.Sun,1),set=find(A.Body.Sun,-1);if(!rise||!set)throw Error('Solar event unavailable');
 return limit(sunCache,id,{start,end,rise,set,noon:(rise+set)/2},850)}
function moonRiseSet(t,loc){const s=solar(t,loc),obs=new A.Observer(loc.lat,loc.lon,0);const find=dir=>{const hit=A.SearchRiseSet(A.Body.Moon,obs,dir,new Date(s.start),1.1);const at=hit?.date.getTime();return at&&at<s.end?at:null};return {moonrise:find(1),moonset:find(-1)}}
// Find transitions at approximately 1-second resolution, including skipped and repeated tithis.
const idx=(p,field)=>field==='karanaHalf'?Math.floor(p.elongation/6):p[field];
function segments(start,end,field){
 let a=start,val=idx(phase(a),field),begin=start,out=[];
 const step=3*HOUR;
 while(a<end){let b=Math.min(a+step,end);const after=idx(phase(b),field);
  if(after!==val){let lo=a,hi=b;while(hi-lo>1000){const m=Math.floor((lo+hi)/2);if(idx(phase(m),field)===val)lo=m;else hi=m}
   out.push({value:val,start:begin,end:hi});begin=hi;val=idx(phase(hi),field);a=hi;
  }else a=b;
 }
 if(begin<end)out.push({value:val,start:begin,end});return out;
}
function moonMonth(t){
 for(const item of lunations)if(t>=item.start&&t<item.end)return item;
 const start=A.SearchMoonPhase(0,new Date(t+1000),-35)?.date.getTime();
 if(!Number.isFinite(start))throw Error('New moon unavailable');
 const end=A.SearchMoonPhase(0,new Date(start+DAY),35)?.date.getTime();
 if(!Number.isFinite(end))throw Error('New moon unavailable');
 const a=phase(start+60000).sunSign,b=phase(end-60000).sunSign,delta=(b-a+12)%12;
 const item={start,end,month:delta===0?a:(b+11)%12,adhik:delta===0,kshaya:delta===2};
 lunations.push(item);if(lunations.length>180)lunations.shift();return item;
}
function calendarDay(t,loc=locations[0]){
 const id=loc.id+'|'+t;if(dayCache.has(id))return dayCache.get(id);
 const s=solar(t,loc),next=solar(t+DAY,loc).rise,p=phase(s.rise),lm=moonMonth(s.rise),tithis=segments(s.rise,next,'tithi');
 const item={key:t,ad:ad(t),bs:bs(t),weekday:new Date(t).getUTCDay(),...s,nextRise:next,night:(s.set+next)/2,p,lm,tithis};
 return limit(dayCache,id,item,850);
}
function karana(half){return half===0?0:half>=57?half-49:1+(half-1)%7}
const RAHU=[7,1,6,4,5,3,2],YAMA=[4,3,2,1,0,6,5],GULIKA=[6,5,4,3,2,1,0];
function detail(t,loc=locations[0]){
 const d=calendarDay(t,loc),end=d.nextRise,make=field=>segments(d.rise,end+2*DAY,field).filter(s=>s.start<end).map(s=>({...s,value:field==='karanaHalf'?karana(s.value):s.value}));
 const length=d.set-d.rise,part=length/8,span=i=>[d.rise+i*part,d.rise+(i+1)*part],muhurta=length/15;
 return {...d,...moonRiseSet(t,loc),transitions:{tithi:make('tithi'),nak:make('nak'),yoga:make('yoga'),karana:make('karanaHalf'),moonSign:make('moonSign')},
 windows:{rahu:span(RAHU[d.weekday]),yama:span(YAMA[d.weekday]),gulika:span(GULIKA[d.weekday]),abhijit:[d.noon-muhurta/2,d.noon+muhurta/2],brahma:[d.rise-96*60000,d.rise-48*60000],pradosh:[d.set,d.set+144*60000]}};
}
const pubByDate=new Map(),pubByYear=new Map();
function normalizePublished(records){
 for(const x of records){
  if(!D.catalog[x.id])continue;let t;
  try{t=Array.isArray(x.date)?fromBS(...x.date):parse(x.date)}catch{continue}
  if(t<min||t>max)continue;
  const y=bs(t)?.[0];if(!x.custom&&y!==x.y)continue;
  if(x.custom){for(const [k,entries] of pubByDate){if(bs(k)?.[0]===y)pubByDate.set(k,entries.filter(e=>e.id!==x.id))}}
  const list=pubByDate.get(t)||[],prior=list.find(e=>e.id===x.id);
  if(prior){if(x.time||prior.scope==='observance'){Object.assign(prior,x,{key:t,scope:prior.scope!=='observance'?prior.scope:x.scope})}}
  else list.push({...x,key:t});
  pubByDate.set(t,list);if(!pubByYear.has(y))pubByYear.set(y,new Set());pubByYear.get(y).add(x.id);
 }
}
normalizePublished(D.published);
function isPublished(t,id){return pubByYear.get(bs(t)?.[0])?.has(id)||false}
const recurring=[
 {id:'purnima',t:14,at:'dawn'},{id:'amavasya',t:29,at:'dawn'},
 {id:'ekadashi',t:10,at:'dawn'},{id:'ekadashi',t:25,at:'dawn'},
 {id:'pradosh',t:12,at:'sunset'},{id:'pradosh',t:27,at:'sunset'},
 {id:'masik-shiva',t:28,at:'night'},{id:'vinayaka',t:3,at:'noon'},{id:'sankashti',t:18,at:'night'},
 {id:'ashtami',t:7,at:'dawn'},{id:'ashtami',t:22,at:'dawn'}
];
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return key(y,Math.floor(n/31),n%31+1)}
let hijri;try{hijri=new Intl.DateTimeFormat('en-u-ca-islamic-civil-nu-latn',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'})}catch{}
function hijriDate(t){if(!hijri)return null;const p=Object.fromEntries(hijri.formatToParts(new Date(t)).map(x=>[x.type,x.value]));return [+p.year,+p.month,+p.day]}
function mk(id,status,key,extra={}){const base=D.catalog[id];return base?{...base,status,key,...extra}:null}
const clock=t=>M.tz(t,'Asia/Kathmandu').format('HH:mm');
const kindName={partial:['आंशिक','Partial'],total:['पूर्ण','Total'],annular:['वलयाकार','Annular'],penumbral:['उपच्छाया','Penumbral']};
function eclipses(y,loc){
 const cache=loc.id+'|'+y;if(eclipseCache.has(cache))return eclipseCache.get(cache);
 const start=key(y,1,1)-2*DAY,end=key(y+1,1,1)+2*DAY,obs=new A.Observer(loc.lat,loc.lon,0),out=[];
 const alt=t=>{const eq=A.Equator(A.Body.Moon,new Date(t),obs,true,true);return A.Horizon(new Date(t),obs,eq.ra,eq.dec,'normal').altitude};
 try{
  let e=A.SearchLunarEclipse(new Date(start));
  while(e&&e.peak.date.getTime()<end){
   const peak=e.peak.date.getTime(),span=e.sd_penum*60000,kind=kindName[e.kind]||[e.kind,e.kind];let visible=false,umbral=false;
   for(let t=peak-span;t<=peak+span;t+=10*60000){if(alt(t)>0){visible=true;if(e.sd_partial>0&&Math.abs(t-peak)<=e.sd_partial*60000)umbral=true}}
   const k=dayKey(peak);
   if(ad(k)[0]===y)out.push({id:'lunar-eclipse',key:k,kindNe:kind[0],kindEn:kind[1],time:clock(peak),noteNe:'विश्वव्यापी अधिकतम ग्रहणको नेपाल समय। '+(visible?(umbral?'छानिएको स्थानमा आंशिक वा पूर्ण चरण देखिने सम्भावना छ।':'उपच्छाया चरण मात्र देखिने सम्भावना।'):'छानिएको स्थानमा चन्द्रमा क्षितिजमुनि रहने अनुमान।')+' दृश्यता क्षितिज र मौसममा निर्भर हुन्छ।',noteEn:'Global eclipse maximum in Nepal time. '+(visible?(umbral?'Some umbral phase is above the approximate local horizon.':'Only penumbral visibility is estimated at this location.'):'The Moon is estimated to be below the horizon here.')+' Local visibility depends on horizon and weather.'});
   e=A.NextLunarEclipse(e.peak);
  }
  let s=A.SearchLocalSolarEclipse(new Date(start),obs);
  while(s&&s.peak.time.date.getTime()<end){
   const peak=s.peak.time.date.getTime(),k=dayKey(peak),kind=kindName[s.kind]||[s.kind,s.kind];
   if(ad(k)[0]===y)out.push({id:'solar-eclipse',key:k,kindNe:kind[0],kindEn:kind[1],time:clock(peak),noteNe:'स्थानीय अधिकतम ग्रहण। आंशिक सम्पर्क: '+clock(s.partial_begin.time.date.getTime())+' – '+clock(s.partial_end.time.date.getTime())+'।',noteEn:'Local eclipse maximum. Partial contacts: '+clock(s.partial_begin.time.date.getTime())+' – '+clock(s.partial_end.time.date.getTime())+'.'});
   s=A.NextLocalSolarEclipse(s.peak.time,obs);
  }
 }catch(err){console.warn('Eclipse lookup unavailable',err)}
 return limit(eclipseCache,cache,out,48);
}
function fixedEvents(d,loc){const out=[],add=(id,status='rule',extra={})=>{if(!isPublished(d.key,id)){const e=mk(id,status,d.key,extra);if(e)out.push(e)}};
 const [y,m,dd]=d.ad,B=d.bs;if(!B)return out;
 for(const f of D.fixed){const date=f.cal==='bs'?B:d.ad;if(date[1]===f.m&&date[2]===f.d&&y>=f.from)add(f.id)}
 if(B[2]===1)add('sankranti');
 if(phase(d.start).sunSign!==phase(d.end).sunSign){const seg=segments(d.start,d.end,'sunSign');if(seg.length>1)add('solar-ingress','astronomy',{time:clock(seg[1].start),noteNe:'सूर्यको लाहिडी राशि प्रवेशको गणना। वि.सं. गतेको सुरुवातसँग समय उस्तै नहुन सक्छ।',noteEn:'Calculated Lahiri sidereal sign ingress; the exact time may differ from the civil BS month boundary.'})}
 for(const e of eclipses(y,loc)){if(e.key===d.key){const base=mk(e.id,'astronomy',d.key,e);if(base)out.push({...base,ne:e.kindNe+' '+base.ne,en:e.kindEn+' '+base.en})}}

 if(d.weekday===6)add('sat','rule',{scope:'weekly'});
 if(d.weekday===1){add('shiva-monday','rule');if(B[1]===4)add('shiva-shravan','rule')}
 if(d.key===easter(y))add('easter');if(d.key===easter(y)-2*DAY)add('goodfriday');
 if(m===5&&dd>=8&&dd<=14&&d.weekday===0)add('mothers-world');if(m===6&&dd>=15&&dd<=21&&d.weekday===0)add('fathers-world');
 const hij=hijriDate(d.key);if(hij){for(const [id,hm,hd] of [['ramadan',9,1],['eid',10,1],['eid-adha',12,10],['milad',3,12]])if(hij[1]===hm&&hij[2]===hd)add(id,'estimate',{noteNe:'चन्द्रदर्शन र सरकारी घोषणाअनुसार मिति फरक पर्न सक्छ।',noteEn:'Tabular Hijri estimate; moon sighting and official announcements can change the date.'})}
 if(!d.lm.adhik&&d.lm.month===4&&d.p.tithi>=15)add('pitri','estimate');
 if(!d.lm.adhik&&d.lm.month===5&&d.p.tithi<9)add('navaratri','estimate');
 return out;
}
function range(start,end,loc=locations[0]){
 if(end<start||start<min||end>max||end-start>370*DAY)throw Error('Invalid range');
 const cacheKey=loc.id+'|'+start+'|'+end;if(eventCache.has(cacheKey))return eventCache.get(cacheKey);
 const days=[],candidates=new Map();
 for(let t=start-3*DAY;t<=end+3*DAY;t+=DAY){
  const d=calendarDay(t,loc);if(t>=start&&t<=end)days.push({...d,events:fixedEvents(d,loc)});
  for(const s of d.tithis){
   // A tithi belongs to one lunation even when the new moon is coincident with a boundary.
   const lm=moonMonth((s.start+s.end)/2),rules=[...recurring.filter(r=>r.t===s.value),...D.lunar.filter(r=>r.t===s.value&&r.m===lm.month&&!lm.adhik)];
   for(const r of rules){
    const at=r.at==='dawn'?d.rise+1000:r.at==='noon'?d.noon:r.at==='sunset'?d.set:d.night;
    const hits=at>=s.start&&at<s.end,score=(hits?1000:0)+(hits&&r.at==='dawn'?0:(s.end-s.start)/DAY);
    const k=r.id+'|'+lm.start+'|'+s.value,old=candidates.get(k);
    if(!old||score>old.score) candidates.set(k,{id:r.id,key:t,score,month:lm.month,adhik:lm.adhik,tithi:s.value});
   }
  }
 }
 const byKey=new Map(days.map(d=>[d.key,d]));
 for(const c of candidates.values()){
  const d=byKey.get(c.key);if(!d||isPublished(c.key,c.id))continue;
  let e=mk(c.id,'estimate',c.key,{lunarMonth:c.month,tithi:c.tithi,adhik:c.adhik});
  if(c.id==='ekadashi'){
   const name=c.adhik?{ne:c.tithi===10?'पद्मिनी':'परमा',en:c.tithi===10?'Padmini':'Parama'}:{ne:D.ekadashiNames.ne[c.month][c.tithi>=15?1:0],en:D.ekadashiNames.en[c.month][c.tithi>=15?1:0]};
   e={...e,ne:name.ne+' एकादशी',en:name.en+' Ekadashi'};
  }
  d.events.push(e);
 }
 for(const d of days){
  for(const p of pubByDate.get(d.key)||[]){const e=mk(p.id,'published',d.key,{scope:p.scope,source:p.source,time:p.time});if(e)d.events.push(e)}
  if(d.events.some(e=>e.id==='laxmi')&&!isPublished(d.key,'devkota'))d.events.push(mk('devkota','estimate',d.key));
  if(d.events.some(e=>e.id==='mha')&&!isPublished(d.key,'gai-tihar'))d.events.push(mk('gai-tihar','estimate',d.key,{noteNe:'गोवर्धन पूजासँग समूहबद्ध सामान्य अनुमान; पुष्टि गर्नुहोस्।',noteEn:'General estimate grouped with Govardhan Puja; confirm the local observance.'}));
 }
 const order=e=>e.scope==='national'?0:e.cat==='festival'?1:e.cat==='culture'?2:e.cat==='vrat'?3:e.cat==='civic'?4:e.cat==='world'?5:e.cat==='ritual'?6:7;
 for(const d of days){d.events=d.events.filter(Boolean).sort((a,b)=>order(a)-order(b)||a.id.localeCompare(b.id))}
 return limit(eventCache,cacheKey,days,36);
}
function month(cal,y,m,loc=locations[0]){
 const start=cal==='bs'?fromBS(y,m,1):key(y,m,1),len=K.monthLength(cal,y,m);
 if(!len)throw Error('Invalid month');
 const a=Math.max(start,min),b=Math.min(start+(len-1)*DAY,max);
 return {cal,y,m,start:a,end:b,days:range(a,b,loc)};
}
const rituals=[
 {id:'tithi',ne:'आफ्नो तिथि खोज्नुहोस्',en:'Find a specific Tithi',neNote:'छानिएको तिथि सूर्योदयदेखि अर्को सूर्योदयसम्म पर्ने दिनहरू।',enNote:'Find days on which the selected Tithi occurs between consecutive sunrises.'},
 {id:'ekadashi',ne:'एकादशी व्रत',en:'Ekadashi Vrat',neNote:'गणना गरिएको एकादशी व्रतको दिन।',enNote:'Estimated dates based on the sunrise rule.'},
 {id:'pradosh',ne:'प्रदोष व्रत',en:'Pradosh Vrat',neNote:'सूर्यास्तको त्रयोदशी नियमअनुसार।',enNote:'Estimated dates based on Trayodashi around sunset.'},
 {id:'rudri',ne:'रुद्री / रुद्राभिषेक',en:'Rudri / Rudrabhishek',neNote:'सोमवार, प्रदोष वा शिवरात्रिको परम्परागत खोज।',enNote:'Find traditional Shiva worship days: Monday, Pradosh or Shivaratri.'},
 {id:'satya',ne:'सत्यनारायण पूजा',en:'Satyanarayan Puja',neNote:'पूर्णिमा र एकादशी वरिपरिका परम्परागत दिन।',enNote:'Traditionally Purnima and Ekadashi observances.'},
 {id:'shraddha',ne:'श्राद्ध / तर्पण',en:'Shraddha / Tarpan',neNote:'औँसी वा पितृपक्ष; मृत्युतिथि र कुलपरम्परा आवश्यक।',enNote:'Amavasya or Pitri Paksha; family death tithi and custom matter.'},
 {id:'durga',ne:'दुर्गा पूजा',en:'Durga Puja',neNote:'अष्टमी र नवरात्रिका परम्परागत दिन।',enNote:'Traditional Ashtami and Navaratri days.'},
 {id:'ganesh',ne:'गणेश पूजा',en:'Ganesh Puja',neNote:'चतुर्थी व्रतका परम्परागत दिन।',enNote:'Traditional Chaturthi observances.'},
 {id:'griha',ne:'गृह पूजा / गृहप्रवेश',en:'Home Puja / Griha Pravesh',neNote:'शुक्ल पक्ष २, ३, ५, ७, १०, ११, १३ तथा सोम, बुध, बिही, शुक्र वारको सामान्य फिल्टर मात्र। पण्डितबाट व्यक्तिगत मुहूर्त जाँच गर्नुहोस्।',enNote:'General filter: waxing Tithis 2, 3, 5, 7, 10, 11, 13 on Mon/Wed/Thu/Fri only. Not a full Muhurta calculation.'},
 {id:'marriage',ne:'विवाह / व्रतबन्ध',en:'Marriage / Bratabandha',neNote:'प्रमाणित विवाह वा व्रतबन्ध साइत होइन; गृहपूजाकै सामान्य तिथि–वार फिल्टर हो। पण्डितले जन्मकुण्डली र शुद्धि जाँच गर्नुपर्छ।',enNote:'Uses the same general tithi/weekday filter as Home Puja, not an approved wedding or initiation date. A priest must check charts and ritual restrictions.'}
];
function ritualDays(start,limitDays,id,loc,tithiIndex=0){
 const end=Math.min(max,start+(limitDays-1)*DAY),days=range(start,end,loc),has=(d,ids)=>d.events.some(e=>ids.includes(e.id));
 return days.filter(d=>{switch(id){
 case 'tithi':return d.tithis.some(s=>s.value===tithiIndex);
 case 'ekadashi':return has(d,['ekadashi']);
 case 'pradosh':return has(d,['pradosh']);
 case 'rudri':return has(d,['shiva-monday','pradosh','masik-shiva','shivaratri']);
 case 'satya':return has(d,['purnima','ekadashi']);
 case 'shraddha':return has(d,['amavasya','pitri','sarvapitri']);
 case 'durga':return has(d,['ashtami','navaratri','astami']);
 case 'ganesh':return has(d,['vinayaka','sankashti','ganesh']);
 case 'griha':case 'marriage':return !d.lm.adhik&&d.p.paksha===0&&[1,2,4,6,9,10,12].includes(d.p.tithi)&&[1,3,4,5].includes(d.weekday)&&!has(d,['pitri','harishayani']);
 default:return false;
 }}).map(d=>({key:d.key,bs:d.bs,ad:d.ad,p:d.p,tithis:d.tithis,events:d.events,rise:d.rise,set:d.set}));
}
return {DAY,min,max,ad,bs,key,fromBS,parse,iso,now,dayKey,location,locations,phase,solar,moonMonth,calendarDay,detail,segments,range,month,easter,hijriDate,rituals,ritualDays,eclipses};
});
