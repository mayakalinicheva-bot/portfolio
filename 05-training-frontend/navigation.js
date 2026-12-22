/* One top bar, two depths. Links remain links; the interpolated flyout is
   merely a second route into the same documents, tabs and graph nodes. */
window.DiscoveryNavigation=(()=>{
  let nestedOwner=null;
  let getSections=null,owner=null,mode='',hoverTimer,closeTimer,restore=false,hoverOpened=false;
  const bar=document.querySelector('.topbar'),shelf=document.querySelector('#sectionFlyout'),veil=document.querySelector('.nav-veil'),all=document.querySelector('[data-action="menu"]'),full=document.querySelector('#topMenu');
  const shortcuts=[...bar.querySelectorAll('.top-shortcuts a')];
  const hoverDevice=matchMedia('(hover:hover) and (pointer:fine)');
  const cancel=()=>{clearTimeout(hoverTimer);clearTimeout(closeTimer)};
  function fold(returnFocus=false){
    cancel();const before=owner;nestedOwner?.setAttribute('aria-expanded','false');nestedOwner=null;owner=null;mode='';hoverOpened=false;
    shelf.hidden=true;full.hidden=true;veil.hidden=true;bar.removeAttribute('data-open');
    all.setAttribute('aria-expanded','false');shortcuts.forEach(a=>a.setAttribute('aria-expanded','false'));
    if(returnFocus&&before){restore=true;before.focus({preventScroll:true});restore=false;}
  }
  function show(trigger,via='key'){
    if(!getSections)return;cancel();if(owner===trigger&&mode){if(via!=='hover')hoverOpened=false;return}
    document.dispatchEvent(new Event('discovery:navigation-open'));nestedOwner?.setAttribute('aria-expanded','false');nestedOwner=null;const k=trigger===all?'all':trigger.hash.slice(2);
    owner=trigger;mode=k;hoverOpened=via==='hover';bar.dataset.open=k;
    shortcuts.forEach(a=>a.setAttribute('aria-expanded',String(a===trigger)));all.setAttribute('aria-expanded',String(k==='all'));
    shelf.hidden=k==='all';full.hidden=k!=='all';veil.hidden=false;
    if(k!=='all')shelf.innerHTML=getSections(k);
  }
  function nested(kind,trigger){
    if(!getSections)return;cancel();document.dispatchEvent(new Event('discovery:navigation-open'));nestedOwner=trigger;trigger.setAttribute('aria-expanded','true');owner=all;mode=kind;hoverOpened=false;bar.dataset.open=kind;
    full.hidden=true;shelf.hidden=false;veil.hidden=false;all.setAttribute('aria-expanded','true');
    const en=document.documentElement.lang==='en';
    shelf.innerHTML='<div class="fly-return"><button type="button" data-dir-return>'+window.DiscoveryIcons.svg('back',16)+(en?'All sections':'Все разделы')+'</button></div>'+getSections(kind);
    shelf.scrollTop=0;shelf.querySelector('[data-dir-return]').focus({preventScroll:true});
  }
  function returnToDirectory(){const previous=nestedOwner;owner=null;show(all,'key');previous?.focus({preventScroll:true})}
  full.addEventListener('click',e=>{const b=e.target.closest('[data-dir-deep]');if(b){nested(b.dataset.dirDeep,b)}});
  shelf.addEventListener('click',e=>{if(e.target.closest('[data-dir-return]'))returnToDirectory()});
  function desktop(){return hoverDevice.matches&&shortcuts.some(a=>a.offsetWidth)}
  function resetMark(link){const hash=link.hash;if(!hash.startsWith('#/'))return;
    if(typeof scrollPositions!=='undefined')scrollPositions.delete(hash);
    if(hash===location.hash){document.querySelector('#content').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}
  }
  for(const a of shortcuts){a.setAttribute('aria-controls','sectionFlyout');a.setAttribute('aria-expanded','false')}
  let touchPending=null;
  for(const trigger of [...shortcuts,all]){
    if(trigger!==all)trigger.addEventListener('pointerdown',e=>{touchPending=e.pointerType==='touch'&&owner!==trigger?trigger:null});
    trigger.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'||!desktop())return;cancel();hoverTimer=setTimeout(()=>show(trigger,'hover'),mode?0:95)});
    trigger.addEventListener('focus',()=>{if(!restore&&desktop()&&trigger!==all&&trigger.matches(':focus-visible'))show(trigger,'key')});
    trigger.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key===' '||(e.key==='Tab'&&!e.shiftKey&&owner===trigger&&trigger!==all)){e.preventDefault();show(trigger,'key');[...(trigger===all?full:shelf).querySelectorAll('button:not(:disabled),a[href]')].find(x=>x.offsetWidth)?.focus();}});
  }
  veil.addEventListener('pointerdown',()=>fold());
  veil.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&desktop()){clearTimeout(hoverTimer);closeTimer=setTimeout(()=>fold(),210)}});
  bar.addEventListener('pointerenter',cancel);
  bar.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&desktop()){clearTimeout(hoverTimer);if(!bar.contains(document.activeElement)||document.activeElement===owner)closeTimer=setTimeout(()=>fold(),210)}});
  bar.addEventListener('pointerover',e=>{if(e.target.closest('#sectionFlyout,#topMenu'))cancel();else if(e.target.closest('.topbar-right,.wordmark')){cancel();if(mode&&desktop())fold()}});
  document.addEventListener('pointerdown',e=>{if(mode&&!bar.contains(e.target))fold()});
  document.addEventListener('focusin',e=>{if(mode&&(!bar.contains(e.target)||e.target.closest('.topbar-right,.wordmark')))fold()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mode){e.preventDefault();e.stopImmediatePropagation();if(nestedOwner)returnToDirectory();else fold(true)}},true);
  bar.addEventListener('click',e=>{if(touchPending&&touchPending.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();const a=touchPending;touchPending=null;show(a,'touch')}},true);
  shelf.addEventListener('keydown',e=>{
    if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
      const links=[...shelf.querySelectorAll('[data-dir-return],a[href]')].filter(a=>a.offsetWidth);const i=links.indexOf(document.activeElement);
      const k=e.key==='Home'?0:e.key==='End'?links.length-1:(i+(e.key==='ArrowDown'?1:-1)+links.length)%links.length;
      e.preventDefault();links[k]?.focus();return
    }if(e.key!=='Tab')return;const ls=[...shelf.querySelectorAll('[data-dir-return],a[href]')],first=ls[0],last=ls.at(-1),tr=owner;
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();fold(true)}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();fold();([...shortcuts,all].slice(shortcuts.indexOf(tr)+1).find(x=>x.offsetWidth)||all).focus();}
  });
  bar.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;resetMark(a);fold()});
  window.addEventListener('hashchange',()=>fold());
  window.addEventListener('resize',()=>{if(owner&&owner!==all&&!owner.offsetWidth)fold()});
  window.addEventListener('discovery:locale',()=>{if(mode)fold()});
  function allSections(open,returnFocus=false){if(open||mode==='all'&&hoverOpened&&returnFocus===false&&document.activeElement===all){if(mode==='all'&&hoverOpened){hoverOpened=false;return}show(all,'click')}else fold(returnFocus)}
  return {update(producer){getSections=producer},allSections,close:fold};
})();
