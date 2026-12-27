/* Read-only catalog. The admin API is intentionally NOT called from the public site. */
(() => {
  const el=id=>document.getElementById(id);
  const configured=String(window.KHUTRUPAY_TEMPLATES?.publicUrl||'').trim();
  const allowed=/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
  const endpoint=allowed.test(configured)?configured:'';
  const online=el('galleryOnline'), builtin=el('galleryBuiltIn'), panel=el('publishedGallery'), grid=el('publishedGrid'), status=el('publishedStatus'), category=el('publishedCategory'), search=el('publishedSearch'), more=el('publishedMore');
  let generation=0,offset=0,working=false,opened=false,selection=0;
  // Apps Script ContentService redirects; JSONP is official, read-only and returns only published metadata/files.
  function request(params){
    if(!endpoint)return Promise.reject(new Error('The published gallery is not connected yet.'));
    return new Promise((resolve,reject)=>{
      const name='kp_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2);
      const url=new URL(endpoint);
      Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,String(v)));
      url.searchParams.set('callback',name);
      const script=document.createElement('script');script.src=url.href;script.async=true;
      let timeout;const clean=()=>{clearTimeout(timeout);script.remove();delete window[name]};
      window[name]=payload=>{clean();if(payload?.ok)resolve(payload);else reject(new Error(payload?.error||'Could not load the gallery.'))};
      script.onerror=()=>{clean();reject(new Error('Unable to reach the template gallery.'))};
      timeout=setTimeout(()=>{clean();reject(new Error('The template gallery timed out.'))},25000);
      document.head.append(script);
    });
  }
  function show(which){
    const isOnline=which==='online';
    online.classList.toggle('on',isOnline);builtin.classList.toggle('on',!isOnline);
    online.setAttribute('aria-pressed',String(isOnline));builtin.setAttribute('aria-pressed',String(!isOnline));
    panel.hidden=!isOnline;el('builtInGallery').hidden=isOnline;
    if(isOnline&&!opened){opened=true;reload()}
  }
  function card(item){
    if(!item?.id||!item?.name)return;
    const b=document.createElement('button');b.type='button';b.className='published-card';
    b.title='Apply '+item.name;b.setAttribute('aria-label','Apply '+item.name);
    const im=new Image();im.alt=item.name;im.loading='lazy';if(/^data:image\/jpeg;base64,/.test(item.thumb||''))im.src=item.thumb;
    const name=document.createElement('strong');name.textContent=item.name;
    const detail=document.createElement('small');detail.textContent=item.category+(item.kind==='project'?' · Editable':' · Image');
    b.append(im,name,detail);
    b.onclick=async()=>{
      const token=++selection;b.disabled=true;status.textContent='Loading '+item.name+'…';
      try{
        const response=await request({action:'get',id:item.id});if(token!==selection)return;
        const payload=response.template;
        if(!payload||!['project','image'].includes(payload.kind))throw new Error('Invalid template.');
        const t=payload.kind==='image'?await imageTemplate(payload.image):{W:payload.W,H:payload.H,DPI:payload.DPI,c:payload.c};
        if(token!==selection)return;
        if(!valid(t)||t.W>8000||t.H>8000)throw new Error('Invalid design dimensions.');
        commit();restore(JSON.stringify(t),()=>{commit();gridReset();if(innerWidth<761){el('side').classList.add('closed');fit()}toast('Published design loaded. Make it yours!')});
        status.textContent='Template loaded. Select an element to customize.';
      }catch(error){status.textContent=error.message+' Try again.'}finally{b.disabled=false}
    };
    grid.append(b);
  }
  async function load(reset=false){
    if(reset){generation++;offset=0;working=false;grid.replaceChildren()}
    if(working)return;
    const token=generation;working=true;more.hidden=true;status.textContent='Loading published templates…';
    try{
      const r=await request({action:'list',q:search.value.trim(),category:category.value,offset,limit:16});
      if(token!==generation)return;
      const selected=category.value;
      category.replaceChildren(new Option('All categories',''));
      for(const c of (r.categories||[]))category.add(new Option(c,c));
      category.value=selected;
      for(const item of r.items||[])card(item);
      offset=Number(r.nextOffset)||0;more.hidden=r.nextOffset===null;
      status.textContent=r.total?r.total+' published template'+(r.total===1?'':'s'):'No published templates match your search.';
    }catch(error){if(token===generation){status.textContent=error.message+' You can still use the Built-in library.'}}
    finally{if(token===generation)working=false}
  }
  function reload(){load(true)}
  let timer;search.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(reload,300)});
  category.addEventListener('change',reload);el('publishedRefresh').addEventListener('click',reload);more.addEventListener('click',()=>load());
  online.addEventListener('click',()=>show('online'));builtin.addEventListener('click',()=>show('builtin'));
  show(endpoint?'online':'builtin');
})();
