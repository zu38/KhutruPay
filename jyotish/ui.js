(() => {
'use strict';
const $=id=>document.getElementById(id), $$=s=>Array.from(document.querySelectorAll(s)),K=window.KPAstro,M=window.moment;
let lastError='',lang='en',cal='bs',place=null,placeMatches=[],searchToken=0,searchTimer,activeOption=-1,foldKey='',report=null,readingModel=null,tab='sanskrit',chartId='d1',chartHouse=1,planetFocus='Sun',mdIndex=0,adIndex=0,dashaDate='',outlookDays=1,outlookDate='',transitCache=new Map(),locationPromise=null,shards=new Map();
const tabs=['sanskrit','answers','overview','charts','planets','houses','dasha','yogas','transits','reading'];
const plusLabels={en:{sanskrit:'Sanskrit report',answers:'Detailed reading'},ne:{sanskrit:'संस्कृत जन्मपत्रिका',answers:'विस्तृत व्याख्या'}};
const tabLabel=id=>plusLabels[lang][id]||tr(id);
const sectionVisible=id=>tab===id||(tab==='sanskrit'&&id==='answers');
const sym={Sun:'☉',Moon:'☽',Mars:'♂',Mercury:'☿',Jupiter:'♃',Venus:'♀',Saturn:'♄',Rahu:'☊',Ketu:'☋'};
const T=()=>KPText[lang],tr=(key,args={})=>{let x=T()[key]??key;return typeof x==='string'?x.replace(/\{(\w+)\}/g,(_,k)=>args[k]??''):x};
const h=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const localDigits=s=>lang==='ne'?String(s).replace(/[0-9]/g,c=>'०१२३४५६७८९'[Number(c)]):String(s);
const num=(n,d=0)=>localDigits(Number(n).toFixed(d));
const ascii=s=>String(s).replace(/[०-९]/g,c=>String(c.charCodeAt(0)-0x966)).trim();
const P=n=>T().planetsN[n]||n,S=n=>T().signs[n]??'—',H=n=>T().houseNames[n-1]??'—',PN=a=>a?.length?a.map(P).join(', '):tr('empty'),N=(n,d=0)=>h(num(n,d)),D=(s)=>h(tr(s));
const formError=k=>{lastError=k;const e=$('formError');e.textContent=tr(k);e.hidden=false};
const clearError=()=>{lastError='';$('formError').hidden=true};
const resetFold=()=>{foldKey='';$('foldOptions').hidden=true;$('foldChoices').replaceChildren()};
function localParts(time,zone){const d=M.tz(time,zone);return [d.year(),d.month()+1,d.date()]}
function ymd(parts){return parts.map((v,i)=>String(v).padStart(i?2:4,'0')).join('-')}
function datestr(time,zone,withTime=false){if(time==null)return '—';const dt=M.tz(time,zone),month=lang==='ne'?T().monthsAD[dt.month()]:T().monthsAD[dt.month()].slice(0,3);return num(dt.date())+' '+month+' '+num(dt.year())+(withTime?', '+localDigits(String(dt.hour()).padStart(2,'0')+':'+String(dt.minute()).padStart(2,'0')):'')}
function bsstr(parts){if(!parts)return '—';return num(parts[2])+' '+T().monthsBS[parts[1]-1]+' '+num(parts[0])}
function dualDate(time,zone,withTime=false){const a=datestr(time,zone,withTime),b=K.adToBs(...localParts(time,zone));return a+(b?' · '+bsstr(b)+' '+(lang==='ne'?'वि.सं.':'BS'):'')}
function offsetLabel(minutes){const sec=Math.round(-minutes*60),a=Math.abs(sec);return 'UTC'+(sec>=0?'+':'−')+String(Math.floor(a/3600)).padStart(2,'0')+':'+String(Math.floor(a%3600/60)).padStart(2,'0')+(a%60?':'+String(a%60).padStart(2,'0'):'')}
function getBirthDate(){const y=Number(ascii($('birthYear').value)),m=Number($('birthMonth').value),d=Number(ascii($('birthDay').value));if(!Number.isInteger(y)||!Number.isInteger(m)||!Number.isInteger(d)||!y||!m||!d||d>K.monthLength(cal,y,m))throw Error('dateError');if(cal==='bs')return K.bsToAd(y,m,d);if(y<1900||y>new Date().getFullYear())throw Error('dateError');K.gregorian(y,m,d);return [y,m,d]}
function renderMonths(){const v=$('birthMonth').value||'1';$('birthMonth').replaceChildren();(cal==='bs'?T().monthsBS:T().monthsAD).forEach((m,i)=>$('birthMonth').add(new Option(m,String(i+1))));$('birthMonth').value=v;$('dateRange').textContent=tr(cal==='bs'?'bsRange':'adRange')}
function datePreview(){try{const ad=getBirthDate(),b=K.adToBs(...ad);$('dateConversion').textContent=cal==='bs'?tr('adDate')+': '+num(ad[2])+' '+T().monthsAD[ad[1]-1]+' '+num(ad[0]):b?tr('bsDate')+': '+bsstr(b):''}catch{$('dateConversion').textContent=''}}
function changeCal(c){if(c===cal)return;let d;try{const ad=getBirthDate();d=c==='bs'?K.adToBs(...ad):ad}catch{}
 cal=c;$$('[data-cal]').forEach(b=>{const yes=b.dataset.cal===cal;b.classList.toggle('on',yes);b.setAttribute('aria-pressed',String(yes))});renderMonths();
 if(d){$('birthYear').value=d[0];$('birthMonth').value=d[1];$('birthDay').value=d[2]}else{$('birthYear').value='';$('birthDay').value=''}
 $('birthYear').placeholder=cal==='bs'?'2055':'1998';datePreview();resetFold();clearError()}
function country(code){const npNames={NP:'नेपाल',IN:'भारत',CN:'चीन',US:'संयुक्त राज्य अमेरिका',GB:'बेलायत',AU:'अस्ट्रेलिया',CA:'क्यानडा',NZ:'न्युजिल्यान्ड',JP:'जापान',KR:'दक्षिण कोरिया',QA:'कतार',SA:'साउदी अरब',AE:'संयुक्त अरब इमिरेट्स',MY:'मलेसिया',BT:'भुटान',BD:'बङ्गलादेश',PK:'पाकिस्तान'};if(lang==='ne'&&npNames[code])return npNames[code];try{return new Intl.DisplayNames([lang==='ne'?'ne':'en'],{type:'region'}).of(code)||code}catch{return code}}
function nameOf(row){return lang==='ne'&&row[1]?row[1]:row[0]}
function locLabel(row){return [row[3],country(row[2])].filter(Boolean).join(', ')}
function renderSelected(){const box=$('selectedPlace');if(!place){box.hidden=true;return}box.hidden=false;box.innerHTML='<b>'+h(nameOf(place))+' · '+h(locLabel(place))+'</b>'+h(num(Number($('latitude').value),5))+', '+h(num(Number($('longitude').value),5))+' · '+h($('timezone').value)}
function selectLocation(row){place=row;$('placeSearch').value=nameOf(row);$('latitude').value=row[4];$('longitude').value=row[5];$('timezone').value=row[8]||tzlookup(Number(row[4]),Number(row[5]));renderSelected();hideOptions();$('placeStatus').textContent=tr('placeHelp');resetFold();clearError()}
function hideOptions(){$('placeResults').hidden=true;$('placeSearch').setAttribute('aria-expanded','false');$('placeSearch').removeAttribute('aria-activedescendant');activeOption=-1}
function normalize(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()}
function locationKey(n){return Array.from(n).slice(0,2).map(c=>c.codePointAt(0).toString(16)).join('-')}
function loadLocationIndex(){if(!locationPromise)locationPromise=fetch('jyotish/places/index.json').then(r=>{if(!r.ok)throw Error('places');return r.json()}).catch(e=>{locationPromise=null;throw e});return locationPromise}
function loadShard(key){if(!shards.has(key))shards.set(key,fetch('jyotish/places/'+key+'.json').then(r=>{if(!r.ok)throw Error('places');return r.json()}).catch(e=>{shards.delete(key);throw e}));return shards.get(key)}
function showOptions(rows){placeMatches=rows;activeOption=-1;const box=$('placeResults');box.replaceChildren();
 rows.forEach((row,i)=>{const b=document.createElement('button');b.type='button';b.id='place-option-'+i;b.className='place-option';b.setAttribute('role','option');b.setAttribute('aria-selected','false');const strong=document.createElement('strong');strong.textContent=nameOf(row)+(lang==='ne'&&row[1]&&row[0]!==row[1]?' ('+row[0]+')':'');const small=document.createElement('small');small.textContent=locLabel(row)+' · '+row[4]+', '+row[5];b.append(strong,small);b.addEventListener('click',()=>selectLocation(row));box.append(b)});
 box.hidden=!rows.length;$('placeSearch').setAttribute('aria-expanded',String(rows.length>0))}
async function searchPlaces(){const token=++searchToken, raw=$('placeSearch').value.trim(),[main,...rest]=raw.split(',').map(normalize),term=main,qualifier=rest.join(' ').trim();
 if(Array.from(term).length<2){hideOptions();$('placeStatus').textContent=tr('minSearch');return}
 $('placeStatus').textContent=tr('searching');
 try{const idx=await loadLocationIndex(),key=locationKey(term);
  const data=idx.keys.includes(key)?await loadShard(key):[];if(token!==searchToken)return;
  const candidates=data.map(row=>{const names=row[6].split('|'),primary=normalize(row[0]),local=normalize(row[1]);const hit=names.filter(n=>n.startsWith(term));if(!hit.length)return null;
    if(qualifier&&!normalize(row[3]+' '+country(row[2])+' '+row[2]).includes(qualifier))return null;
    const score=(primary===term||local===term?100:hit.includes(term)?85:primary.startsWith(term)?60:45)+(row[2]==='NP'?12:0)+Math.min(10,Math.log10(1+row[7])*1.5);
    return {row,score}
  }).filter(Boolean).sort((a,b)=>b.score-a.score||a.row[0].localeCompare(b.row[0]));
  const dedup=new Set(),rows=[];for(const {row} of candidates){const key=row[0]+'|'+row[4]+'|'+row[5];if(!dedup.has(key)){rows.push(row);dedup.add(key)}if(rows.length===15)break}
  showOptions(rows);$('placeStatus').textContent=tr(rows.length?'placeHelp':'noPlaces')
 }catch{if(token===searchToken){hideOptions();$('placeStatus').textContent=tr('placeError')}}
}
$('placeSearch').addEventListener('input',()=>{searchToken++;place=null;$('selectedPlace').hidden=true;$('latitude').value='';$('longitude').value='';$('timezone').value='';resetFold();clearError();clearTimeout(searchTimer);searchTimer=setTimeout(searchPlaces,200)});
$('placeSearch').addEventListener('keydown',e=>{
 if(e.key==='Escape'){hideOptions();return}if($('placeResults').hidden||!placeMatches.length)return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();activeOption=(activeOption+(e.key==='ArrowDown'?1:-1)+placeMatches.length)%placeMatches.length;$$('.place-option').forEach((b,i)=>{b.classList.toggle('on',i===activeOption);b.setAttribute('aria-selected',String(i===activeOption))});const b=$('place-option-'+activeOption);$('placeSearch').setAttribute('aria-activedescendant',b.id);b.scrollIntoView({block:'nearest'})}
 if(e.key==='Enter'&&activeOption>=0){e.preventDefault();selectLocation(placeMatches[activeOption])}
});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.location-group'))hideOptions()});
for(const id of ['latitude','longitude','timezone'])$(id).addEventListener('input',()=>{if(id!=='timezone'){const lat=Number(ascii($('latitude').value)),lon=Number(ascii($('longitude').value));if($('latitude').value&&$('longitude').value&&Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<90&&Math.abs(lon)<=180)try{$('timezone').value=tzlookup(lat,lon)}catch{}}renderSelected();resetFold();clearError()});
for(const id of ['birthYear','birthMonth','birthDay','birthTime','unknownTime'])$(id).addEventListener('input',()=>{datePreview();resetFold();clearError()});
$('unknownTime').onchange=()=>{$('birthTime').disabled=$('unknownTime').checked};
$$('[data-cal]').forEach(b=>b.onclick=()=>changeCal(b.dataset.cal));
function translate(){
 document.documentElement.lang=lang;document.querySelector('.skip-link').textContent=lang==='ne'?'जन्म विवरणमा जानुहोस्':'Skip to birth details';document.title=lang==='ne'?'निःशुल्क जन्म कुण्डली र ज्योतिष | KhutruPay':'Free Nepali Kundali & Jyotish | KhutruPay';
 $$('[data-t]').forEach(el=>el.textContent=tr(el.dataset.t));$$('[data-ph]').forEach(el=>el.placeholder=tr(el.dataset.ph));
 for(const [id,l] of [['langEn','en'],['langNe','ne']]){$(id).classList.toggle('on',lang===l);$(id).setAttribute('aria-pressed',String(lang===l))}
 $('methodItems').innerHTML=T().methodItems.map(x=>'<li>'+h(x)+'</li>').join('');
 if(lastError)formError(lastError);if(!$('foldOptions').hidden){const old=document.querySelector('input[name=fold]:checked')?.value;const zone=M.tz.zone($('timezone').value);$('foldChoices').innerHTML=foldKey.split(',').map((v,i)=>'<label><input type="radio" name="fold" value="'+i+'"'+(old===String(i)?' checked':'')+'>'+D(i?'later':'earlier')+' · '+h(offsetLabel(zone.utcOffset(Number(v))))+'</label>').join('')}renderMonths();datePreview();renderSelected();if(!$('placeResults').hidden)showOptions(placeMatches);renderMethod();
}
function setLang(l){if(l===lang)return;lang=l;translate();if(report)renderReport(false)}
$('langEn').onclick=()=>setLang('en');$('langNe').onclick=()=>setLang('ne');
function renderMethod(){
 const copy=lang==='en'?[
 'Astronomy Engine 2.1.19 (MIT) calculates apparent geocentric longitudes using the true ecliptic of date. Lahiri offset uses IAU 2006 precession with nutation; Rahu is the mean lunar ascending node, Ketu the opposite point. The mean ayanamsa is shown separately.',
 'The ascendant uses apparent sidereal time, true obliquity and the selected coordinates. Houses use the whole-sign method. D9 and D10 are calculated by traditional equal-sign divisions. Birth Panchang values are calculated at the birth instant; Vaar uses the preceding ideal-horizon sunrise at zero elevation when available; mountains and altitude can shift local observed sunrise.',
 'Vimshottari uses 27 equal nakshatras and a 365.2425-day year. Each subperiod is proportional to its lord’s share of 120 years. The first Mahadasha may begin before birth. Small lunar-position differences can shift Dasha dates by days. No rectification of an unknown birth time is performed.',
 'BS calendar: tabulated 2000–2090 BS from nepali-date-converter. Earlier births use AD. Place coordinates come from GeoNames; time-zone identifiers from GeoNames or tz-lookup, with historical offsets from bundled IANA tzdata. Border/administrative changes and uncertain historical records may require manual verification.',
 'Reference tests compared 700 instants from 1900–2100 with Swiss Ephemeris (Moshier/Lahiri): largest sampled planetary longitude difference 1.15 arcminutes (Moon in 2100), largest ascendant difference 0.153 arcminutes. These are test results, not universal error bounds. Border classifications and planetary stations can vary.',
 'All chart calculations and interpretations run locally. The static host serves the program and on-demand place-catalog files, which may appear in normal access logs. No birth record or full search query is submitted to a geocoding or astrology server. Prediction text is deterministic and educational, not a validated forecast.'
 ]:[
 'Astronomy Engine 2.1.19 (MIT) ले मितिअनुसारको वास्तविक क्रान्तिवृत्तमा पृथ्वीकेन्द्रित दृश्य ग्रह देशान्तर गणना गर्छ। लाहिरी अयनांश IAU 2006 अग्रगमन र नुटेशनमा आधारित छ। राहु मध्यम आरोही चन्द्रपात र केतु त्यसको विपरीत बिन्दु हुन्। मध्यम अयनांश अलग देखाइन्छ।',
 'लग्न स्थानीय निर्देशाङ्क, दृश्य नाक्षत्र समय र वास्तविक क्रान्तिवृत्त ढल्काइबाट गणना हुन्छ। पूर्ण राशि भाव पद्धति प्रयोग गरिएको छ। नवांश र दशांश समान राशि भागबाट गणना हुन्छन्। पञ्चाङ्ग जन्मक्षणमा र वार सम्भव भएसम्म शून्य उचाइको आदर्श क्षितिजमा अघिल्लो सूर्योदयबाट गणना हुन्छ; उचाइ र पहाडी भूगोलले देखिने सूर्योदय फरक पर्न सक्छ।',
 'विंशोत्तरीमा २७ बराबर नक्षत्र र ३६५.२४२५ दिनको वर्ष प्रयोग हुन्छ। अन्तर्दशा र प्रत्यन्तरदशा १२० वर्षमा ग्रहको हिस्साअनुसार बाँडिन्छन्। पहिलो महादशा जन्मभन्दा अघि सुरु हुन सक्छ। चन्द्रमाको सानो अन्तरले दशा मिति केही दिन सार्न सक्छ। अज्ञात जन्मसमयको शुद्धीकरण हुँदैन।',
 'वि.सं. २०००–२०९० को पात्रो nepali-date-converter को तालिकाबाट लिइएको छ। पुरानो मितिका लागि ई.सं. प्रयोग गर्नुहोस्। स्थान GeoNames बाट, समय क्षेत्र GeoNames वा tz-lookup बाट र ऐतिहासिक समयान्तर IANA तथ्याङ्कबाट लिइएको छ। सीमा वा ऐतिहासिक अभिलेखमा अनिश्चितता भए आफैँ पुष्टि गर्नुहोस्।',
 'ई.सं. १९००–२१०० का ७०० क्षण Swiss Ephemeris (Moshier/Lahiri) सँग तुलना गरिएका छन्। परीक्षणमा सबैभन्दा ठूलो ग्रह देशान्तर फरक १.१५ कोण मिनेट (चन्द्रमा, २१००) र लग्न फरक ०.१५३ कोण मिनेट थियो। यी परीक्षणका नतिजा हुन्, सार्वभौमिक त्रुटि सीमा होइनन्। सीमा र स्थिर गतिमा वर्गीकरण फरक पर्न सक्छ।',
 'गणना र व्याख्या ब्राउजरमै चल्छन्। वेबसाइटको सामान्य लगमा लोड भएका स्थिर स्थान फाइल देखिन सक्छन्। जन्म अभिलेख वा पूरा खोजी शब्द कुनै ज्योतिष/स्थान सर्भरमा पठाइँदैन। व्याख्या नियममा आधारित शैक्षिक सामग्री हो, प्रमाणित भविष्यवाणी होइन।'
 ];
 $('methodText').innerHTML='<ul>'+copy.map(x=>'<li>'+h(x)+'</li>').join('')+'</ul><p><b>'+D('sources')+':</b> <a href="https://github.com/cosinekitty/astronomy" target="_blank" rel="noopener">Astronomy Engine</a> · <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> · <a href="https://github.com/lutangar/cities.json" target="_blank" rel="noopener">cities.json</a> · <a href="https://www.iana.org/time-zones" target="_blank" rel="noopener">IANA tzdata</a> · <a href="https://github.com/subeshb1/Nepali-Date" target="_blank" rel="noopener">Nepali Date</a> · <a href="jyotish/licenses/ATTRIBUTION.txt" target="_blank" rel="noopener">'+(lang==='ne'?'स्थानीय इजाजतपत्र':'Local attribution')+'</a></p>'
}
function readForm(){
 let ad;try{ad=getBirthDate()}catch{throw Error('dateError')}
 const unknown=$('unknownTime').checked,ts=unknown?'12:00:00':$('birthTime').value;
 if(!/^\d{2}:\d{2}(:\d{2})?$/.test(ts))throw Error('timeError');const [hour,minute,second=0]=ts.split(':').map(Number);
 const ls=ascii($('latitude').value),os=ascii($('longitude').value),zoneName=$('timezone').value.trim();if(!ls||!os)throw Error('selectPlace');const lat=Number(ls),lon=Number(os);
 if(!Number.isFinite(lat)||Math.abs(lat)>=90||!Number.isFinite(lon)||Math.abs(lon)>180)throw Error('coordError');
 const zone=M.tz.zone(zoneName);if(!zone)throw Error('tzError');
 const matches=K.resolveLocal(...ad,hour,minute,second,zone);if(!matches.length)throw Error('gapError');
 let time=matches[0];
 if(matches.length>1){const key=matches.join(',');if(foldKey!==key){foldKey=key;$('foldOptions').hidden=false;$('foldChoices').innerHTML=matches.map((x,i)=>'<label><input type="radio" name="fold" value="'+i+'">'+D(i?'later':'earlier')+' · '+h(offsetLabel(zone.utcOffset(x)))+'</label>').join('')}
 const choice=document.querySelector('input[name=fold]:checked');if(!choice)throw Error('dstError');time=matches[Number(choice.value)]}
 if(time>Date.now())throw Error('futureError');
 return {utc:time,ad,bs:K.adToBs(...ad),hour,minute,second,unknown,lat,lon,zone:zone.name,offset:zone.utcOffset(time),location:place?nameOf(place)+', '+locLabel(place):$('placeSearch').value.trim()||tr('manualPlace'),placeRow:place};
}
$('birthForm').addEventListener('submit',e=>{
 e.preventDefault();clearError();let input;try{input=readForm()}catch(err){formError(KPText[lang][err.message]?err.message:'loadError');return}
 const b=$('generate');b.disabled=true;b.querySelector('span').textContent=tr('calculating');
 setTimeout(()=>{try{report=K.compute(input);readingModel=KPReading.build(report,Date.now());tab='sanskrit';chartId=report.charts[0].id;chartHouse=1;planetFocus='Sun';let a=K.activeDasha(report.dashas,Date.now());mdIndex=a?.md??0;adIndex=a?.ai??0;dashaDate=ymd(localParts(Date.now(),input.zone));outlookDays=1;outlookDate=ymd(localParts(Date.now(),input.zone));transitCache.clear();renderReport(true)}
 catch(err){console.error(err);formError('loadError')}finally{b.disabled=false;b.querySelector('span').textContent=tr('generate')}},20)
});
function locReport(){return report.input.placeRow?nameOf(report.input.placeRow)+', '+locLabel(report.input.placeRow):report.input.location}
function table(headers,rows,classes=[]){return '<div class="table-wrap"><table class="jy-table"><thead><tr>'+headers.map(x=>'<th scope="col">'+h(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr'+(classes[i]?' class="'+classes[i]+'"':'')+'>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function kv(rows){return '<dl class="kv">'+rows.map(([key,val])=>'<dt>'+h(key)+'</dt><dd>'+h(val??'—')+'</dd>').join('')+'</dl>'}
function box(title,body){return '<div class="report-box"><h3>'+h(title)+'</h3>'+body+'</div>'}
const lead=(title,desc)=>'<h2>'+h(title)+'</h2><p class="section-lead">'+h(desc)+'</p>';
function section(id,body){return '<section class="report-section" id="section-'+id+'" data-section="'+id+'"'+(!sectionVisible(id)?' hidden':'')+'>'+body+'</section>'}
function summary(){
 const r=report,i=r.input,p=r.pc,a=K.activeDasha(r.dashas,Date.now()),rashi=r.moon,solar=r.lastSunrise!=null?M.tz(r.lastSunrise,i.zone).day():null;
 const cards=[[tr('asc'),r.asc?S(r.asc.sign):tr('none'),r.asc?num(r.asc.degree,2)+'°':tr('housesUnavailable')],[tr('moon'),S(rashi.sign),num(rashi.degree,2)+'°'],[tr('nak'),T().nakNames[rashi.nak],tr('pada')+' '+num(rashi.pada)],[tr('currentDasha'),a?P(a.maha.lord):tr('none'),a?P(a.antara.lord)+' · '+tr('antara'):'']];
 const tithiName=T().tithis[p.tithiNo===15?(p.paksha?15:14):p.tithiNo-1];
 return '<h2>'+D('summaryTitle')+'</h2><div class="summary-grid">'+cards.map(([k,v,s])=>'<div class="summary-card"><small>'+h(k)+'</small><strong>'+h(v)+'</strong><span>'+h(s)+'</span></div>').join('')+'</div><div class="subgrid">'+
 box(tr('birthData'),kv([[tr('adDate'),datestr(i.utc,i.zone)],[tr('bsDate'),bsstr(i.bs)],[tr('localTime'),i.unknown?tr('birthTimeApprox'):num(i.hour).padStart(2,lang==='ne'?'०':'0')+':'+num(i.minute).padStart(2,lang==='ne'?'०':'0')+':'+num(i.second).padStart(2,lang==='ne'?'०':'0')],[tr('place'),locReport()],[tr('coords'),num(i.lat,5)+', '+num(i.lon,5)],[tr('timeZone'),i.zone+' · '+offsetLabel(i.offset)],[tr('utc'),new Date(i.utc).toISOString().replace('T',' ').slice(0,19)+'Z'],[tr('ayan'),num(r.ayan,5)+'°']]))+
 box(tr('panchang'),kv([[tr('sun'),S(r.by.Sun.sign)],[tr('solarDay'),solar!==null?T().weekdays[solar]:tr('none')],[tr('civilDay'),T().weekdays[new Date(Date.UTC(...[i.ad[0],i.ad[1]-1,i.ad[2]])).getUTCDay()]],[tr('lastSunrise'),r.lastSunrise?datestr(r.lastSunrise,i.zone,true):'—'],[tr('paksha'),T().pakshas[p.paksha]],[tr('tithi'),tithiName+' ('+num(p.tithiNo)+')'],[tr('nak'),T().nakNames[p.nak]+' · '+tr('pada')+' '+num(p.pada)],[tr('yoga'),T().yogan[p.yoga]],[tr('karana'),T().karanan[p.karana]]]))+'</div><p class="highlight-line">'+h(r.asc?tr('nearTime'):tr('uncertain'))+'</p>'
}
const centers=[[50,25],[25,8.5],[8.5,25],[25,50],[8.5,75],[25,91.5],[50,75],[75,91.5],[91.5,75],[75,50],[91.5,25],[75,8.5]];
const shortSigns=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorp.','Sagitt.','Capric.','Aquar.','Pisces'];
const cName=id=>tr(id==='moon'?'moonChart':id),cDesc=id=>tr(id==='moon'?'moonDesc':id+'Desc');
function chartMarkup(c,interactive=true){
 let cells=centers.map(([x,y],i)=>{const s=(c.asc+i)%12,ps=c.items.filter(p=>p.sign===s),sel=interactive&&chartHouse===i+1;let label=tr('house')+' '+num(i+1)+' · '+S(s)+(ps.length?' · '+ps.map(p=>P(p.name)).join(', '):'');
 return '<button type="button" class="house-button'+(sel?' on':'')+'" style="left:'+x+'%;top:'+y+'%;width:'+([2,4,8,10].includes(i)?'16%':'24%')+';height:'+([1,5,7,11].includes(i)?'16%':'20%')+'"'+(interactive?' data-house="'+(i+1)+'" aria-pressed="'+sel+'"':' tabindex="-1"')+' aria-label="'+h(label)+'" title="'+h(label)+'"><span class="house-num">'+N(i+1)+'</span><b>'+h(lang==='en'&&[2,4,8,10].includes(i)?shortSigns[s]:S(s))+'</b><span class="planet-abbr">'+KPVisuals.chips(ps,T().short)+'</span></button>'}).join('');
 return '<div class="kundali-chart">'+KPVisuals.svg(c)+''+cells+'</div>'
}
function chartDetail(){
 const c=report.charts.find(c=>c.id===chartId)||report.charts[0],s=(c.asc+chartHouse-1)%12,ps=c.items.filter(x=>x.sign===s).map(x=>x.name);
 return '<h3>'+D('chartDetail')+' · '+N(chartHouse)+'</h3>'+kv([[tr('house'),num(chartHouse)+' · '+H(chartHouse)],[tr('sign'),S(s)],[tr('lord'),P(K.LORDS[s])],[tr('occupants'),PN(ps)]])+ '<p>'+h(cDesc(c.id))+'</p>'+(c.id==='d1'?'<p>'+h(T().houseExplain[chartHouse-1])+'</p>':'')
}
function charts(){
 const c=report.charts.find(c=>c.id===chartId)||report.charts[0];
 return lead(tr('charts'),tr('chartHelp'))+'<div class="small-seg screen-only" role="group" aria-label="'+h(tr('chartType'))+'">'+report.charts.map(c=>'<button type="button" data-chart="'+c.id+'" class="'+(c.id===chartId?'on':'')+'" aria-pressed="'+(c.id===chartId)+'">'+h(cName(c.id))+'</button>').join('')+'</div><div class="chart-layout screen-only"><div>'+chartMarkup(c)+'<p class="chart-caption">'+h(cName(c.id))+'</p></div><div class="chart-detail" id="chartDetail">'+chartDetail()+'</div></div><div class="print-only print-chart-grid">'+report.charts.map(c=>'<div><h3>'+h(cName(c.id))+'</h3>'+chartMarkup(c,false)+'</div>').join('')+'</div>'+KPVisuals.legend(lang,T().planetsN,T().short)
}
function pText(p){return tr('inSign',{sign:S(p.sign),trait:T().traits[p.sign]})+(p.house?' '+tr('inHouse',{house:num(p.house),theme:H(p.house)}):'')}
function planetDetail(p){return '<article class="planet-detail'+(p.name===planetFocus?' is-selected':'')+'" id="planet-'+p.name+'"><div class="graha-name"><span class="planet-symbol" aria-hidden="true">'+sym[p.name]+'</span><h3>'+h(P(p.name))+'</h3></div><p class="graha-meta">'+h(S(p.sign))+' · '+N(p.degree,3)+'° · '+h(T().nakNames[p.nak])+' '+N(p.pada)+'</p><p>'+h(T().themes[p.name])+'. '+h(pText(p))+'</p><p>'+h(tr('strength',{dignity:T().dignities[p.dignity]}))+'</p><p><b>'+D('speed')+':</b> '+N(p.speed,5)+'</p><p><b>'+D('aspects')+':</b> '+h(p.aspectSigns.length?p.aspectSigns.map(S).join(', '):tr('none'))+(p.aspectedHouses.length?' ('+p.aspectedHouses.map(n=>num(n)).join(', ')+')':'')+'</p><p><b>'+D('conjunctions')+':</b> '+h(p.conjunctions.length?p.conjunctions.map(x=>P(x.name)+' '+num(x.angle,2)+'°').join(', '):tr('empty'))+'</p></article>'}
function planets(){
 let rows=report.planet.map(p=>['<button data-planet="'+p.name+'">'+sym[p.name]+' '+h(P(p.name))+'</button>',h(S(p.sign)),N(p.lon,3)+'°',N(p.degree,3)+'°',p.house?N(p.house):'—',h(T().nakNames[p.nak])+' · '+N(p.pada),'<span class="pill">'+h(p.name==='Rahu'||p.name==='Ketu'?tr('meanNode'):p.retro?tr('retro'):tr('direct'))+'</span>',h(T().dignities[p.dignity])]);
 return lead(tr('planetTitle'),tr('planetHelp'))+table([tr('planet'),tr('sign'),tr('longitude'),tr('degree'),tr('house'),tr('nak'),tr('motion'),tr('dignity')],rows)+'<p class="micro">'+D('nodeNote')+'</p><div class="planet-details">'+report.planet.map(planetDetail).join('')+'</div>'
}
function houses(){
 if(!report.asc)return lead(tr('housesTitle'),tr('housesUnavailable'));
 return lead(tr('housesTitle'),tr('housesHelp'))+'<div class="house-cards">'+report.houses.map(x=>'<article class="house-card"><h3>'+N(x.n)+'. '+h(H(x.n))+'</h3>'+kv([[tr('sign'),S(x.sign)],[tr('lord'),P(x.lord)],[tr('occupants'),PN(x.planets)],[tr('aspecting'),PN(x.aspects)]])+'<p>'+h(T().houseExplain[x.n-1])+'</p></article>').join('')+'</div>'
}
function dashaReading(period){if(!period)return tr('noActive');const p=report.by[period.lord];return tr('dashaIntent',{planet:P(period.lord),theme:T().themes[period.lord]})+(p.house?' '+tr('dashaHouse',{planet:P(period.lord),house:num(p.house),theme:H(p.house)}):'')}
function periodCard(label,period,kind,extra=''){if(!period)return '<article class="period-card"><small>'+h(label)+'</small><p>'+D('none')+'</p></article>';
 return '<article class="period-card '+kind+'"><small>'+h(label)+'</small><h3>'+h(P(period.lord))+ (extra?' · '+h(extra):'')+'</h3><p class="dates">'+h(dualDate(period.start,report.input.zone))+' – '+h(dualDate(period.end,report.input.zone))+'</p><p>'+h(dashaReading(period))+'</p></article>'}
function dashaTime(){
 const z=report.input.zone, today=ymd(localParts(Date.now(),z));
 if(!dashaDate||dashaDate===today)return Date.now();
 const parts=dashaDate.split('-').map(Number);
 try{return K.resolveLocal(...parts,12,0,0,M.tz.zone(z))[0]??Date.now()}catch{return Date.now()}
}
function chooseDashaDate(value){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return;
 dashaDate=value;const a=K.activeDasha(report.dashas,dashaTime());
 if(a){mdIndex=a.md;adIndex=a.ai}$('section-dasha').innerHTML=dasha()
}
function dasha(){
 const R=report,now=dashaTime(),a=K.activeDasha(R.dashas,now),md=R.dashas[mdIndex]||R.dashas[0],ad=K.split(md),chosen=ad[adIndex]||ad[0],pd=K.split(chosen);
 const periods=R.dashas,prev=a?(a.ai>0?K.split(a.maha)[a.ai-1]:a.md>0?K.split(periods[a.md-1]).at(-1):null):null,next=a?(a.ai<8?K.split(a.maha)[a.ai+1]:periods[a.md+1]?K.split(periods[a.md+1])[0]:null):null;
 function periodRows(ps,level,selected){return ps.map((x,i)=>[(level?'<button data-period="'+level+'" data-index="'+i+'">'+h(P(x.lord))+'</button>':h(P(x.lord))),h(dualDate(x.start,R.input.zone)),h(dualDate(x.end,R.input.zone)),h(num((x.end-x.start)/K.YEAR,2)+' '+tr('years')),x.start<R.input.utc?h(tr('preBirth')):h(num((x.start-R.input.utc)/K.YEAR,2)),(x.start<=now&&now<x.end)?'<span class="pill">'+D('activeOn')+'</span>':'—'])}
 const header=[tr('planet'),tr('from'),tr('to'),tr('duration'),tr('ageAtStart'),tr('activeOn')];
 const timeline='<div class="timeline screen-only">'+periods.map((x,i)=>'<button type="button" data-period="md" data-index="'+i+'" class="'+(i===mdIndex?'on':'')+'" style="flex:'+K.YEARS[x.lord]+'" title="'+h(P(x.lord)+' '+num(K.YEARS[x.lord])+' '+tr('years'))+'" aria-label="'+h(P(x.lord))+'"></button>').join('')+'</div>';
 return lead(tr('dashaTitle'),tr('dashaHelp'))+'<div class="transit-controls screen-only"><label>'+D('dashaDate')+'<input type="date" id="dashaDate" min="'+h(ymd(localParts(R.input.utc,R.input.zone)))+'" max="'+h(ymd(localParts(R.dashas.at(-1).end-1,R.input.zone)))+'" value="'+h(dashaDate)+'"></label><button type="button" id="dashaToday" class="button secondary">'+D('dashaReset')+'</button></div>'+(R.input.unknown?'<p class="report-warning">'+D('uncertain')+'</p>':'')+'<h3>'+D('past')+' · '+D('present')+' · '+D('future')+'</h3><div class="dasha-overview">'+periodCard(tr('before'),prev,'',tr('antara'))+periodCard(tr('nowPeriod'),a?.antara,'current',tr('antara'))+periodCard(tr('next'),next,'',tr('antara'))+'</div><p class="micro">'+D('dashaPast')+' '+D('dashaFuture')+'</p>'+
 (a?'<p class="highlight-line"><strong>'+h(tr('activeAt',{date:datestr(now,R.input.zone)}))+':</strong> '+h(P(a.maha.lord))+' / '+h(P(a.antara.lord))+' / '+h(P(a.pratyantara.lord))+' · '+D('maha')+' / '+D('antara')+' / '+D('pratyantara')+'</p>':'<p class="highlight-line">'+D('noActive')+'</p>')+
 '<h3>'+D('maha')+'</h3>'+timeline+'<p class="section-lead">'+D('selectPeriod')+'</p>'+table(header,periodRows(periods,'md',mdIndex),periods.map((x,i)=>i===mdIndex?'active':''))+
 '<div class="dasha-columns"><div><h3>'+D('antara')+' · '+h(P(md.lord))+'</h3><p class="micro">'+D('selectSub')+'</p>'+table(header.slice(0,5),periodRows(ad,'ad',adIndex).map(r=>r.slice(0,5)),ad.map((x,i)=>i===adIndex?'active':''))+'</div><div><h3>'+D('pratyantara')+' · '+h(P(chosen.lord))+'</h3>'+table(header.slice(0,5),periodRows(pd,'',-1).map(r=>r.slice(0,5)),pd.map(x=>x.start<=now&&x.end>now?'active':''))+'</div></div><p class="highlight-line">'+h(dashaReading(chosen))+'</p>'
}
function yogas(){
 const sat=K.transits(Date.now(),report).sade;
 const ref=x=>x==='asc'?tr('asc'):x==='moon'?P('Moon'):x==='venus'?P('Venus'):x.split('+').map(P).join(' + ');
 return lead(tr('yogaTitle'),tr('yogaHelp'))+'<div class="highlight-line"><b>'+D('sadeTitle')+':</b> '+h(T().sadePhases[sat])+'</div><div class="yoga-grid">'+report.yogas.map(y=>{const rule=T().yogaRules[y.id];return '<article class="yoga-card"><h3>'+h(rule[0])+'</h3><span class="status '+(y.found?'found':'')+'">'+D(y.found===null?'needsTime':y.found?'found':'notFound')+'</span><p><b>'+D('criteria')+':</b> '+h(rule[1])+'</p><p><b>'+D('meaning')+':</b> '+h(rule[2])+'</p>'+(y.found&&y.detail.length?'<p><b>'+D('yogaRefs')+':</b> '+h(y.detail.map(ref).join(', '))+'</p>':'')+'</article>'}).join('')+'</div>'
}
function life(){
 return lead(tr('lifeTitle'),tr('lifeHelp'))+'<div class="life-grid">'+T().life.map(([title,hs,ps,focus])=>{
  const factors=report.asc?hs.map(n=>{const house=report.houses[n-1],p=report.by[house.lord];return tr('lifeFactor',{house:num(n),theme:H(n),planet:P(p.name),sign:S(p.sign),other:num(p.house),otherTheme:H(p.house)})}):[];
  return '<article class="life-card"><h3>'+h(title)+'</h3><p><b>'+D('lifeReference')+':</b> '+h(ps.map(n=>P(n)+' · '+S(report.by[n].sign)).join('; '))+'</p><ul>'+[...factors,...ps.map(n=>P(n)+': '+pText(report.by[n]))].map(x=>'<li>'+h(x)+'</li>').join('')+'</ul><p class="focus"><b>'+D('focus')+':</b> '+h(focus)+'</p></article>'
 }).join('')+'</div>'
}
function transitStart(){let [y,m,d]=outlookDate.split('-').map(Number);if(y<1900||y>2100||!m||!d)throw Error('dateOut');K.gregorian(y,m,d);
 if(outlookDate===ymd(localParts(Date.now(),report.input.zone)))return Date.now();
 const zone=M.tz.zone(report.input.zone);const candidates=K.resolveLocal(y,m,d,0,0,0,zone);return candidates[0]??M.tz(outlookDate,report.input.zone).valueOf()}
function transits(){return lead(tr('gocharTitle'),tr('gocharHelp'))+'<div class="transit-controls screen-only"><label>'+D('transitDate')+'<input type="date" id="transitDate" min="1900-01-01" max="2100-12-31" value="'+h(outlookDate)+'"></label><button class="button secondary" type="button" id="transitToday">'+D('today')+'</button></div><div class="small-seg screen-only">'+[[1,'dayOutlook'],[30,'monthOutlook'],[365,'yearOutlook']].map(([n,k])=>'<button data-outlook="'+n+'" type="button" class="'+(n===outlookDays?'on':'')+'" aria-pressed="'+(n===outlookDays)+'">'+D(k)+'</button>').join('')+'</div><div id="transitContent"><p class="micro">'+D('wait')+'</p></div>'}
function renderTransits(){
 const el=$('transitContent');if(!el||!report)return;
 try{const cacheKey=outlookDate+'|'+outlookDays+'|'+report.input.zone;let t=transitCache.get(cacheKey);
 if(!t){const start=transitStart(),now=K.transits(start,report),names=outlookDays===365?['Jupiter','Saturn','Rahu','Ketu']:K.NAMES;t={start,now,events:K.transitEvents(start,outlookDays,names)};transitCache.set(cacheKey,t)}
 const rows=t.now.planets.map(p=>[h(P(p.name)),h(S(p.sign)),N(p.lon,3)+'°',p.house?N(p.house):'—',N(p.moonHouse),h(p.retro?tr('retro'):tr('direct'))]);
 const relevant=outlookDays===365?t.now.planets.filter(p=>['Jupiter','Saturn','Rahu','Ketu'].includes(p.name)):t.now.planets;
 el.innerHTML='<p class="highlight-line"><strong>'+h(dualDate(t.start,report.input.zone,true))+'</strong> · '+D(outlookDays===1?'dailyDesc':outlookDays===30?'monthlyDesc':'yearlyDesc')+'</p>'+
 '<p class="highlight-line"><b>'+D('sadeTitle')+':</b> '+h(T().sadePhases[t.now.sade])+'</p>'+table([tr('planet'),tr('sign'),tr('longitude'),tr('transitHouse'),tr('moonHouse'),tr('motion')],rows)+
 '<h3 style="margin-top:20px">'+D('outlookTitle')+'</h3><div class="transit-list">'+relevant.map(p=>'<div><b>'+h(P(p.name))+'</b>'+h(tr('transitLine',{planet:P(p.name),house:num(p.moonHouse),theme:T().themes[p.name],area:H(p.moonHouse)}))+'</div>').join('')+'</div><h3>'+D('changes')+'</h3>'+
 (t.events.length?table([tr('planet'),tr('from'),tr('to'),tr('eventDate')],t.events.map(e=>[h(P(e.name)),h(S(e.from)),h(S(e.to)),h(dualDate(e.at,report.input.zone,true))])):'<p class="section-lead">'+D('noChanges')+'</p>')+'<p class="micro">'+D('approxTimes')+'</p>';
 }catch(err){console.error(err);el.innerHTML='<p class="report-warning">'+D('dateOut')+'</p>'}
}
function showTab(id){if(!tabs.includes(id))return;tab=id;$$('[data-section]').forEach(e=>e.hidden=!sectionVisible(e.dataset.section));$$('[data-tab]').forEach(b=>{const active=b.dataset.tab===id;b.classList.toggle('on',active);b.setAttribute('aria-selected',String(active))});if(id==='transits'&&!$('transitContent').querySelector('table'))renderTransits()}
function boundaryWarning(){
 const close=(x,step)=>Math.min(K.norm(x)%step,step-K.norm(x)%step)<2/60;
 return report.planet.some(p=>close(p.lon,30)||close(p.lon,K.NAK/4)||close(p.lon,3)||close(p.lon,30/9)||Math.abs(p.speed)<.002)||(report.asc&&[30,3,30/9].some(step=>close(report.asc.lon,step)))
}
function renderReport(scroll){
 KPPdf.clear();const e=$('results');e.hidden=false;
 const r=report,head='<div class="report-header"><div><h1 lang="sa">जन्मकुण्डली</h1><p class="report-sub">'+h(lang==='ne'?'पहिले मूल संस्कृत जन्मपत्रिका, त्यसपछि तपाईंले रोजेको भाषामा विस्तृत व्याख्या।':'Your original Sanskrit birth record, followed by a detailed explanation in your selected language.')+'</p></div><div class="report-actions"><button type="button" class="button secondary" id="editBirth">'+D('edit')+'</button><button type="button" class="button primary" id="printReport">'+D('print')+'</button></div></div>';
 const warns=(r.input.unknown?'<p class="report-warning">'+D('uncertain')+'</p>':'')+(boundaryWarning()?'<p class="report-warning">'+D('boundary')+'</p>':'');
 const nav='<nav class="report-tabs" role="tablist" aria-label="'+h(tr('navigate'))+'">'+tabs.map(x=>'<button type="button" role="tab" data-tab="'+x+'" aria-controls="section-'+x+'" aria-selected="'+(x===tab)+'" class="'+(x===tab?'on':'')+'">'+h(tabLabel(x))+'</button>').join('')+'</nav>';
 e.innerHTML=head+warns+nav+section('sanskrit',KPReading.sanskrit(r,readingModel,lang))+section('answers',KPReading.guide(r,readingModel,lang))+section('overview',summary())+section('charts',charts())+section('planets',planets())+section('houses',houses())+section('dasha',dasha())+section('yogas',yogas())+section('transits',transits())+section('reading',life())+'<p class="print-only print-footer">'+D('disclaimer')+' · KhutruPay.com · Astronomy Engine / Lahiri / GeoNames</p>';
 if(tab==='transits')renderTransits();
 if(scroll){$('intro').hidden=true;window.scrollTo({top:0,behavior:'smooth'})}
}
async function printKundali(mode,b){
 if(b.disabled)return;
 b.disabled=true;const old=b.textContent;b.textContent=lang==='ne'?'PDF तयार हुँदैछ…':'Preparing PDF…';
 try{
  document.body.dataset.kpPrint=mode;if(mode==='full')renderTransits();
  const d=await KPPdf.prepare(mode,lang);if(d.overflow)throw Error('PDF page overflow: '+d.overflow);
  window.print();
 }catch(err){console.error(err);KPPdf.clear();delete document.body.dataset.kpPrint;alert(lang==='ne'?'PDF तयार गर्न सकिएन। पुनः प्रयास गर्नुहोस्।':'Could not prepare the PDF. Please try again.')}
 finally{b.disabled=false;b.textContent=old}
}
$('results').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!report)return;
 if(b.id==='editBirth'){$('intro').hidden=false;$('birthForm').scrollIntoView({behavior:'smooth',block:'start'});$('birthYear').focus({preventScroll:true});return}
 if(b.id==='printSanskrit'){printKundali('sanskrit',b);return}
 if(b.id==='printReport'){printKundali('full',b);return}
 if(b.dataset.kpJump){showTab(b.dataset.kpJump);$('section-'+b.dataset.kpJump)?.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(b.dataset.tab){showTab(b.dataset.tab);$('section-'+b.dataset.tab)?.scrollIntoView({behavior:'smooth',block:'start'});return}
 if(b.dataset.chart){chartId=b.dataset.chart;chartHouse=1;$('section-charts').innerHTML=charts();return}
 if(b.dataset.house){chartHouse=Number(b.dataset.house);$$('#section-charts .house-button[data-house]').forEach(el=>{const on=Number(el.dataset.house)===chartHouse;el.classList.toggle('on',on);el.setAttribute('aria-pressed',String(on))});$('chartDetail').innerHTML=chartDetail();return}
 if(b.dataset.planet){planetFocus=b.dataset.planet;$$('.planet-detail').forEach(x=>x.classList.toggle('is-selected',x.id==='planet-'+planetFocus));$('planet-'+planetFocus).scrollIntoView({behavior:'smooth',block:'nearest'});return}
 if(b.id==='dashaToday'){chooseDashaDate(ymd(localParts(Date.now(),report.input.zone)));return}
 if(b.dataset.period){if(b.dataset.period==='md'){mdIndex=Number(b.dataset.index);adIndex=0}else adIndex=Number(b.dataset.index);$('section-dasha').innerHTML=dasha();return}
 if(b.dataset.outlook||b.id==='transitToday'){if(b.dataset.outlook)outlookDays=Number(b.dataset.outlook);else outlookDate=ymd(localParts(Date.now(),report.input.zone));$('section-transits').innerHTML=transits();setTimeout(renderTransits,15)}
});
$('results').addEventListener('change',e=>{if(e.target.id==='dashaDate'){chooseDashaDate(e.target.value);return}if(e.target.id==='transitDate'){outlookDate=e.target.value;$('transitContent').innerHTML='<p class="micro">'+D('wait')+'</p>';setTimeout(renderTransits,15)}});
window.addEventListener('beforeprint',()=>{if(report&&!KPPdf.isReady()){const mode=document.body.dataset.kpPrint==='sanskrit'?'sanskrit':'full';if(mode==='full')renderTransits();try{KPPdf.prepareNow(mode,lang)}catch(err){console.error(err);KPPdf.clear()}}});
window.addEventListener('afterprint',()=>{KPPdf.clear();delete document.body.dataset.kpPrint});
if(!K||!M||!window.tzlookup||!window.KPReading||!window.KPVisuals||!window.KPPdf){formError('loadError');$('generate').disabled=true;return}
const zones=$('zones');for(const name of M.tz.names()){const o=document.createElement('option');o.value=name;zones.append(o)}
translate();
})();
