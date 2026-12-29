const $=id=>document.getElementById(id);
let mode='roman';const text={roman:'',toUni:'',toOld:''};
Object.keys(FONTMAP).forEach(f=>$('font').add(new Option(f)));
const UI={
 roman:['Romanized Nepali','Nepali Unicode','namaste. mero desh nepaal ho.','Type Nepali using English letters. Put English words inside { } to keep them unchanged.','Type here, e.g. namaste nepaal…'],
 toUni:['Legacy font text','Nepali Unicode','g]kfn','Paste text from Preeti or another supported legacy font, then select the original font above.','Paste your legacy font text here…'],
 toOld:['Nepali Unicode','Legacy font text','मेरो देश नेपाल हो।','Copy the result into Word or another editor and select the same legacy font. The output will look like English letters here.','यहाँ नेपाली युनिकोड टाँस्नुहोस्…']
};
const count=v=>{const trimmed=v.trim();return (trimmed?trimmed.split(/\s+/).length:0)+' words · '+Array.from(v).length+' characters'};
function run(){
 const v=$('in').value,f=$('font').value;text[mode]=v;
 try{$('out').value=mode==='roman'?NP.romanToUnicode(v):mode==='toUni'?NP.legacyToUnicode(v,f):NP.unicodeToLegacy(v,f)}
 catch(e){$('out').value='';$('copy-status').textContent='Conversion failed. Check the input and selected font.';}
 $('count').textContent=count($('out').value);$('inCount').textContent=count(v);
 $('copy').disabled=$('save').disabled=!$('out').value; 
}
function setMode(m){
 mode=m;const [a,b,,hint,placeholder]=UI[m];
 document.querySelectorAll('[data-mode]').forEach(e=>{const active=e.dataset.mode===m;e.classList.toggle('on',active);e.setAttribute('aria-pressed',active)});
 $('inLabel').textContent=a;$('outLabel').textContent=b;$('hint').textContent=hint;$('in').placeholder=placeholder;$('in').value=text[m];
 $('fontRow').hidden=m==='roman';$('help').hidden=m!=='roman';$('view').hidden=m==='toOld';
 $('in').style.fontFamily=m==='toOld'?'"KP Nepali",Mukta,"Noto Sans Devanagari",sans-serif':'monospace';$('in').style.fontSize=m==='toOld'?'23px':'17px';
 $('out').style.fontFamily=m==='toOld'?'monospace':previewFont();$('out').style.fontSize=m==='toOld'?'20px':'25px';
 $('copy-status').textContent='';run();
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
$('in').oninput=()=>{$('copy-status').textContent='';run()};
$('font').onchange=run;
function previewFont(){return $('view').value==='Yatra One'?'"KP Nepali",Mukta,"Noto Sans Devanagari",sans-serif':$('view').value}
$('view').onchange=()=>$('out').style.fontFamily=previewFont();
$('sample').onclick=()=>{$('in').value=mode==='toUni'?NP.unicodeToLegacy('नेपाल मेरो देश हो।',$('font').value):UI[mode][2];run();$('in').focus()};
$('clear').onclick=()=>{$('in').value='';$('copy-status').textContent='';run();$('in').focus()};
$('swap').onclick=()=>{const next=mode==='toUni'?'toOld':'toUni';text[next]=$('out').value;setMode(next);$('in').focus()};
let copyTimer;
$('copy').onclick=async()=>{
 let copied=false;try{await navigator.clipboard.writeText($('out').value);copied=true}catch{try{$('out').select();copied=document.execCommand('copy')}catch{}}
 $('copy-label').textContent=copied?'Copied ✓':'Copy text';$('copy-status').textContent=copied?'Copied to clipboard.':'Select the output and copy it manually.';
 clearTimeout(copyTimer);copyTimer=setTimeout(()=>$('copy-label').textContent='Copy text',1800);
};
$('save').onclick=()=>{
 const data=new Blob([$('out').value],{type:'text/plain;charset=utf-8'}),a=document.createElement('a');
 a.href=URL.createObjectURL(data);a.download='nepali.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 $('copy-status').textContent='Text download started.';
};
setMode('roman');
