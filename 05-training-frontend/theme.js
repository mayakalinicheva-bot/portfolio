/* A presentation preference, completely separate from language and project data.
   Synchronous head load paints the saved scheme before the first stylesheet. */
(()=>{
  const key='portfolio-discovery-is-dark',root=document.documentElement;
  let dark=false;
  try {dark=localStorage.getItem(key)==='true'}catch{}
  const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none"/></svg>';
  function paint(){root.dataset.theme=dark?'dark':'light';root.style.colorScheme=dark?'dark':'light';
    const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=dark?'#131313':'#ffffff';
    document.querySelectorAll('[data-theme-toggle]').forEach(button=>{if(!button.firstElementChild)button.innerHTML=icon;const label=root.lang==='en'?'Dark theme':'Тёмная тема';button.setAttribute('aria-label',label);button.title=label;button.setAttribute('aria-pressed',String(dark));});
  }
  paint();document.addEventListener('DOMContentLoaded',paint);window.addEventListener('discovery:locale',paint);
  document.addEventListener('click',e=>{if(!e.target.closest('[data-theme-toggle]'))return;dark=!dark;try{localStorage.setItem(key,String(dark))}catch{}paint()});
  window.addEventListener('storage',e=>{if(e.key!==key)return;dark=e.newValue==='true';paint()});
})();
