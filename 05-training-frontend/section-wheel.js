/* One screen-facing plate per existing route. Geometry at an 800 × 450 artboard:
   c=(447,227), radii=(176,162), w=83+74 cos θ, h≈.60w. No images or 3D runtime. */
window.SectionWheel=(()=>{
  let cleanup=()=>{},saved={phase:0},cardSet=[];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const mod=(a,n)=>(a%n+n)%n,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),pad=n=>String(n).padStart(2,'0');
  const arrow=d=>window.DiscoveryIcons.svg(d<0?'back':'arrow',20);
  function markup(items,en){cardSet=items;
    const label=en?'Section orbit':'Колесо разделов',prev=en?'Previous section':'Предыдущий раздел',next=en?'Next section':'Следующий раздел',tips=en?'Drag a card to turn in space. Shift-drag or twist with two fingers to roll. W/S, A/D, Q/E turn on three axes; R restores the view. Arrow keys select a section; Enter opens it.':'Тяни карточку для поворота в пространстве. Shift или два пальца — крен. W/S, A/D, Q/E поворачивают по трём осям; R возвращает вид. Стрелки выбирают раздел, Enter открывает.';
    const keySections=new Set(['documents','researchHub','hypotheses','entities','matrix']);
    const researchSections=new Set(['researchPlan','researchInterviews','researchSurveys','researchAnalysis','research']),modelSections=new Set(['crud','decisions']);
    const families=en?{primary:'Main section',research:'Research',model:'Product model',neutral:'Workspace and project'}:{primary:'Основной раздел',research:'Исследования',model:'Модель продукта',neutral:'Проект и рабочее пространство'};
    const cards=items.map(({title,url,kind},i)=>{const family=keySections.has(kind)?'primary':researchSections.has(kind)?'research':modelSections.has(kind)?'model':'neutral';
      return '<a class="wheel-plate tone-'+(i%6)+(family==='primary'?' wheel-key':'')+'" data-family="'+family+'" title="'+esc(families[family]+' · '+title)+'" href="'+esc(url)+'" tabindex="-1" aria-hidden="true" draggable="false"><span class="plate-no">'+pad(i+1)+'</span><span class="plate-title">'+esc(title)+'</span></a>';}).join('');
    const clips='<svg class="wheel-clips" width="0" height="0" aria-hidden="true" focusable="false"><defs>'+items.map((_,i)=>'<clipPath id="wheel-lip-'+i+'" clipPathUnits="objectBoundingBox"><path d="M0 0H1V1H0Z"/></clipPath>').join('')+'</defs></svg>';
    return '<div class="section-wheel" role="region" aria-label="'+label+'" data-en="'+Number(en)+'"><span class="wheel-sr" id="wheel-guide">'+tips+'</span><p class="wheel-brand" lang="en">The Discovery</p><div class="wheel-stage" tabindex="0" role="group" aria-describedby="wheel-guide" aria-label="'+label+'"><div class="wheel-belt">'+clips+cards+'</div></div><div class="wheel-console"><div class="wheel-switch"><button type="button" class="wheel-prev" aria-label="'+prev+'">'+arrow(-1)+'</button><button type="button" class="wheel-next" aria-label="'+next+'">'+arrow(1)+'</button></div><a class="wheel-current" href="'+esc(items[0].url)+'"><small class="wheel-index">01 / '+pad(items.length)+'</small><span class="wheel-title">'+esc(items[0].title)+'</span>'+window.DiscoveryIcons.svg('external',16)+'</a><button type="button" class="wheel-play" aria-label="'+(en?'Pause rotation':'Приостановить вращение')+'"></button><button type="button" class="wheel-reset" aria-label="'+(en?'Reset 3D view':'Вернуть исходный ракурс')+'" title="'+(en?'Reset 3D view (R)':'Вернуть ракурс (R)')+'">'+window.DiscoveryIcons.svg('fit',16)+'</button></div><p class="wheel-gesture-hint">'+(en?'Drag to turn in 3D · Shift-drag or twist with two fingers to roll':'Тяни для поворота в 3D · Shift или два пальца для крена')+'</p></div>';
  }
  // Camera space has +Z toward the viewer. Unit quaternions rotate the orbit,
  // not the DOM/camera; the object's own cyclic phase is an independent clock.
  const unit=a=>{const m=Math.hypot(...a)||1;return a.map(v=>v/m)},add=(a,b)=>a.map((v,i)=>v+b[i]),times=(a,s)=>a.map(v=>v*s);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0);
  const mul=(a,b)=>unit([...add(add(times(a.slice(0,3),b[3]),times(b.slice(0,3),a[3])),cross(a,b)),a[3]*b[3]-dot(a.slice(0,3),b)]);
  const axis=(v,ang)=>[...times(unit(v),Math.sin(ang/2)),Math.cos(ang/2)];
  const turn=(q,v)=>{const a=q.slice(0,3),t=times(cross(a,v),2);return add(v,add(times(t,q[3]),cross(a,t)))};
  const identity=()=>[0,0,0,1], shortest=(a,b)=>{let v=cross(a,b),d=clamp(dot(a,b),-1,1);if(d<-.99999)return axis(cross(a,Math.abs(a[0])<.9?[1,0,0]:[0,1,0]),Math.PI);return unit([...v,1+d])};
  const stations=[[270,253,158],[275,188,158],[310.5,137,157.5],[354.5,88.5,123],[415,72,81],[490.5,68.5,68.5],[551,95.5,45],[596.5,142,19.5],[619.5,203.5,10.5],[617,266.5,14],[589.5,325.5,27.5],[536.5,368,45],[480,385.5,56.5],[413,382,83.5],[341,357,134.5],[294,312.5,149.5]];
  function knot(v,d){const t=mod(v,stations.length),j=Math.floor(t),u=t-j,at=k=>stations[mod(k,stations.length)][d],a=at(j-1),b=at(j),c=at(j+1),e=at(j+2);return .5*(2*b+(-a+c)*u+(2*a-5*b+4*c-e)*u*u+(-a+3*b-3*c+e)*u*u*u);}
  function mount(el){if(!el)return;
    const items=cardSet,total=items.length,en=el.dataset.en==='1',stage=el.querySelector('.wheel-stage'),tiles=[...el.querySelectorAll('.wheel-plate')],front=el.querySelector('.wheel-current'),caption=el.querySelector('.wheel-title'),idx=el.querySelector('.wheel-index'),play=el.querySelector('.wheel-play'),reset=el.querySelector('.wheel-reset');
    const rm=matchMedia('(prefers-reduced-motion: reduce)'),controller=new AbortController(),on=(target,event,fn,opt={})=>target.addEventListener(event,fn,{...opt,signal:controller.signal});
    let q=saved.q||identity(),phase=saved.phase??0,userPaused=saved.userPaused??false,reduced=rm.matches,frame=0,last=0,dead=false,visible=true;
    let tapTimer=0,spinKick=0,gestureAxis=null,lastWheel=-Infinity,angular=[0,0,0],restoring=false,phaseGoal=null,phaseVelocity=0,current=-1,blockedClick=false;
    let factor=1,xunit=1,yunit=1,cx=0,cy=0,width=1,height=1,rect,dirty=true;
    const touches=new Map(),lips=[...el.querySelectorAll('.wheel-clips path')],springs=tiles.map(()=>({x:null,y:null,a:0,b:0,u:0,v:0,r:0,h:0,rv:0,hv:0,curved:false}));
    tiles.forEach((card,i)=>{card.style.clipPath='url(#wheel-lip-'+i+')'});
    // Store the extension as a symmetric traceless tensor (a,b), not an angle:
    // crossing +/-pi cannot make the card flip. Stable critically damped step.
    function spring(x,v,target,dt){const w=18,d=x-target,k=v+w*d,e=Math.exp(-w*dt);return [target+(d+k*dt)*e,(v-w*k*dt)*e]}
    function labelPlay(){const p=userPaused||reduced;play.dataset.paused=String(p);play.innerHTML=window.DiscoveryIcons.svg(p?'play':'pause',16);play.setAttribute('aria-label',reduced?(en?'Reduced motion enabled':'Включено ограничение анимации'):p?(en?'Resume rotation':'Возобновить вращение'):(en?'Pause rotation':'Приостановить вращение'));play.disabled=reduced;}
    function clearElastic(){for(const s of springs)Object.assign(s,{x:null,y:null,a:0,b:0,u:0,v:0,r:0,h:0,rv:0,hv:0})}
    const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
    function paint(dt=0){const lens=550;let best=0,max=-Infinity,xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
      const angle=2*Math.acos(clamp(Math.abs(q[3]),0,1)),manual=smooth(angle/.82);
      const pts=tiles.map((card,i)=>{const t=(i-phase)*16/total,w0=knot(t,2),z0=(w0-84)/.74,n=1-z0/lens;
        const v=turn(q,[(knot(t,0)-447)*n,(knot(t,1)-227)*n,z0]),p=lens/(lens-v[2]),x=v[0]*p*xunit,y=v[1]*p*yunit;
        // Exact poster proportion at the home camera. When exploring, use a soft
        // depth response instead of hitting two width limits on half the deck.
        const w=w0+(78+53*Math.tanh(v[2]/137)-w0)*manual,depth=v[2];
        const score=depth+2*Math.cos((i-phase)*2*Math.PI/total);if(score>max){best=i;max=score}
        return {x,y,z:depth,w};});
      // Separate projection from orientation: the unit quaternion and local orbit
      // clock stay physically independent. Optical opening expands only the short
      // principal direction of the projected track, continuously and without an
      // eigenvector sign switch; at home it is exactly the identity transform.
      const mx=pts.reduce((a,p)=>a+p.x,0)/total,my=pts.reduce((a,p)=>a+p.y,0)/total;
      let a=0,b=0,c=0;for(const p of pts){const x=p.x-mx,y=p.y-my;a+=x*x;b+=x*y;c+=y*y}
      const d=Math.hypot(a-c,2*b),lo=Math.max(.0001,(a+c-d)/2),hi=Math.max(.001,(a+c+d)/2),aspect=Math.sqrt(lo/hi);
      const target=.54,open=manual*smooth((target-aspect)/.34),gain=open*(Math.min(7,target/aspect)-1),axisA=(hi-a)/(d||1),axisB=-b/(d||1),axisC=(hi-c)/(d||1);
      if(gain>0)for(const p of pts){const x=p.x-mx,y=p.y-my;p.x+=gain*(axisA*x+axisB*y);p.y+=gain*(axisB*x+axisC*y)}
      // Collision-aware editorial spacing, not a velocity-driven re-layout. A
      // fixed number of symmetric passes gives the same view at the same pose.
      if(manual>.00001){const density=new Array(total).fill(0);
        for(let i=0;i<total;i++)for(let j=i+1;j<total;j++){const h=(pts[i].w+pts[j].w)*factor*.5,t=Math.max(Math.abs(pts[i].x-pts[j].x)/h,Math.abs(pts[i].y-pts[j].y)/(h*.604)),n=smooth((1.14-t)/.8);density[i]=Math.max(density[i],n);density[j]=Math.max(density[j],n)}
        pts.forEach((p,i)=>{p.w*=1-manual*.23*density[i]});
        for(let pass=0;pass<4;pass++){const shifts=pts.map(()=>[0,0]);for(let i=0;i<total;i++)for(let j=i+1;j<total;j++){
          const a=pts[i],b=pts[j],h=(a.w+b.w)*factor*.5;
          let dx=b.x-a.x,dy=(b.y-a.y)/.604;
          // If two projections coincide, real depth plus contact phase resolves
          // their direction without random jitter or forcing a hidden 2-D row.
          const ang=(i+j-2*phase)*Math.PI/total;const soft=Math.exp(-(dx*dx+dy*dy)/(h*h*.12));dx+=soft*.16*h*Math.cos(ang);dy+=soft*.16*h*Math.sin(ang);
          const length=Math.hypot(dx,dy),push=Math.max(0,1.04*h-length)*manual*.26;if(!push)continue;
          const sx=push*dx/(length||1),sy=.604*push*dy/(length||1);shifts[i][0]-=sx;shifts[i][1]-=sy;shifts[j][0]+=sx;shifts[j][1]+=sy;
        }pts.forEach((p,i)=>{p.x+=shifts[i][0];p.y+=shifts[i][1]})}
      }
      for(const p of pts){p.s=p.w/157;const hw=p.w*factor*.5,hh=hw*.604;xmin=Math.min(xmin,p.x-hw);xmax=Math.max(xmax,p.x+hw);ymin=Math.min(ymin,p.y-hh);ymax=Math.max(ymax,p.y+hh)}
      const tilted=smooth(angle/.32),margin=tilted*(width<600?3:6),fit=Math.min(1,(width-2*margin)/(xmax-xmin),(height-2*margin)/(ymax-ymin));
      const ox=cx+(width/2-(xmin+xmax)/2*fit-cx)*tilted,oy=cy+(height/2-(ymin+ymax)/2*fit-cy)*tilted;
      let settling=false,ax=Infinity,bx=-Infinity,ay=Infinity,by=-Infinity;const rendered=[];
      pts.forEach(({x,y,z,s},i)=>{const card=tiles[i],st=springs[i],px=ox+x*fit,py=oy+y*fit,dx=st.x===null?0:px-st.x,dy=st.y===null?0:py-st.y;st.x=px;st.y=py;
        const len=Math.hypot(dx,dy),speed=dt>0?len/(Math.max(1,width)*dt):0;
        // Limit deformation on distant plates so their small labels remain legible.
        const stretchLimit=.12+.085*clamp(s*fit,0,1);
        const amp=!reduced&&dt>0?stretchLimit*(1-Math.exp(-Math.max(0,speed-.007)*3.25)):0,inv=len>1e-5?1/(len*len):0;
        const ta=amp*(dx*dx-dy*dy)*inv,tb=amp*2*dx*dy*inv;
        if(!reduced&&dt>0){[st.a,st.u]=spring(st.a,st.u,ta,dt);[st.b,st.v]=spring(st.b,st.v,tb,dt);[st.r,st.rv]=spring(st.r,st.rv,len?amp*dx/len:0,dt);[st.h,st.hv]=spring(st.h,st.hv,len?amp*dy/len:0,dt)}
        const stretch=Math.min(.205,Math.hypot(st.a,st.b));if(stretch>.0002||Math.hypot(st.u,st.v)>.002)settling=true;
        const k=stretch/(Math.hypot(st.a,st.b)||1),a=st.a*k,b=st.b*k,diag=1+stretch*.34,xx=diag+a*.66,yy=diag-a*.66,xy=b*.66,det=xx*yy-xy*xy;
        const hw=157*factor*s*fit*.5,hh=hw*.604,ew=Math.abs(xx)*hw+Math.abs(xy)*hh,eh=Math.abs(xy)*hw+Math.abs(yy)*hh;
        ax=Math.min(ax,px-ew);bx=Math.max(bx,px+ew);ay=Math.min(ay,py-eh);by=Math.max(by,py+eh);
        rendered.push({px,py,ew,eh,s:s*fit,m:' matrix('+xx.toFixed(5)+','+xy.toFixed(5)+','+xy.toFixed(5)+','+yy.toFixed(5)+',0,0)'});
        if(!reduced){const inverse='matrix('+(yy/det).toFixed(5)+','+(-xy/det).toFixed(5)+','+(-xy/det).toFixed(5)+','+(xx/det).toFixed(5)+',0,0)';card.style.setProperty('--ink-correction',inverse)}else card.style.removeProperty('--ink-correction');
        // A weighted free edge lags behind the leading edge. A curved outline,
        // not an image or a CSS squash, catches and releases with its own drag.
        if(stretch>.0004&&!reduced){const mag=Math.max(.001,Math.hypot(st.r,st.h)),rx=st.r/mag,ry=st.h/mag,bow=.091*stretch/.205;
          const t=bow*(1+.58*ry),bt=bow*(1-.58*ry),l=.59*bow*(1+.58*rx),r=.59*bow*(1-.58*rx),u=.5-.19*rx,v=.5-.19*ry,f=x=>x.toFixed(4);
          // The ink is counter-sheared, so its rightmost letter can move down
          // even when the box's own bottom padding is unchanged. Protect the
          // actual letter envelope, not just its unwarped baseline. These are
          // translations only and do not reflow the text during a gesture.
          const slope=Math.abs(xy/det),extraY=slope*.435+Math.max(0,xx/det-1)*.16;
          const safe=(dip,extent,w=.604)=>Math.max(0,dip*w+extent+.014-.069)*157*factor;
          card.style.setProperty('--ink-tail',(-safe(bt,extraY)).toFixed(3)+'px');
          card.style.setProperty('--ink-head',safe(t,slope*.1+Math.max(0,xx/det-1)*.05).toFixed(3)+'px');
          lips[i].setAttribute('d','M0 0 Q'+f(u)+' '+f(2*t)+' 1 0 Q'+f(1-2*r)+' '+f(v)+' 1 1 Q'+f(u)+' '+f(1-2*bt)+' 0 1 Q'+f(2*l)+' '+f(v)+' 0 0Z');st.curved=true;
        }else if(st.curved){lips[i].setAttribute('d','M0 0H1V1H0Z');card.style.removeProperty('--ink-tail');card.style.removeProperty('--ink-head');st.curved=false}
        card.dataset.depth=z.toFixed(2);card.dataset.stretch=stretch.toFixed(4);card.style.zIndex=String(1000+Math.round(3*(z+180)));
      });
      // Reserve space for the actual *deformed* quadrilateral before clipping.
      // At rest every calibrated corner is already inside: this correction is
      // exactly identity. A fast throw can expand a plate beyond its rest box.
      const safety=Math.min(1,(width-.1)/(bx-ax),(height-.1)/(by-ay));
      const tx=clamp(0,.05-ax*safety,width-.05-bx*safety),ty=clamp(0,.05-ay*safety,height-.05-by*safety);
      rendered.forEach(({px,py,s,m},i)=>{tiles[i].style.transform='translate3d('+(px*safety+tx).toFixed(2)+'px,'+(py*safety+ty).toFixed(2)+'px,0) translate(-50%,-50%) scale('+(s*safety).toFixed(5)+')'+m});
      if(best!==current){current=best;tiles.forEach((card,j)=>card.classList.toggle('is-current',j===best));el.dataset.active=items[best].kind;front.href=items[best].url;front.title=tiles[best].title;caption.textContent=items[best].title;idx.textContent=pad(best+1)+' / '+pad(total);stage.setAttribute('aria-label',(en?'Section orbit: ':'Колесо разделов: ')+items[best].title);}
      stage.dataset.pose=q.map(x=>x.toFixed(5)).join(',');stage.dataset.phase=phase.toFixed(5);dirty=false;return settling;
    }
    function wake(){if(!dead&&!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
    function tick(t){frame=0;const dt=Math.min(.045,Math.max(0,last?(t-last)/1000:0));last=t;
      let moving=false;
      if(phaseGoal!==null){[phase,phaseVelocity]=spring(phase,phaseVelocity,phaseGoal,dt);if(Math.abs(phase-phaseGoal)<.001&&Math.abs(phaseVelocity)<.005){phase=phaseGoal;phaseGoal=null;phaseVelocity=0}moving=true}
      else if(!reduced&&!userPaused){const beat=Math.cos(phase*2*Math.PI/total*2);phase-=dt*((11.8+.95*beat)/360)*total;moving=true}
      if(!reduced&&Math.abs(spinKick)>.003){phase+=spinKick*.145*(-Math.expm1(-dt/.145));spinKick*=Math.exp(-dt/.145);moving=true}else spinKick=0;
      if(restoring){let a=2*Math.acos(clamp(Math.abs(q[3]),0,1));if(a<.001||reduced){q=identity();restoring=false}else q=mul(axis(q.slice(0,3),-(q[3]>=0?1:-1)*a*(1-Math.exp(-dt*12))),q);moving=true}
      else if(!touches.size&&!reduced){const v=Math.hypot(...angular);if(v>.012){q=mul(axis(angular,v*.29*(-Math.expm1(-dt/.29))),q);angular=times(angular,Math.exp(-dt/.29));moving=true}else angular=[0,0,0]}
      if(paint(dt)||moving||touches.size||dirty)wake();else last=0;
    }
    function redraw(){
      width=stage.clientWidth;const w=width,small=w<600,orbitW=w*(small?.995:.97),maxH=small?w:Math.max(w*.62,Math.min(innerHeight*.79,w*.81));
      factor=Math.min(orbitW/434,maxH/357);xunit=(orbitW-84.25*factor)/349.5;yunit=factor;height=357*factor+Math.max(32,Math.min(68,w*.065));
      const left=-177*xunit-79*factor,right=172.5*xunit+5.25*factor;cx=w*.5-(left+right)*.5;cy=height*.5;stage.style.height=height.toFixed(2)+'px';el.style.setProperty('--plate-w',(157*factor)+'px');
      rect=stage.getBoundingClientRect();el.style.setProperty('--orbit-scale',String(factor));el.dataset.compact=String(small);
      clearElastic();dirty=true;paint();wake()}
    const resize=new ResizeObserver(redraw);resize.observe(stage);
    const visibleObserver=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible){last=0;wake()}else{cancelAnimationFrame(frame);frame=0;last=0}});visibleObserver.observe(stage);
    function select(delta,absolute){spinKick=0;const n=absolute===undefined?delta:mod(absolute-current+total/2,total)-total/2;phaseGoal=(phaseGoal??phase)+n;if(reduced){phase=phaseGoal;phaseGoal=null;phaseVelocity=0;paint()}else wake();}
    function resetPose(){angular=[0,0,0];if(reduced){q=identity();restoring=false;clearElastic();paint()}else{restoring=true;wake()}}
    on(reset,'click',resetPose);on(el.querySelector('.wheel-prev'),'click',()=>select(-1));on(el.querySelector('.wheel-next'),'click',()=>select(1));
    on(play,'click',()=>{userPaused=!userPaused;if(userPaused){angular=[0,0,0];spinKick=0}labelPlay();last=0;wake()});
    const keyAxes={w:[1,0,0],s:[-1,0,0],a:[0,-1,0],d:[0,1,0],q:[0,0,-1],e:[0,0,1],ц:[1,0,0],ы:[-1,0,0],ф:[0,-1,0],в:[0,1,0],й:[0,0,-1],у:[0,0,1]};
    on(stage,'keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase(),v=keyAxes[k];
      if(v){restoring=false;angular=[0,0,0];q=mul(axis(v,Math.PI/12),q);if(reduced)paint();else wake()}else if(k==='r'||k==='к')resetPose();else if(['ArrowRight','ArrowDown'].includes(e.key))select(1);else if(['ArrowLeft','ArrowUp'].includes(e.key))select(-1);else if(e.key==='Home')select(0,0);else if(e.key==='End')select(0,total-1);else if(e.key==='Enter')front.click();else return;e.preventDefault()});
    function ball(x,y){const rr=Math.max(40,Math.min(width,height)*.49),a=(x-rect.left-width/2)/rr,b=(y-rect.top-height/2)/rr,d=a*a+b*b;return unit([a,b,d<.5?Math.sqrt(1-d):.5/Math.sqrt(d)])}
    const twist=(x,y)=>Math.atan2(y-(rect.top+height/2),x-(rect.left+width/2));
    function impulse(d,dt){q=mul(d,q);const a=2*Math.acos(clamp(d[3],-1,1));if(a>1e-5){const v=times(unit(d.slice(0,3)),Math.min(3.4,a/Math.max(.008,dt)));const gain=-Math.expm1(-clamp(dt,.001,.1)/.018);angular=add(times(angular,1-gain),times(v,gain))}
      dirty=true;if(reduced)paint();else wake();}
    function capture(id){try{if(!stage.hasPointerCapture(id))stage.setPointerCapture(id)}catch{}}
    on(stage,'pointerdown',e=>{clearTimeout(tapTimer);if(e.button!==0||touches.size>=2)return;rect=stage.getBoundingClientRect();restoring=false;angular=[0,0,0];if(!touches.size)blockedClick=false;
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,time:e.timeStamp,began:e.timeStamp,moved:false,plate:e.target.closest('.wheel-plate'),onPlate:!!e.target.closest('.wheel-plate')});if(touches.size===2){for(const [id,p] of touches){p.moved=true;capture(id)}stage.classList.add('is-dragging');blockedClick=true}wake()});
    on(window,'pointermove',e=>{const p=touches.get(e.pointerId);if(!p)return;const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y;
      if(!p.moved&&Math.hypot(x-p.sx,y-p.sy)<(e.pointerType==='touch'?9:6))return;
      if(!p.moved&&e.pointerType==='touch'&&!p.onPlate&&touches.size===1&&Math.abs(y-p.sy)>Math.abs(x-p.sx)){touches.delete(e.pointerId);return}
      if(!dx&&!dy)return;const other=[...touches.values()].find(v=>v!==p);let dq;
      if(other){const a=Math.atan2(p.y-other.y,p.x-other.x),b=Math.atan2(y-other.y,x-other.x),roll=Math.atan2(Math.sin(b-a),Math.cos(b-a));
        const arc=shortest(ball((p.x+other.x)/2,(p.y+other.y)/2),ball((x+other.x)/2,(y+other.y)/2));dq=mul(axis([0,0,1],roll),arc)}
      else if(e.shiftKey){const a=twist(p.x,p.y),b=twist(x,y),r=Math.hypot(p.x-rect.left-width/2,p.y-rect.top-height/2);dq=axis([0,0,1],r<width*.1?dx/Math.max(width*.26,40):Math.atan2(Math.sin(b-a),Math.cos(b-a)))}
      else dq=shortest(ball(p.x,p.y),ball(x,y));
      p.moved=true;blockedClick=true;capture(e.pointerId);stage.classList.add('is-dragging');impulse(dq,(e.timeStamp-p.time)/1000);p.x=x;p.y=y;p.time=e.timeStamp;});
    function end(e,cancel=false){const p=touches.get(e.pointerId);if(!p)return;touches.delete(e.pointerId);
      // A fast tap directly after a throw sometimes has a real down+up pair
      // but no browser click (especially on touch). Give the native link first
      // refusal, then activate the *same* anchored destination, once. Never arm
      // this for a hold, pointercancel, multi-touch, drag or off-plate release.
      if(e.type==='pointerup'&&e.pointerType==='touch'&&!cancel&&!p.moved&&!blockedClick&&!touches.size&&p.plate&&e.timeStamp-p.began<420&&Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<9&&(e.target?.closest?.('.wheel-plate')===p.plate||document.elementFromPoint(e.clientX,e.clientY)?.closest('.wheel-plate')===p.plate)){
        const original=location.hash;clearTimeout(tapTimer);tapTimer=setTimeout(()=>{if(!dead&&!touches.size&&location.hash===original&&p.plate.isConnected)p.plate.click()},90);
      }
      if(reduced||cancel||!p.moved||e.timeStamp-p.time>95)angular=[0,0,0];if(!touches.size)stage.classList.remove('is-dragging');if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);wake()}
    on(window,'pointerup',e=>end(e));on(window,'pointercancel',e=>end(e,true));on(stage,'lostpointercapture',e=>{if(e.target===stage&&touches.has(e.pointerId)&&!stage.hasPointerCapture(e.pointerId))end(e,true)});
    on(stage,'click',e=>{clearTimeout(tapTimer);if(blockedClick&&e.detail!==0){e.preventDefault();e.stopPropagation();blockedClick=false}},{capture:true});on(stage,'dragstart',e=>e.preventDefault());
    on(stage,'wheel',e=>{if(e.ctrlKey)return;const now=e.timeStamp;
      if(now-lastWheel>160||!gestureAxis)gestureAxis=e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)?'orbit':'page';
      lastWheel=now;if(gestureAxis==='page')return;e.preventDefault();phaseGoal=null;phaseVelocity=0;
      const dx=e.shiftKey?(Math.abs(e.deltaX)>=Math.abs(e.deltaY)?e.deltaX:e.deltaY):e.deltaX,step=clamp(dx*(e.deltaMode===1?16:e.deltaMode===2?width:1)/(118*factor),-2,2);
      if(reduced)phase+=step;else{phase+=.7*step;spinKick=clamp(spinKick+.3*step/.145,-6,6)}
      if(reduced)paint();else wake()},{passive:false});
    on(document,'visibilitychange',()=>{if(document.hidden){clearTimeout(tapTimer);cancelAnimationFrame(frame);frame=0;last=0;touches.clear();stage.classList.remove('is-dragging');angular=[0,0,0]}else{last=0;wake()}});
    on(rm,'change',e=>{reduced=e.matches;spinKick=0;angular=[0,0,0];clearElastic();if(reduced&&restoring){q=identity();restoring=false}labelPlay();paint();wake()});
    labelPlay();redraw();cleanup=()=>{dead=true;clearTimeout(tapTimer);saved={phase:mod(phase,total),userPaused,q:[...q]};controller.abort();visibleObserver.disconnect();resize.disconnect();cancelAnimationFrame(frame)};
  }
  return {markup,mount,destroy(){cleanup();cleanup=()=>{}}};
})();
