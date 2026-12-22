/* A cylindrical contact sheet. No scene engine, third-party scripts or content model. */
window.SectionWheel=(()=>{
  let cleanup=()=>{},saved={phase:0},cardSet=[];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const mod=(a,n)=>(a%n+n)%n,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const pad=n=>String(n).padStart(2,'0');
  const arrow=(direction)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" aria-hidden="true"><path d="'+(direction<0?'M19 12H5m6-6-6 6 6 6':'M5 12h14m-6-6 6 6-6 6')+'"/></svg>';
  function markup(items,en){
    cardSet=items;
    const label=en?'Section wheel':'Колесо разделов',prev=en?'Previous section':'Предыдущий раздел',next=en?'Next section':'Следующий раздел',tips=en?'Drag or use the arrow keys. Enter opens the selected section.':'Потяни в сторону или используй стрелки. Enter открывает выбранный раздел.';
    // Three runs create the continuous, shallow ring without adding duplicate tab stops.
    const cards=Array.from({length:3},()=>items.map(({kind,title,url},i)=>'<a class="wheel-plate" href="'+esc(url)+'" tabindex="-1" aria-hidden="true" draggable="false"><img src="assets/plates/'+esc(kind)+'.svg" width="320" height="240" alt="" draggable="false"><span class="plate-caption"><small>'+pad(i+1)+'</small><b>'+esc(title)+'</b></span></a>').join('')).join('');
    return '<div class="section-wheel" role="region" aria-label="'+label+'" data-en="'+(en?1:0)+'"><span class="wheel-sr" id="wheel-guide">'+tips+'</span><div class="wheel-stage" tabindex="0" role="group" aria-describedby="wheel-guide" aria-label="'+label+'"><div class="wheel-belt">'+cards+'</div></div><div class="wheel-console"><div class="wheel-switch"><button type="button" class="wheel-prev" aria-label="'+prev+'">'+arrow(-1)+'</button><button type="button" class="wheel-next" aria-label="'+next+'">'+arrow(1)+'</button></div><a class="wheel-current" href="'+esc(items[0].url)+'"><small class="wheel-index">01 / '+pad(items.length)+'</small><span class="wheel-title">'+esc(items[0].title)+'</span>'+arrow(1)+'</a><button type="button" class="wheel-play" aria-label="'+(en?'Pause rotation':'Приостановить вращение')+'"></button></div></div>';
  }
  function mount(el){
    if(!el)return;const items=cardSet,stage=el.querySelector('.wheel-stage'),tiles=[...el.querySelectorAll('.wheel-plate')],total=items.length;
    const rad=180/Math.PI,front=el.querySelector('.wheel-current'),caption=el.querySelector('.wheel-title'),idx=el.querySelector('.wheel-index'),play=el.querySelector('.wheel-play');
    const en=el.dataset.en==='1',rm=matchMedia('(prefers-reduced-motion: reduce)'),controller=new AbortController(),sig=controller.signal;
    let phase=saved.phase||0,goal=null,frame=0,last=0,vel=0,drag=null,over=false,inside=true,blockedClick=false,userPaused=saved.userPaused??false;
    let current=-1,tile=160,radius=1036,n=tiles.length,step=2*Math.PI/n,reduced=rm.matches,dead=false,drawn=NaN;
    const paused=()=>reduced||userPaused;
    const labelPlay=()=>{const p=paused();play.dataset.paused=String(p);play.setAttribute('aria-label',reduced?(en?'Reduced motion enabled':'Включено ограничение анимации'):p?(en?'Resume rotation':'Возобновить вращение'):(en?'Pause rotation':'Приостановить вращение'));play.disabled=reduced;};
    function paint(){
      if(phase===drawn)return;drawn=phase;
      for(let j=0;j<n;j++){
        const a=(j-phase)*step,cos=Math.cos(a),x=radius*Math.sin(a),z=radius*(cos-1);
        // Keep the rear arc readable rather than exposing mirrored text.
        const face=mod(a*rad+90,180)-90,depth=(1+cos)*.5;
        tiles[j].style.transform='translate3d('+x.toFixed(2)+'px,0,'+z.toFixed(2)+'px) rotateY('+face.toFixed(3)+'deg)';
        const rear=n===total?.15:.065;tiles[j].style.opacity=(rear+(1-rear)*depth**1.55).toFixed(3);
        tiles[j].style.pointerEvents=depth>.48?'auto':'none';
      }
      const i=mod(Math.round(phase),total);
      if(i!==current){current=i;el.dataset.active=items[i].kind;front.href=items[i].url;caption.textContent=items[i].title;idx.textContent=pad(i+1)+' / '+pad(total);stage.setAttribute('aria-label',(en?'Section wheel: ':'Колесо разделов: ')+items[i].title);}
    }
    function wake(){if(!dead&&!frame&&inside&&!document.hidden)frame=requestAnimationFrame(tick)}
    function tick(t){
      frame=0;const dt=Math.min(.05,Math.max(0,last?(t-last)/1000:0));last=t;
      let again=false;
      if(!drag&&goal!==null){const gap=goal-phase;if(Math.abs(gap)<.001||reduced){phase=goal;goal=null;}else{phase+=gap*(1-Math.exp(-11*dt));again=true;}}
      else if(!drag&&Math.abs(vel)>.015&&!reduced){phase+=vel*dt;vel*=Math.exp(-5.3*dt);again=true;}
      else if(!drag&&!over&&!paused()&&(!el.contains(document.activeElement)||document.activeElement===play)){phase+=dt*.32;again=true;}
      paint();if(again)wake();else last=0;
    }
    const redraw=()=>{const w=stage.clientWidth;n=w<=640?total:w<=960?2*total:tiles.length;step=2*Math.PI/n;tile=Math.round(w<=640?clamp(w*.26,82,120):clamp(w*.126,126,160));radius=(tile+(w<=640?6:20))*n/(2*Math.PI);tiles.forEach((v,i)=>{v.hidden=i>=n});el.style.setProperty('--wheel-card',tile+'px');drawn=NaN;paint();wake()};
    const observe=new ResizeObserver(redraw);observe.observe(stage);
    const visible=new IntersectionObserver(([e])=>{inside=e.isIntersecting;if(inside){last=0;wake()}else{cancelAnimationFrame(frame);frame=0;last=0;}});visible.observe(el);
    const on=(target,event,fn,opt={})=>target.addEventListener(event,fn,{...opt,signal:sig});
    function select(delta,absolute){vel=0;userPaused=true;labelPlay();goal=absolute===undefined?Math.round(goal??phase)+delta:Math.round(phase/total)*total+absolute;if(reduced){phase=goal;goal=null;paint()}else wake();}
    on(el.querySelector('.wheel-prev'),'click',()=>select(-1));on(el.querySelector('.wheel-next'),'click',()=>select(1));
    on(play,'click',()=>{userPaused=!userPaused;over=false;labelPlay();last=0;wake()});
    on(stage,'keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowRight')select(1);else if(e.key==='ArrowLeft')select(-1);else if(e.key==='Home')select(0,0);else if(e.key==='End')select(0,total-1);else if(e.key==='Enter'){front.click()}else return;e.preventDefault()});
    on(stage,'pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,origin:phase,last:e.timeStamp,prev:phase,moved:false};goal=null;vel=0;blockedClick=false;});
    on(stage,'pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved){if(Math.abs(dy)>6&&Math.abs(dy)>Math.abs(dx)){drag=null;return}if(Math.abs(dx)<5)return;drag.moved=true;stage.setPointerCapture(e.pointerId);stage.classList.add('is-dragging');}phase=drag.origin-dx/(tile*.88);let dt=Math.max(.012,(e.timeStamp-drag.last)/1000);vel=clamp(.65*vel+.35*(phase-drag.prev)/dt,-10,10);drag.prev=phase;drag.last=e.timeStamp;paint();});
    function release(e,cancel=false){if(!drag||e.pointerId!==drag.id)return;if(drag.moved){blockedClick=true;userPaused=true;labelPlay();if(cancel||e.timeStamp-drag.last>100||reduced)vel=0;}stage.classList.remove('is-dragging');if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);drag=null;last=0;wake();}
    on(window,'pointerup',e=>release(e));on(window,'pointercancel',e=>release(e,true));
    on(stage,'click',e=>{if(blockedClick){blockedClick=false;e.preventDefault();e.stopPropagation()}}, {capture:true});
    on(stage,'dragstart',e=>e.preventDefault());
    on(stage,'wheel',e=>{if(e.ctrlKey||(!e.shiftKey&&Math.abs(e.deltaX)<=Math.abs(e.deltaY)))return;const delta=e.deltaX||e.deltaY;if(delta===0)return;e.preventDefault();goal=null;vel=0;userPaused=true;labelPlay();phase+=clamp(delta*(e.deltaMode===1?16:e.deltaMode===2?stage.clientWidth:1)/tile,-2.5,2.5);paint();},{passive:false});
    on(el,'mouseenter',()=>{over=true});on(el,'mouseleave',()=>{over=false;last=0;wake()});on(el,'focusout',()=>{queueMicrotask(wake)});
    on(document,'visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0}else {last=0;wake()}});on(rm,'change',e=>{reduced=e.matches;vel=0;labelPlay();wake()});
    labelPlay();redraw();cleanup=()=>{dead=true;saved={phase:mod(phase,total),userPaused};controller.abort();observe.disconnect();visible.disconnect();cancelAnimationFrame(frame);};
  }
  return {markup,mount,destroy(){cleanup();cleanup=()=>{}}};
})();
