/* Searchable Drive graphics. SVGs are parsed as safe, self-contained Fabric vectors,
   not embedded external images. The private template dashboard remains unchanged. */
(() => {
  'use strict';
  const el=id=>document.getElementById(id);
  const grid=el('graphicsGrid'),status=el('graphicsStatus'),search=el('graphicsSearch'),category=el('graphicsCategory'),more=el('graphicsMore');
  const endpoint=String(window.KHUTRUPAY_TEMPLATES?.publicUrl||'').trim();
  const endpointOK=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint);
  const PAGE=48;let items=[],opened=false,loading=false,sourceReady=false,epoch=0,style='',visible=[],shown=0;
  let packs=new Map(),custom=new Map(),cleaned=new Map(),queue=[],inFlight=0;
  function request(params){
    if(!endpointOK)return Promise.reject(new Error('The public service is not connected. Upload your own SVG or complete the Drive setup.'));
    return new Promise((resolve,reject)=>{
      const cb='kp_g_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2);
      const u=new URL(endpoint);
      for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);
      u.searchParams.set('callback',cb);
      const script=document.createElement('script');script.src=u.href;script.async=true;
      let timeout;const cleanup=()=>{clearTimeout(timeout);script.remove();delete window[cb]};
      window[cb]=payload=>{cleanup();payload?.ok?resolve(payload):reject(new Error(payload?.error||'Graphics could not load.'))};
      script.onerror=()=>{cleanup();reject(new Error('Unable to reach the graphics library.'))};
      timeout=setTimeout(()=>{cleanup();reject(new Error('Graphics request timed out.'))},30000);
      document.head.append(script);
    });
  }
  // Limit simultaneous Apps Script requests; all previews from a pack share one request.
  function schedule(params){
    return new Promise((resolve,reject)=>{queue.push({params,resolve,reject});pump()});
  }
  function pump(){
    while(inFlight<3&&queue.length){
      const task=queue.shift();inFlight++;
      request(task.params).then(task.resolve,task.reject).finally(()=>{inFlight--;pump()});
    }
  }
  function pack(filename){
    if(!/^graphics-pack-\d{3}\.json$/.test(filename))return Promise.reject(new Error('Invalid pack.'));
    if(!packs.has(filename)){
      const storage=packs;
      const p=schedule({action:'graphics-pack',pack:filename}).then(r=>r.items||{}).catch(e=>{storage.delete(filename);throw e});
      storage.set(filename,p);
    }
    return packs.get(filename);
  }
  function prepareCustom(entries){
    const ids=entries.filter(x=>x.style==='Custom'&&!custom.has(x.id)).map(x=>x.id);
    for(let i=0;i<ids.length;i+=8){
      const part=ids.slice(i,i+8),storage=custom;
      const job=schedule({action:'graphics-custom',ids:part.join(',')}).then(r=>r.items||{});
      for(const id of part)storage.set(id,job.then(data=>data[id]).catch(e=>{storage.delete(id);throw e}));
    }
  }
  const allowedTags=new Set(['svg','g','path','rect','circle','ellipse','line','polyline','polygon','defs','linearGradient','radialGradient','stop','clipPath']);
  const paintAttrs=new Set(['fill','stroke','stop-color','color']);
  const numericAttrs=new Set(['x','y','x1','x2','y1','y2','cx','cy','r','rx','ry','fx','fy','fr','width','height','stroke-width','stroke-miterlimit','stroke-dasharray','stroke-dashoffset','opacity','fill-opacity','stroke-opacity','stop-opacity','offset']);
  const enumAttrs={ 'fill-rule':['nonzero','evenodd'],'clip-rule':['nonzero','evenodd'],'stroke-linecap':['butt','round','square'],'stroke-linejoin':['miter','round','bevel'],'gradientUnits':['objectBoundingBox','userSpaceOnUse'],'spreadMethod':['pad','reflect','repeat'],'clipPathUnits':['objectBoundingBox','userSpaceOnUse'] };
  function safeAttr(n,v){
    v=v.trim();
    if(paintAttrs.has(n)){
      if(/^currentcolor$/i.test(v))return '#263D34';
      if(/^url\(\s*#[A-Za-z_][\w.-]{0,80}\s*\)$/.test(v))return v;
      if(/^(?:#[0-9a-fA-F]{3,8}|[a-zA-Z]{1,30}|rgba?\([\d\s.,%+-]+\)|hsla?\([\d\s.,%+-]+\))$/.test(v))return v;
      return null;
    }
    if(numericAttrs.has(n))return /^(?:none|[\d.eE+\-%,\s]+(?:px)?)$/.test(v)&&v.length<300?v:null;
    if(Object.prototype.hasOwnProperty.call(enumAttrs,n))return enumAttrs[n].includes(v)?v:null;
    if(n==='id')return /^[A-Za-z_][\w.-]{0,80}$/.test(v)?v:null;
    if(n==='clip-path')return /^url\(\s*#[A-Za-z_][\w.-]{0,80}\s*\)$/.test(v)?v:null;
    if(n==='d')return /^[MmZzLlHhVvCcSsQqTtAa0-9eE+\-.,\s]+$/.test(v)?v:null;
    if(n==='points'||n==='viewBox')return /^[\d.eE+\-.,\s]+$/.test(v)?v:null;
    if(n==='transform'||n==='gradientTransform')return /^(?:(?:matrix|translate|scale|rotate|skewX|skewY)\([0-9eE+\-.,\s]+\)\s*)+$/.test(v)?v:null;
    return null;
  }
  function sanitize(raw){
    if(typeof raw!=='string'||raw.length>65536||/<!DOCTYPE|<!ENTITY/i.test(raw))throw new Error('SVG must be a self-contained graphic under 64 KB.');
    const doc=new DOMParser().parseFromString(raw,'image/svg+xml'),root=doc.documentElement;
    if(doc.querySelector('parsererror')||root.localName!=='svg'||root.namespaceURI!=='http://www.w3.org/2000/svg')throw new Error('Invalid SVG file.');
    const out=document.implementation.createDocument('http://www.w3.org/2000/svg','svg',null);
    let count=0;
    function copy(from,to,depth=0){
      if(depth>25||++count>400)throw new Error('SVG is too complex.');
      for(const a of Array.from(from.attributes)){
        if(a.namespaceURI)continue;
        const v=safeAttr(a.name,a.value);if(v!==null)to.setAttribute(a.name,v);
      }
      // Simple inline presentation styles are supported; no stylesheet or URL imports.
      if(from.hasAttribute('style'))for(const decl of from.getAttribute('style').split(';')){
        const i=decl.indexOf(':');if(i<0)continue;const key=decl.slice(0,i).trim(),v=safeAttr(key,decl.slice(i+1));if(v!==null)to.setAttribute(key,v);
      }
      for(const child of Array.from(from.children)){
        if(['title','desc','metadata'].includes(child.localName))continue;
        if(child.namespaceURI!=='http://www.w3.org/2000/svg'||!allowedTags.has(child.localName)||child.localName==='svg')throw new Error('Unsupported SVG element: '+child.localName+'. Convert text, images and effects to paths first.');
        const node=out.createElementNS('http://www.w3.org/2000/svg',child.localName);to.append(node);copy(child,node,depth+1);
      }
    }
    copy(root,out.documentElement);
    const r=out.documentElement;
    let box=(r.getAttribute('viewBox')||'').trim().split(/[\s,]+/).map(Number);
    if(box.length!==4||!box.every(Number.isFinite)||box[2]<=0||box[3]<=0){
      const w=parseFloat(r.getAttribute('width')),h=parseFloat(r.getAttribute('height'));
      box=[0,0,w,h];
    }
    if(!box.every(Number.isFinite)||box[2]<=0||box[3]<=0||box[2]>10000||box[3]>10000)throw new Error('Invalid SVG dimensions.');
    r.setAttribute('viewBox',box.join(' '));r.setAttribute('width',String(box[2]));r.setAttribute('height',String(box[3]));
    return new XMLSerializer().serializeToString(r);
  }
  function previewData(svg){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}
  async function source(item){
    if(cleaned.has(item.id))return cleaned.get(item.id);
    const storage=cleaned;
    const job=(async()=>{
      const raw=item.style==='Custom'?await custom.get(item.id):(await pack(item.pack))[item.id];
      return sanitize(raw);
    })().catch(error=>{storage.delete(item.id);throw error});
    storage.set(item.id,job);return job;
  }
  async function insert(svg,name){
    if(busy)throw new Error('Wait for the current poster to finish loading.');
    await new Promise((resolve,reject)=>{
      let timer=setTimeout(()=>reject(new Error('SVG conversion timed out.')),8000);
      try{
        fabric.loadSVGFromString(svg,(objects,options)=>{
          clearTimeout(timer);
          try{
            const parts=objects.filter(Boolean);
            if(!parts.length)throw new Error('No supported vector shapes found.');
            const o=fabric.util.groupSVGElements(parts,options);
            if(!o.width||!o.height||!Number.isFinite(o.width)||!Number.isFinite(o.height))throw new Error('Invalid graphic geometry.');
            o.scale(Math.min(W*.26/o.width,H*.26/o.height));
            o.set({kpGraphic:true,kpGraphicName:name});
            if(busy)throw new Error('Wait for the current poster to finish loading.');
            place(o);go('graphics',true);toast(name+' added. Select Edit to change colors.');resolve();
          }catch(e){reject(e)}
        });
      }catch(e){clearTimeout(timer);reject(e)}
    });
  }
  function card(item){
    const b=document.createElement('button');b.type='button';b.className='graphic-card';b.disabled=true;
    b.title='Add '+item.name;b.setAttribute('aria-label','Add '+item.name);
    const preview=document.createElement('span');preview.className='graphic-preview';
    const ph=document.createElement('span');ph.className='graphic-placeholder';ph.textContent='…';preview.append(ph);
    const label=document.createElement('span');label.className='graphic-label';label.textContent=item.name;
    b.append(preview,label);grid.append(b);
    source(item).then(svg=>{
      if(!b.isConnected)return;
      const im=new Image();im.alt='';im.src=previewData(svg);im.decoding='async';preview.replaceChildren(im);
      b.disabled=false;
      b.onclick=async()=>{b.disabled=true;try{await insert(svg,item.name)}catch(e){toast(e.message)}finally{b.disabled=false}};
    }).catch(()=>{ph.textContent='×';b.title=item.name+' — unavailable or unsupported';b.setAttribute('aria-label',b.title)});
  }
  function updateStatus(){
    status.textContent=visible.length?shown.toLocaleString()+' of '+visible.length.toLocaleString()+' graphics':'No matching graphics.';
    more.hidden=shown>=visible.length;
  }
  function appendPage(){
    const entries=visible.slice(shown,shown+PAGE);prepareCustom(entries);
    for(const item of entries)card(item);
    shown+=entries.length;updateStatus();
  }
  function render(){
    if(!sourceReady)return;
    const terms=search.value.trim().toLowerCase().split(/\s+/).filter(Boolean),cat=category.value;
    visible=items.filter(x=>(!cat||x.category===cat)&&(!style||x.style===style)&&terms.every(t=>(x.name+' '+x.tags+' '+x.category+' '+x.style).toLowerCase().includes(t)));
    shown=0;grid.replaceChildren();appendPage();
  }
  function validItem(x){
    return x&&typeof x.id==='string'&&x.id.length<180&&typeof x.name==='string'&&typeof x.category==='string'&&['Outline','Filled','Illustration','Custom'].includes(x.style)&&
      (x.style==='Custom'?/^custom-[A-Za-z0-9_-]{10,150}$/.test(x.id):/^graphics-pack-\d{3}\.json$/.test(x.pack));
  }
  async function reload(){
    const token=++epoch;
    loading=true;sourceReady=false;grid.replaceChildren();more.hidden=true;status.textContent='Loading graphics from Drive…';
    packs=new Map();custom=new Map();cleaned=new Map();
    // Cancel stale queued jobs; active requests finish normally.
    for(const task of queue)task.reject(new Error('Library refreshed.'));queue=[];
    try{
      const r=await request({action:'graphics-index'});if(token!==epoch)return;
      const seen=new Set();
      items=(Array.isArray(r.items)?r.items:[]).filter(x=>{if(!validItem(x)||seen.has(x.id))return false;seen.add(x.id);return true});
      const old=category.value;category.replaceChildren(new Option('All categories',''));
      for(const c of [...new Set(items.map(i=>i.category))].sort((a,b)=>a.localeCompare(b)))category.add(new Option(c,c));
      if([...category.options].some(x=>x.value===old))category.value=old;
      sourceReady=true;render();
    }catch(e){if(token===epoch){status.textContent=e.message;grid.replaceChildren()}}
    finally{if(token===epoch)loading=false}
  }
  let timer;
  search.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(render,160)});
  category.addEventListener('change',render);
  el('graphicsRefresh').onclick=reload;
  more.onclick=appendPage;
  document.querySelectorAll('[data-graphic-style]').forEach(b=>b.onclick=()=>{
    style=b.dataset.graphicStyle;
    document.querySelectorAll('[data-graphic-style]').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on))});render();
  });
  el('graphicsUpload').onclick=()=>el('graphicsFile').click();
  el('graphicsFile').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    try{if(file.size>65536)throw new Error('SVG files must be under 64 KB.');await insert(sanitize(await file.text()),file.name.replace(/\.svg$/i,''))}
    catch(error){toast(error.message)}
  };
  function leaves(o){return o.type==='group'&&o.getObjects?o.getObjects().flatMap(leaves):[o]}
  function showColors(o){
    const active=Boolean(o.kpGraphic),props=el('graphicProps'),palette=el('graphicPalette');
    props.hidden=!active;el('basicPaint').hidden=active;el('basicStrokeWidth').hidden=active;palette.replaceChildren();
    if(!active)return;
    const colors=new Map();
    for(const part of leaves(o))for(const property of ['fill','stroke']){
      const v=part[property];if(typeof v!=='string'||!v||v==='none'||v==='transparent')continue;
      if(property==='stroke'&&!part.strokeWidth)continue;
      const c=new fabric.Color(v),alpha=c.getAlpha();if(!alpha)continue;
      const hex='#'+c.toHex().toLowerCase();
      if(!colors.has(hex))colors.set(hex,[]);
      colors.get(hex).push({part,property,alpha});
    }
    for(const [hex,targets] of colors){
      const input=document.createElement('input');input.type='color';input.value=hex;input.title='Replace '+hex;input.setAttribute('aria-label','Replace graphic color '+hex);
      input.oninput=()=>{
        for(const {part,property,alpha} of targets){
          const c=new fabric.Color(input.value);part.set(property,alpha===1?input.value:c.setAlpha(alpha).toRgba());part.dirty=true;
          for(let g=part.group;g;g=g.group)g.dirty=true;
        }
        o.dirty=true;canvas.requestRenderAll();record();
      };
      palette.append(input);
    }
    el('graphicPaletteHint').textContent=colors.size?'Change a color to recolor matching vector shapes.':'This graphic uses gradients or transparent shapes. Resize, rotate and arrange it as usual.';
  }
  window.KPGraphics={open(){if(!opened){opened=true;reload()}},showColors,sanitize};
})();
