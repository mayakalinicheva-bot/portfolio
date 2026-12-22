/* Discovery glyphs. Original geometry, drawn on a common 24-unit keyline.
   Decorative only: the owning link, button or summary supplies the label. */
window.DiscoveryIcons=(()=>{
  const p=d=>'<path d="'+d+'"/>',c=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>',r=(x,y,w,h,r)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"/>';
  const shapes={
    menu:p('M4.6 8.5h14.8 M4.6 15.5h14.8'),home:r(4,4,6,6,1.3)+r(14,4,6,6,1.3)+r(4,14,6,6,1.3)+r(14,14,6,6,1.3),
    file:p('M13.5 3.5H6.7a1.8 1.8 0 0 0-1.8 1.8v13.4a1.8 1.8 0 0 0 1.8 1.8h10.6a1.8 1.8 0 0 0 1.8-1.8V9.1z M13.5 3.6v5.5H19'),
    bulb:p('M9.6 16.8c0-1.9-3.1-3.4-3.1-7a5.5 5.5 0 0 1 11 0c0 3.6-3.1 5.1-3.1 7z M10 20h4'),
    search:c(10.3,10.3,6.1)+p('m14.8 14.8 5 5'),
    check:p('m5.1 12.1 4.5 4.5 9.3-9.4'),layers:p('m12 4 8.3 4.6L12 13.2 3.7 8.6z M3.7 12.6l8.3 4.6 8.3-4.6 M3.7 16.6l8.3 4.6 8.3-4.6'),
    grid:r(3.8,4.2,16.4,15.6,2)+p('M4 9.4h16 M9.5 9.5v10'),calendar:r(4,5.7,16,14.4,2)+p('M8.2 3.5v4.1 M15.8 3.5v4.1 M4.3 10.4h15.4'),
    arrow:p('M4.6 12h14.8 M13.7 6.4l5.7 5.6-5.7 5.6'),back:p('M19.4 12H4.6 M10.3 6.4 4.6 12l5.7 5.6'),up:p('M12 19.4V4.6 M6.4 10.3 12 4.6l5.6 5.7'),
    external:p('M6.5 17.5 17.6 6.4 M8.7 6.4h8.9v8.9'),chevron:p('m9.2 5.8 6.3 6.2-6.3 6.2'),
    plus:p('M12 5.3v13.4 M5.3 12h13.4'),minus:p('M5.3 12h13.4'),close:p('m6.6 6.6 10.8 10.8 M17.4 6.6 6.6 17.4'),
    fit:p('M8.4 4.4h-4v4 M15.6 4.4h4v4 M19.6 15.6v4h-4 M8.4 19.6h-4v-4'),
    download:p('M12 3.8v10.6 M7.7 10.3l4.3 4.3 4.3-4.3 M4.6 16v3.7h14.8V16'),upload:p('M12 14.6V4 M7.7 8.3 12 4l4.3 4.3 M4.6 16v3.7h14.8V16'),
    archive:r(3.6,4.3,16.8,4,1)+p('M5.1 8.4v10.1a1.2 1.2 0 0 0 1.2 1.2h11.4a1.2 1.2 0 0 0 1.2-1.2V8.4 M9.6 12h4.8'),
    lock:r(5.5,10,13,10,2)+p('M8.1 10V7.5a3.9 3.9 0 1 1 7.8 0V10'),report:r(5.4,3.8,13.2,16.4,1.7)+p('M8.8 8h6.4 M8.8 12H15 M8.8 16h3.8'),
    info:c(12,12,8.35)+p('M12 11.8v4.3 M12 8.2h.01'),theme:c(12,12,8.1)+p('M12 3.9v16.2'),
    split:p('M5.1 12h3c3.5 0 4.8-5.2 8.4-5.2h2.3 M8.1 12c3.5 0 4.8 5.2 8.4 5.2h2.3 M16.5 4.4l2.4 2.4-2.4 2.4 M16.5 14.8l2.4 2.4-2.4 2.4'),
    reset:p('M5.1 9.3a7.3 7.3 0 1 1-.2 5.7 M4.9 4.9v4.8h4.8'),
    pause:p('M8.7 5.8v12.4 M15.3 5.8v12.4'),play:p('m7.7 4.9 10.6 7.1-10.6 7.1z')
  };shapes.table=shapes.grid;
  function svg(name,size=20){if(!Object.hasOwn(shapes,name))name='file';if(![16,20,24].includes(size))size=20;return '<svg class="ds-icon" data-icon="'+name+'" data-size="'+size+'" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">'+shapes[name]+'</svg>'}
  return Object.freeze({svg});
})();

/* A presentation preference, completely separate from language and project data.
   Synchronous head load paints the saved scheme before the first stylesheet. */
(()=>{
  const key='portfolio-discovery-is-dark',root=document.documentElement;
  let dark=false;
  try {dark=localStorage.getItem(key)==='true'}catch{}
  const icon=window.DiscoveryIcons.svg('theme',20);
  function paint(){root.dataset.theme=dark?'dark':'light';root.style.colorScheme=dark?'dark':'light';
    const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=dark?'#101010':'#ffffff';
    document.querySelectorAll('[data-theme-toggle]').forEach(button=>{if(!button.firstElementChild)button.innerHTML=icon;const label=root.lang==='en'?'Dark theme':'Тёмная тема';button.setAttribute('aria-label',label);button.title=label;button.setAttribute('aria-pressed',String(dark));});
  }
  paint();document.addEventListener('DOMContentLoaded',paint);window.addEventListener('discovery:locale',paint);
  document.addEventListener('click',e=>{if(!e.target.closest('[data-theme-toggle]'))return;dark=!dark;try{localStorage.setItem(key,String(dark))}catch{}paint()});
  window.addEventListener('storage',e=>{if(e.key!==key)return;dark=e.newValue==='true';paint()});
})();
