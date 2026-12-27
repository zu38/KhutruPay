/* KhutruPay Nepali text conversion. Needs fontmap.js. */
(function(root){
const C='[\\u0915-\\u0939\\u0958-\\u095f]\\u093c?', CLUSTER=`${C}(?:्${C})*`, MARKS='[ा-ौृंःँ]*';
/* old font -> Unicode */
function legacyToUnicode(text,font){
 const {map,post}=FONTMAP[font];
 const rules=post.map(([a,b])=>[new RegExp(a,'g'),b.replace(/\\(\d)/g,'$$$1')]);
 return text.split(/(\s+)/).map(word=>{let w=Array.from(word,ch=>Object.prototype.hasOwnProperty.call(map,ch)?map[ch]:ch).join('');for(const [re,to] of rules)w=w.replace(re,to);return w}).join('');
}
/* Unicode -> old font: invert the table, then match the longest piece first */
const cache={};
function inverse(font){
 if(cache[font])return cache[font];
 const inv=new Map(),map=FONTMAP[font].map;
 for(const [k,v] of Object.entries(map))if(v&&!inv.has(v))inv.set(v,k);
 const has=v=>inv.has(v),add=(v,parts)=>{if(!has(v)&&parts.every(has))inv.set(v,parts.map(p=>inv.get(p)).join(''))};
 const m=[...Object.keys(map)].find(k=>map[k]==='m')||'m',r=[...Object.keys(map)].find(k=>map[k]==='{')||'{';
 inv.set('\uE000',r);
 for(const v of [...inv.keys()])if(v.length>1&&v.endsWith('्'))add(v.slice(0,-1),[v,'ा']);
 add('ो',['ा','े']);add('ौ',['ा','ै']);add('आ',['अ','ा']);add('ओ',['अ','ा','े']);add('औ',['अ','ा','ै']);add('ऐ',['ए','े']);
 if(!has('ई')&&has('इ'))inv.set('ई',inv.get('इ')+r);
 if(!has('ऊ')&&has('उ'))inv.set('ऊ',inv.get('उ')+m);
 if(!has('फ')&&has('प'))inv.set('फ',inv.get('प')+m);
 if(!has('क्त')&&has('त्त'))inv.set('क्त',inv.get('त्त')+m);
 if(!has('क्र')&&has('त्र'))inv.set('क्र',inv.get('त्र')+m);
 const max=Math.max(...[...inv.keys()].map(k=>k.length));
 return cache[font]={inv,max};
}
function unicodeToLegacy(text,font){
 const {inv,max}=inverse(font);
 let s=text.normalize('NFC').replace(/[\u200c\u200d]/g,'');
 s=s.replace(new RegExp(`र्(${CLUSTER})(${MARKS})`,'g'),'$1$2\uE000');
 s=s.replace(new RegExp(`(${CLUSTER})ि`,'g'),'ि$1');
 let out='';
 for(let i=0;i<s.length;){
  let n=Math.min(max,s.length-i);
  for(;n>0;n--){
   const piece=s.slice(i,i+n);
   if(!inv.has(piece))continue;
   /* keep consonant + ्र together instead of taking the half consonant */
   if(n>1&&piece.endsWith('्')&&s[i+n]==='र')continue;
   if(piece==='्र'&&'टठडढ'.includes(s[i-1])&&inv.has('्र')){const alt=Object.entries(FONTMAP[font].map).filter(([,v])=>v==='्र').map(([k])=>k);out+=alt.includes('«')?'«':inv.get(piece);break}
   out+=inv.get(piece);break;
  }
  if(n===0){out+=s[i];n=1}
  i+=n;
 }
 return out;
}
/* English letters -> Nepali */
const CONS={ksh:'क्ष',gy:'ज्ञ',shr:'श्र',chh:'छ',kh:'ख',gh:'घ',ng:'ङ',ch:'च',jh:'झ',ny:'ञ',Th:'ठ',Dh:'ढ',th:'थ',dh:'ध',ph:'फ',bh:'भ',sh:'श',Sh:'ष',k:'क',g:'ग',j:'ज',T:'ट',D:'ड',N:'ण',t:'त',d:'द',n:'न',p:'प',f:'फ',b:'ब',m:'म',y:'य',r:'र',l:'ल',w:'व',v:'व',s:'स',h:'ह',z:'ज',c:'च',q:'क',x:'क्स'};
const VOW={aa:['आ','ा'],ai:['ऐ','ै'],au:['औ','ौ'],ii:['ई','ी'],ee:['ई','ी'],uu:['ऊ','ू'],oo:['ऊ','ू'],Ri:['ऋ','ृ'],a:['अ',''],A:['आ','ा'],i:['इ','ि'],I:['ई','ी'],u:['उ','ु'],U:['ऊ','ू'],e:['ए','े'],o:['ओ','ो']};
const MARK={M:'ं','*':'ँ',H:'ः','.':'।','\\':'्'};
const find=(t,s,i)=>{for(const n of[3,2,1]){const k=s.substr(i,n);if(k.length===n&&Object.prototype.hasOwnProperty.call(t,k))return k}return null};
function romanToUnicode(s){
 let out='',i=0,open=false;/* open = last thing was a consonant with no vowel yet */
 while(i<s.length){
  if(s[i]==='{'){const e=s.indexOf('}',i);if(e>i){out+=s.slice(i+1,e);i=e+1;open=false;continue}}
  let k;
  if(open&&(k=find(VOW,s,i))){out+=VOW[k][1];open=false;i+=k.length;continue}
  k=find(CONS,s,i);
  /* a capital with no meaning of its own, like K, reads as the small letter */
  if(!k&&/[A-Z]/.test(s[i])&&!find(VOW,s,i)&&!MARK[s[i]]&&CONS[s[i].toLowerCase()]){out+=(open?'्':'')+CONS[s[i].toLowerCase()];open=true;i++;continue}
  if(k){out+=(open?'्':'')+CONS[k];open=true;i+=k.length;continue}
  if((k=find(VOW,s,i))){out+=VOW[k][0];open=false;i+=k.length;continue}
  const ch=s[i];
  if(ch>='0'&&ch<='9')out+='०१२३४५६७८९'[+ch];else out+=Object.prototype.hasOwnProperty.call(MARK,ch)?MARK[ch]:ch;
  open=false;i++;
 }
 return out;
}
root.NP={legacyToUnicode,unicodeToLegacy,romanToUnicode};
})(typeof window==='undefined'?globalThis:window);
