/* One screen-facing plate per existing route. Geometry at an 800 × 450 artboard:
   c=(447,227), radii=(176,162), w=83+74 cos θ, h≈.60w. No images or 3D runtime. */
window.SectionWheel=(()=>{
  let cleanup=()=>{},saved={phase:0},cardSet=[];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const mod=(a,n)=>(a%n+n)%n,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),pad=n=>String(n).padStart(2,'0');
  const arrow=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(d<0?'M19 12H5m6-6-6 6 6 6':'M5 12h14m-6-6 6 6-6 6')+'"/></svg>';
  function markup(items,en){cardSet=items;
    const label=en?'Section orbit':'Колесо разделов',prev=en?'Previous section':'Предыдущий раздел',next=en?'Next section':'Следующий раздел',tips=en?'Drag a card or use the arrow keys. Enter opens the selected section.':'Потяни карточку или используй стрелки. Enter открывает выбранный раздел.';
    const cards=items.map(({title,url},i)=>'<a class="wheel-plate tone-'+(i%6)+'" href="'+esc(url)+'" tabindex="-1" aria-hidden="true" draggable="false"><span class="plate-no">'+pad(i+1)+'</span><span class="plate-title">'+esc(title)+'</span></a>').join('');
    return '<div class="section-wheel" role="region" aria-label="'+label+'" data-en="'+Number(en)+'"><span class="wheel-sr" id="wheel-guide">'+tips+'</span><div class="wheel-stage" tabindex="0" role="group" aria-describedby="wheel-guide" aria-label="'+label+'"><div class="orbit-type" aria-hidden="true"><span>The</span><span>Discovery</span></div><div class="wheel-belt">'+cards+'</div></div><div class="wheel-console"><div class="wheel-switch"><button type="button" class="wheel-prev" aria-label="'+prev+'">'+arrow(-1)+'</button><button type="button" class="wheel-next" aria-label="'+next+'">'+arrow(1)+'</button></div><a class="wheel-current" href="'+esc(items[0].url)+'"><small class="wheel-index">01 / '+pad(items.length)+'</small><span class="wheel-title">'+esc(items[0].title)+'</span>'+arrow(1)+'</a><button type="button" class="wheel-play" aria-label="'+(en?'Pause rotation':'Приостановить вращение')+'"></button></div></div>';
  }
  function mount(el){if(!el)return;const items=cardSet,total=items.length,step=2*Math.PI/total,en=el.dataset.en==='1';
    const stage=el.querySelector('.wheel-stage'),tiles=[...el.querySelectorAll('.wheel-plate')],front=el.querySelector('.wheel-current'),caption=el.querySelector('.wheel-title'),idx=el.querySelector('.wheel-index'),play=el.querySelector('.wheel-play');
    const rm=matchMedia('(prefers-reduced-motion: reduce)'),controller=new AbortController(),on=(target,event,fn,opt={})=>target.addEventListener(event,fn,{...opt,signal:controller.signal});
    let phase=saved.phase??0,userPaused=saved.userPaused??false,reduced=rm.matches,frame=0,last=0,vel=0,goal=null,coasting=false;
    let drag=null,inside=true,hover=false,blockedClick=false,current=-1,factor=1,xunit=1,yunit=1,cx=0,cy=0,drawn=NaN,dead=false;
    function labelPlay(){const p=userPaused||reduced;play.dataset.paused=String(p);play.setAttribute('aria-label',reduced?(en?'Reduced motion enabled':'Включено ограничение анимации'):p?(en?'Resume rotation':'Возобновить вращение'):(en?'Pause rotation':'Приостановить вращение'));play.disabled=reduced;}
    const stations=[[270,253,158],[275,188,158],[310.5,137,157.5],[354.5,88.5,123],[415,72,81],[490.5,68.5,68.5],[551,95.5,45],[596.5,142,19.5],[619.5,203.5,10.5],[617,266.5,14],[589.5,325.5,27.5],[536.5,368,45],[480,385.5,56.5],[413,382,83.5],[341,357,134.5],[294,312.5,149.5]];
    function knot(v,d){const t=mod(v,stations.length),j=Math.floor(t),u=t-j;const at=k=>stations[mod(k,stations.length)][d],a=at(j-1),b=at(j),c=at(j+1),e=at(j+2);return .5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-e)*u*u+(-a+3*b-3*c+e)*u*u*u);}
    function paint(){if(phase===drawn)return;drawn=phase;
      tiles.forEach((card,i)=>{const orbit=(i-phase)*stations.length/total,c=Math.cos((i-phase)*step-Math.PI/20),w=clamp(knot(orbit,2),10,158);
        const x=cx+(knot(orbit,0)-447)*xunit,y=cy+(knot(orbit,1)-227)*yunit,s=w/157;
        card.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) translate(-50%,-50%) scale('+s.toFixed(4)+')';
        card.style.zIndex=String(2+Math.round((1+c)*500));});
      const i=mod(Math.round(phase),total);if(i!==current){current=i;tiles.forEach((card,j)=>card.classList.toggle("is-current",j===i));el.dataset.active=items[i].kind;front.href=items[i].url;caption.textContent=items[i].title;idx.textContent=pad(i+1)+' / '+pad(total);stage.setAttribute('aria-label',(en?'Section orbit: ':'Колесо разделов: ')+items[i].title);}
    }
    function wake(){if(!dead&&!frame&&inside&&!document.hidden)frame=requestAnimationFrame(tick)}
    function tick(t){frame=0;const dt=Math.min(.05,Math.max(0,last?(t-last)/1000:0));last=t;let again=false;
      if(!drag&&goal!==null){const gap=goal-phase;if(Math.abs(gap)<.001||reduced){phase=goal;goal=null;vel=0;}else{const omega=15,exp=Math.exp(-omega*dt),k=vel-omega*gap;phase=goal+(-gap+k*dt)*exp;vel=(vel-omega*k*dt)*exp;again=true;}}
      else if(!drag&&coasting){phase+=vel*dt;vel*=Math.exp(-dt/.24);if(Math.abs(vel)<.18||reduced){coasting=false;goal=Math.round(phase)}again=true;}
      else if(!drag&&!hover&&!userPaused&&!reduced&&(!el.contains(document.activeElement)||document.activeElement===play)){phase-=dt*(3.2/360)*total;again=true;}
      paint();if(again)wake();else last=0;
    }
    function redraw(){
      const w=stage.clientWidth,small=w<600;
      // The composition (including its two words) is the same width as the
      // content grid. Enlarge the pictured orbit as well, not just its canvas.
      // Keep individual plates undistorted; limit lens spacing to a gentle oval.
      const orbitW=w*(small?.995:.97);
      const maxH=small?w:Math.max(w*.62,Math.min(innerHeight*.79,w*.81));
      factor=Math.min(orbitW/434,maxH/357);
      // Solve for the painted extrema, not the belt's invisible CSS width.
      // Keep the 5:3 plate aspect and reference depth falloff unmodified.
      xunit=(orbitW-84.25*factor)/349.5;yunit=factor;
      const h=357*factor+Math.max(32,Math.min(68,w*.065));
      const left=-177*xunit-79*factor,right=172.5*xunit+5.25*factor;
      cx=w*.5-(left+right)*.5;cy=h*.5;
      stage.style.height=h.toFixed(2)+'px';el.style.setProperty('--plate-w',(157*factor)+'px');
      const outside=stage.getBoundingClientRect().left+cx+left;
      const word=small?Math.min(w*.058,22):Math.max(15,Math.min(w*.047,(outside-21)/1.8));
      el.style.setProperty('--orbit-scale',String(factor));el.style.setProperty('--orbit-word',word+'px');
      el.dataset.compact=String(small);
      if(small){el.style.setProperty('--orbit-title-x',(cx+18*xunit)+'px')}
      else {const wordWidth=el.querySelector('.orbit-type span:first-child').getBoundingClientRect().width;
        el.style.setProperty('--orbit-the',(cx+left-wordWidth-Math.max(13,word*.3))+'px');}
      el.style.setProperty('--orbit-discovery',(cx-12*xunit)+'px');
      drawn=NaN;paint();wake();}
    const resize=new ResizeObserver(redraw);resize.observe(stage);
    const visible=new IntersectionObserver(([e])=>{inside=e.isIntersecting;if(inside){last=0;wake()}else{cancelAnimationFrame(frame);frame=0;last=0}});visible.observe(el);
    function select(delta,absolute){userPaused=true;labelPlay();coasting=false;vel=0;goal=absolute===undefined?Math.round(goal??phase)+delta:Math.round(phase/total)*total+absolute;
      if(reduced){phase=goal;goal=null;paint()}else wake();}
    on(el.querySelector('.wheel-prev'),'click',()=>select(-1));on(el.querySelector('.wheel-next'),'click',()=>select(1));
    on(play,'click',()=>{userPaused=!userPaused;hover=false;labelPlay();last=0;wake()});
    on(stage,'keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;if(['ArrowRight','ArrowDown'].includes(e.key))select(1);else if(['ArrowLeft','ArrowUp'].includes(e.key))select(-1);else if(e.key==='Home')select(0,0);else if(e.key==='End')select(0,total-1);else if(e.key==='Enter')front.click();else return;e.preventDefault()});
    const angle=e=>{const r=stage.getBoundingClientRect(),nx=(cx-(e.clientX-r.left))/(176*xunit),ny=(cy-(e.clientY-r.top))/(162*yunit);return Math.hypot(nx,ny)<.34?null:Math.atan2(ny,nx)};
    on(stage,'pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,lastT:e.timeStamp,a:angle(e),onPlate:!!e.target.closest('.wheel-plate'),moved:false};coasting=false;goal=null;vel=0;blockedClick=false;});
    on(stage,'pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved){if(Math.hypot(dx,dy)<5)return;if(e.pointerType==='touch'&&!drag.onPlate&&Math.abs(dy)>Math.abs(dx)){drag=null;return}drag.moved=true;stage.setPointerCapture(e.pointerId);stage.classList.add('is-dragging');}const a=angle(e);const delta=(a===null||drag.a===null)?-(e.clientX-drag.lastX)/(118*factor):-Math.atan2(Math.sin(a-drag.a),Math.cos(a-drag.a))/step;const dt=Math.max(.012,(e.timeStamp-drag.lastT)/1000);phase+=delta;vel=clamp(.65*vel+.35*delta/dt,-total*.31,total*.31);drag.a=a;drag.lastX=e.clientX;drag.lastY=e.clientY;drag.lastT=e.timeStamp;paint();});
    function release(e,cancel=false){if(!drag||e.pointerId!==drag.id)return;if(drag.moved){blockedClick=true;userPaused=true;labelPlay();if(cancel||reduced||e.timeStamp-drag.lastT>95)vel=0;if(!reduced&&Math.abs(vel)>.18){coasting=true}else{goal=Math.round(phase);if(reduced){phase=goal;goal=null;paint()}}}stage.classList.remove('is-dragging');if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);drag=null;last=0;wake();}
    on(window,'pointerup',e=>release(e));on(window,'pointercancel',e=>release(e,true));on(stage,'click',e=>{if(blockedClick){blockedClick=false;e.preventDefault();e.stopPropagation()}},{capture:true});on(stage,'dragstart',e=>e.preventDefault());
    on(stage,'wheel',e=>{if(e.ctrlKey||(!e.shiftKey&&Math.abs(e.deltaX)<=Math.abs(e.deltaY)))return;e.preventDefault();goal=null;coasting=false;vel=0;userPaused=true;labelPlay();phase+=clamp((e.deltaX||e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?stage.clientWidth:1)/(118*factor),-2,2);paint()},{passive:false});
    on(stage,'pointerover',e=>{if(e.pointerType==='mouse')hover=!!e.target.closest('.wheel-plate')});on(stage,'pointerout',e=>{if(e.pointerType==='mouse'&&!e.relatedTarget?.closest?.('.wheel-plate')){hover=false;last=0;wake()}});
    on(el,'focusout',()=>queueMicrotask(wake));on(document,'visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0}else{last=0;wake()}});
    on(rm,'change',e=>{reduced=e.matches;vel=0;coasting=false;labelPlay();wake()});labelPlay();redraw();
    cleanup=()=>{dead=true;saved={phase:mod(phase,total),userPaused};controller.abort();visible.disconnect();resize.disconnect();cancelAnimationFrame(frame)};
  }
  return {markup,mount,destroy(){cleanup();cleanup=()=>{}}};
})();
