(function(){
  const root=document.documentElement, dark=matchMedia('(prefers-color-scheme: dark)');
  let choice;
  try{choice=localStorage.getItem('khutrupay-theme')}catch{}
  const buttons=[...document.querySelectorAll('.theme-toggle')];
  function apply(theme){
    root.dataset.theme=theme;
    buttons.forEach(button=>{const on=theme==='dark';button.setAttribute('aria-label',on?'Switch to light mode':'Switch to dark mode');button.querySelector('.theme-icon').textContent=on?'☀':'☾'});
  }
  apply(choice==='dark'||choice==='light'?choice:dark.matches?'dark':'light');
  buttons.forEach(button=>button.addEventListener('click',()=>{choice=root.dataset.theme==='dark'?'light':'dark';apply(choice);try{localStorage.setItem('khutrupay-theme',choice)}catch{}}));
  dark.addEventListener('change',e=>{if(!choice)apply(e.matches?'dark':'light')});
  const q=document.querySelector('#q'),list=document.querySelector('#tool-list'),none=document.querySelector('#none');
  if(q&&list&&none){
    const cards=[...list.children];
    function filter(){
      const term=q.value.toLowerCase().trim();
      let visible=0;cards.forEach(el=>{el.hidden=!!term&&!((el.textContent+' '+(el.dataset.keywords||'')).toLowerCase().includes(term));if(!el.hidden)visible++});none.hidden=visible>0;
    }
    q.addEventListener('input',filter);
    document.querySelector('#reset-search')?.addEventListener('click',()=>{q.value='';filter();q.focus()});
    document.addEventListener('keydown',event=>{if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!/INPUT|TEXTAREA|SELECT/.test(event.target.tagName)){event.preventDefault();q.focus()}if(event.key==='Escape'&&document.activeElement===q){q.value='';filter();q.blur()}});
    filter();
  }
})();
