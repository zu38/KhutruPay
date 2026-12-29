/* Presentation only: chart graphics and a measured, page-safe A4 report.
   All astronomical values remain in KPAstro; no calculations are changed. */
(function(root){
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const devanagari=s=>String(s).replace(/[0-9]/g,n=>'०१२३४५६७८९'[+n]);
const cells=[
 '200,0 300,100 200,200 100,100','0,0 200,0 100,100','0,0 100,100 0,200','0,200 100,100 200,200 100,300','0,200 100,300 0,400','0,400 100,300 200,400','200,200 300,300 200,400 100,300','200,400 300,300 400,400','400,400 300,300 400,200','200,200 300,100 400,200 300,300','400,200 300,100 400,0','400,0 300,100 200,0'
];
const elements=['fire','earth','air','water'];
const planetOrder=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'];
const symbols={Sun:'☉',Moon:'☽',Mars:'♂',Mercury:'☿',Jupiter:'♃',Venus:'♀',Saturn:'♄',Rahu:'☊',Ketu:'☋'};
function svg(c){return '<svg class="chart-lines kp-chart-svg" viewBox="0 0 400 400" preserveAspectRatio="none" aria-hidden="true">'+cells.map((points,i)=>'<polygon class="kp-cell-fill" data-elem="'+elements[(c.asc+i)%4]+'"'+(i===0?' data-lagna="true"':'')+' points="'+points+'"/>').join('')+'<path class="kp-chart-gridline" d="M0 0L400 400M400 0L0 400M200 0L400 200L200 400L0 200Z" fill="none" vector-effect="non-scaling-stroke"/><rect x="1" y="1" width="398" height="398" rx="2" fill="none" class="kp-chart-frame" vector-effect="non-scaling-stroke"/></svg>'}
function chips(ps,short){return ps.map(p=>'<span class="kp-graha-tag" data-graha="'+p.name+'">'+esc(short[p.name])+'</span>').join('')}
function legend(lang,labels,short){const l=lang==='sa'?['ग्रहसङ्केताः','राशितत्त्वानि','अग्निः','पृथिवी','वायुः','जलम्']:lang==='ne'?['ग्रह सङ्केत','राशिका तत्त्व','अग्नि','पृथ्वी','वायु','जल']:['Graha key','Sign elements','Fire','Earth','Air','Water'];return '<div class="kp-chart-legend" lang="'+lang+'"><div><strong>'+esc(l[0])+'</strong><div class="kp-legend-items">'+planetOrder.map(p=>'<span><i data-graha="'+p+'">'+esc(short[p])+'</i>'+esc(labels[p])+'</span>').join('')+'</div></div><div><strong>'+esc(l[1])+'</strong><div class="kp-element-legend">'+elements.map((e,i)=>'<span><i data-elem="'+e+'"></i>'+esc(l[i+2])+'</span>').join('')+'</div></div></div>'}
root.KPVisuals={svg,chips,legend,symbols,elements};

/* PDF composer. Measure with the very same fonts and CSS used in the final PDF.
   Each sheet is smaller than the available A4 print area. Meaningful blocks stay
   together; a large table becomes explicitly separate continued tables, with
   repeated headers. The original interactive HTML is left intact. */
const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>Array.from(r.querySelectorAll(s));
const heading=n=>/^H[1-5]$/.test(n.tagName);
const omit=n=>n.matches('.screen-only,.report-actions,.report-tabs,.sa-toolbar,.sa-next,.kp-reading-links,.transit-controls,.small-seg,.timeline,.period-select,.skip-link')||n.tagName==='SCRIPT';
function clone(n){const c=n.cloneNode(true);if(c.nodeType!==1)return c;
 c.removeAttribute('id');c.removeAttribute('hidden');c.removeAttribute('aria-hidden');
 for(const x of qa('.screen-only,.report-actions,.report-tabs,.sa-toolbar,.sa-next,.kp-reading-links,.transit-controls,.small-seg,.timeline,.period-select,.skip-link,script',c))x.remove();
 for(const b of qa('button',c)){const el=document.createElement(b.classList.contains('house-button')?'div':'span');el.className=b.className;el.style.cssText=b.style.cssText;el.innerHTML=b.innerHTML;el.setAttribute('data-pdf-static','');b.replaceWith(el)}
 for(const x of [c,...qa('*',c)]){x.removeAttribute('id');x.removeAttribute('tabindex');x.removeAttribute('aria-pressed');x.removeAttribute('title');if(x.classList?.contains('print-only'))x.classList.remove('print-only')}
 return c;
}
const paired=new Set(['sa-charts','print-chart-grid','kp-career-grid','kp-window-grid','planet-details','house-cards','life-grid','yoga-grid','transit-list','dasha-overview','summary-grid','subgrid','sa-two']);
const cardLists=new Set(['kp-faq-grid','kp-life-timeline']);
const wrapperClasses=new Set(['sa-document','sa-block','kp-answer-section','dasha-columns']);
function classMatch(n,set){return Array.from(n.classList||[]).find(x=>set.has(x))}
function unitsFor(mode,lang){const units=[];let heads=[],context='',currentLang='sa';
 function emit(node,type='block'){units.push({node,type,heads,context,lang:currentLang});heads=[]}
 function flush(){if(heads.length){const box=document.createElement('div');emit(box)}}
 function scan(n){if(!n||n.nodeType!==1||omit(n))return;
  if(heading(n)){heads.push(n);if(n.tagName==='H2'||n.tagName==='H3')context=n.textContent.trim();return}
  if(n.classList.contains('table-wrap')){emit(n,'table');return}
  if(n.tagName==='TABLE'){emit(n,'table');return}
  const pair=classMatch(n,paired);
  if(pair){const kids=Array.from(n.children).filter(x=>!omit(x));const step=pair==='summary-grid'?4:2;
   for(let i=0;i<kids.length;i+=step){const div=document.createElement('div');div.className=pair+' kp-pdf-pair';for(const x of kids.slice(i,i+step))div.append(clone(x));emit(div,'pair')}return}
  if(classMatch(n,cardLists)){for(const x of Array.from(n.children)){if(!omit(x))emit(x)}return}
  if(classMatch(n,wrapperClasses)||n.id==='transitContent'||n.classList.contains('kp-chart-legend-print')){for(const child of n.children)scan(child);return}
  if(n.parentElement?.classList.contains('dasha-columns')){for(const child of n.children)scan(child);return}
  emit(n);
 }
 const sa=q('#section-sanskrit .sa-document');if(!sa)throw Error('Sanskrit document unavailable');context='जन्मपत्रिका';for(const el of sa.children)scan(el);flush();
 if(mode==='full'){
  currentLang=lang;context=lang==='ne'?'विस्तृत व्याख्या':'Detailed reading';
  const header=document.createElement('div');header.className='kp-pdf-chapter-opening';header.innerHTML='<p>'+esc(lang==='ne'?'खुत्रुपे ज्योतिष':'KhutruPay Jyotish')+'</p><h1>'+esc(lang==='ne'?'तपाईंको विस्तृत कुण्डली व्याख्या':'Your detailed Kundali reading')+'</h1>';emit(header);
  for(const id of ['answers','overview','charts','planets','houses','dasha','yogas','transits','reading']){const section=q('#section-'+id);if(section){context=section.querySelector('h2')?.textContent?.trim()||context;for(const el of section.children)scan(el);flush()}}
  const note=q('#results > .print-footer');if(note)emit(note);
 }
 return units;
}
function element(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n}
function makeRoot(){clear();const r=element('div','kp-pdf-root');r.id='kp-pdf-root';r.setAttribute('aria-hidden','true');document.body.append(r);return r}
let reportRoot=null,pages=[],diag={};
function clear(){document.getElementById('kp-pdf-root')?.remove();delete document.body.dataset.kpPdfReady;reportRoot=null;pages=[];diag={}}
function label(lang,n){return lang==='en'?String(n):devanagari(n)}
function page(lang,context){const p=element('article','kp-pdf-page');p.lang=lang;const header=element('header','kp-pdf-header');const brand=element('div','kp-pdf-brand');const img=document.createElement('img');img.src='favicon.svg';img.alt='';brand.append(img,element('strong','', 'KhutruPay'));header.append(brand,element('span','kp-pdf-context',context|| (lang==='sa'?'जन्मपत्रिका':lang==='ne'?'कुण्डली व्याख्या':'Kundali report')));const body=element('div','kp-pdf-content'),footer=element('footer','kp-pdf-footer');footer.append(element('span','','khutrupay.com'),element('span','kp-pdf-number',''));p.append(header,body,footer);reportRoot.append(p);const item={p,body,lang,context};pages.push(item);return item}
function usedHeight(pg){const last=pg.body.lastElementChild;if(!last)return 0;const box=last.getBoundingClientRect(),top=pg.body.getBoundingClientRect().top;return Math.ceil(box.bottom-top+(parseFloat(getComputedStyle(last).marginBottom)||0))}
function fit(pg){return usedHeight(pg)<=pg.body.clientHeight-4&&pg.body.scrollHeight<=pg.body.clientHeight}
function block(u,node=null,heads=u.heads){const b=element('div','kp-pdf-block');for(const h of heads)b.append(clone(h));if(node)b.append(node);else b.append(clone(u.node));return b}
function put(pg,b){pg.body.append(b);return fit(pg)}
function ensure(u){let pg=pages.at(-1);return !pg||pg.lang!==u.lang?page(u.lang,u.context):pg}
function next(u,pg){if(pg&&!pg.body.children.length){pg.p.remove();pages.pop()}return page(u.lang,u.context)}
function addBlock(u){let pg=ensure(u),b=block(u);if(put(pg,b))return; b.remove();pg=next(u,pg);if(put(pg,b))return;b.remove();
 // If a paired row is unusually tall (crowded text), retry its members separately.
 if(u.type==='pair'&&u.node.children.length>1){for(const [i,child] of Array.from(u.node.children).entries())addBlock({...u,node:child,type:'block',heads:i===0?u.heads:[]});return}
 // A single exceptionally long unit is permitted to split only at its own child
 // boundaries; this preserves paragraphs, list items and the full original content.
 let original=u.node,children=Array.from(original.children||[]);
 if(u.type!=='fragment'&&children.length>1&&!original.matches('.kundali-chart,.sa-chart-card,.print-chart-grid,.kp-chart-legend')){
   for(let i=0;i<children.length;i++){
    const wrap=element('div',original.className);wrap.append(clone(children[i]));const first=i===0;
    if(heading(children[i])&&i+1<children.length)wrap.append(clone(children[++i]));
    addBlock({...u,node:wrap,type:'fragment',heads:first?u.heads:[]});
   }return
 }
 // Exception safety: very long free text (e.g. a pasted location) can be split
 // into complete word chunks. Normal charts, cards and tables never reach this.
 if(original.textContent.trim().length>1400&&!original.querySelector('table,svg')){
   const txt=original.textContent.trim(),words=txt.split(/\s+/),chunkSize=250;for(let i=0;i<words.length;i+=chunkSize){const p=element('p','kp-pdf-long-text',words.slice(i,i+chunkSize).join(' '));addBlock({...u,node:p,type:'fragment',heads:i===0?u.heads:[]})}return;
 }
 // Rare oversized graph: reduce it as one intact element, rather than clip it.
 const compact=block(u);compact.classList.add('kp-pdf-compact');pg.body.append(compact);if(!fit(pg)){const ratio=(pg.body.clientHeight-7)/Math.max(1,compact.scrollHeight);compact.style.zoom=String(Math.max(.45,Math.min(.99,ratio)));if(!fit(pg))diag.overflow=(diag.overflow||0)+1}
}
function sourceTable(n){return n.tagName==='TABLE'?n:n.querySelector('table')}
function tableChunk(source,rows){const wrap=element('div',(source.parentElement?.className||'table-wrap')+' kp-pdf-table-wrap');const table=clone(source);const body=table.tBodies[0]||table.createTBody();for(const b of Array.from(table.tBodies))if(b!==body)b.remove();body.replaceChildren(...rows.map(r=>clone(r)));wrap.append(table);return wrap}
function continued(u){return u.lang==='sa'?'अनुवृत्तिः':u.lang==='ne'?'तालिका (जारी)':'Table continued'}
function addTable(u){const table=sourceTable(u.node);if(!table){addBlock(u);return}
 const rows=Array.from(table.tBodies).flatMap(tb=>Array.from(tb.rows));if(!rows.length){addBlock(u);return}
 // First try the complete table on the current page, then the next blank page.
 let pg=ensure(u),full=block(u,tableChunk(table,rows));if(put(pg,full)){diag.tables=(diag.tables||0)+1;return} full.remove();
 pg=next(u,pg);if(put(pg,full)){diag.tables=(diag.tables||0)+1;return}full.remove();
 // Only genuinely page-tall tables are divided into self-contained continuation tables.
 let offset=0,part=0;
 while(offset<rows.length){if(pg.body.children.length)pg=next(u,pg);let accepted=null,count=0;
  const hds=part===0?u.heads:[element('h4','kp-pdf-continuation',continued(u)+' · '+label(u.lang,part+1))];
  for(let n=1;offset+n<=rows.length;n++){
   const test=block(u,tableChunk(table,rows.slice(offset,offset+n)),hds);if(accepted)accepted.remove();
   if(put(pg,test)){accepted=test;count=n}else{test.remove();if(accepted)pg.body.append(accepted);break}
  }
  if(!count){const single=block(u,tableChunk(table,[rows[offset]]),hds);single.classList.add('kp-pdf-compact');pg.body.append(single);const ratio=(pg.body.clientHeight-7)/Math.max(1,single.scrollHeight);if(!fit(pg))single.style.zoom=String(Math.max(.45,Math.min(.99,ratio)));count=1}
  offset+=count;part++;diag.tableParts=(diag.tableParts||0)+1;if(offset<rows.length)pg=next(u,pg)
 }
 diag.tables=(diag.tables||0)+1;
}
function prepareNow(mode='full',lang='en'){
 const units=unitsFor(mode,lang);reportRoot=makeRoot();diag={units:units.length,tables:0,tableParts:0,overflow:0};
 for(const u of units){if(u.type==='table')addTable(u);else addBlock(u)}
 // Remove trailing empty sheets, number each complete sheet and verify safe height.
 for(const pg of [...pages])if(!pg.body.children.length){pg.p.remove();pages.splice(pages.indexOf(pg),1)}
 if(!pages.length)throw Error('Empty PDF');
 pages.forEach((pg,i)=>{q('.kp-pdf-number',pg.p).textContent=(pg.lang==='sa'?'पृष्ठम् ':pg.lang==='ne'?'पृष्ठ ':'Page ')+label(pg.lang,i+1)+' / '+label(pg.lang,pages.length);if(!fit(pg))diag.overflow++});
 diag.pages=pages.length;diag.mode=mode;diag.heights=pages.map(pg=>[usedHeight(pg),pg.body.clientHeight]);
 document.body.dataset.kpPdfReady='true';reportRoot.dataset.mode=mode;return {...diag};
}
async function prepare(mode,lang){if(document.fonts){await Promise.allSettled([
 document.fonts.load('400 16px "KP Nepali"','जन्म कुण्डली १२३'),document.fonts.load('400 16px "KP Sanskrit"','जन्मपत्रिका नवग्रहाः १२३'),document.fonts.load('700 16px Manrope','KhutruPay')]);await document.fonts.ready}
 const first=prepareNow(mode,lang);if(document.fonts){await document.fonts.ready;const after=pages.some(pg=>!fit(pg));if(after)return prepareNow(mode,lang)}return first;
}
root.KPPdf={prepare,prepareNow,clear,diagnostics:()=>({...diag}),isReady:()=>!!document.body.dataset.kpPdfReady};
})(typeof globalThis!=='undefined'?globalThis:this);
