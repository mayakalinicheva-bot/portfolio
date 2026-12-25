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
    const families=en?{primary:'Main section',research:'Research',model:'Product model',neutral:'Workspace and project',plan:'Research plan',report:'Main report'}:{primary:'Основной раздел',research:'Исследования',model:'Модель продукта',neutral:'Проект и рабочее пространство',plan:'План исследований',report:'Основной отчёт'};
    const cards=items.map(({title,url,kind},i)=>{const family=kind==='researchPlan'?'plan':kind==='report'?'report':keySections.has(kind)?'primary':researchSections.has(kind)?'research':modelSections.has(kind)?'model':'neutral';
      return '<a class="wheel-route" data-family="'+family+'" title="'+esc(families[family]+' · '+title)+'" href="'+esc(url)+'">'+pad(i+1)+' · '+esc(title)+'</a>';}).join('');
    return '<div class="section-wheel spatial" role="region" aria-label="'+label+'" data-en="'+Number(en)+'"><span class="wheel-sr" id="wheel-guide">'+tips+'</span><div class="wheel-stage" tabindex="0" role="group" aria-describedby="wheel-guide" aria-label="'+label+'"><p class="wheel-brand" lang="en"><span>The</span><span>Discovery</span></p><a class="wheel-surface" aria-hidden="true" tabindex="-1" draggable="false"><canvas class="wheel-frame" aria-hidden="true"></canvas></a></div><div class="wheel-console"><div class="wheel-switch"><button type="button" class="wheel-prev" aria-label="'+prev+'">'+arrow(-1)+'</button><button type="button" class="wheel-next" aria-label="'+next+'">'+arrow(1)+'</button></div><a class="wheel-current" href="'+esc(items[0].url)+'"><small class="wheel-index">01 / '+pad(items.length)+'</small><span class="wheel-title">'+esc(items[0].title)+'</span>'+window.DiscoveryIcons.svg('external',16)+'</a><button type="button" class="wheel-play" aria-label="'+(en?'Pause rotation':'Приостановить вращение')+'"></button><button type="button" class="wheel-reset" aria-label="'+(en?'Reset 3D view':'Вернуть исходный ракурс')+'" title="'+(en?'Reset 3D view (R)':'Вернуть ракурс (R)')+'">'+window.DiscoveryIcons.svg('fit',16)+'</button></div><p class="wheel-gesture-hint">'+(en?'Drag to turn in 3D · Shift-drag or twist with two fingers to roll':'Тяни для поворота в 3D · Shift или два пальца для крена')+'</p><nav class="wheel-routes" aria-label="'+label+'">'+cards+'</nav></div>';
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
    const items=cardSet,total=items.length,en=el.dataset.en==='1',stage=el.querySelector('.wheel-stage'),tiles=[...el.querySelectorAll('.wheel-route')],front=el.querySelector('.wheel-current'),caption=el.querySelector('.wheel-title'),idx=el.querySelector('.wheel-index'),play=el.querySelector('.wheel-play'),reset=el.querySelector('.wheel-reset');
    const rm=matchMedia('(prefers-reduced-motion: reduce)'),controller=new AbortController(),on=(target,event,fn,opt={})=>target.addEventListener(event,fn,{...opt,signal:controller.signal});
    let q=saved.q||identity(),cameraRoll=saved.cameraRoll??0,phase=saved.phase??0,userPaused=saved.userPaused??false,reduced=rm.matches,frame=0,last=0,dead=false,visible=true;
    let tapTimer=0,spinKick=0,gestureAxis=null,lastWheel=-Infinity,angular=[0,0,0],restoring=false,phaseGoal=null,phaseVelocity=0,current=-1,blockedClick=false;
    let lockW=0,lockH=0,factor=1,xunit=1,yunit=1,cx=0,cy=0,width=1,height=1,rect,dirty=true;
    const touches=new Map(),springs=tiles.map(()=>({x:null,y:null,a:0,b:0,u:0,v:0,r:0,h:0,rv:0,hv:0}));
    const surface=stage.querySelector('.wheel-surface'),canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d'),
      pickCtx=document.createElement('canvas').getContext('2d');
    if(!ctx||!pickCtx){el.classList.add('no-canvas');return;}
    let visiblePlates=[],sprites=[],paints=[],dpr=1,cachedPointer=null,releaseTarget=undefined,downTarget=undefined;
    function spring(x,v,target,dt){
      const w=22,z=.74,k=w*Math.sqrt(1-z*z),d=x-target,m=v+z*w*d,e=Math.exp(-z*w*dt),cs=Math.cos(k*dt),sn=Math.sin(k*dt);
      return [target+e*(d*cs+m*sn/k),e*(v*cs-(w*w*d+z*w*v)*sn/k)];
    }
    function cacheInk(){
      const computed=getComputedStyle(el),face=computed.getPropertyValue('--ed-face').trim()||'sans-serif',
        roles={primary:'blue',research:'violet',model:'green',neutral:'slate',plan:'amber',report:'red'};
      paints=tiles.map((a,i)=>computed.getPropertyValue('--palette-'+roles[a.dataset.family]).trim());
      // All type is rasterised once per font/layout revision. Do not bend letters
      // along with the plate, segment words into arbitrary fragments, or replace
      // glyphs per animation frame.
      sprites=items.map((it,i)=>{const ink=document.createElement('canvas');ink.width=600;ink.height=360;
        const c=ink.getContext('2d');c.scale(3,3);c.fillStyle='#fff';c.textBaseline='top';
        c.font='400 14px '+face;c.fillText(pad(i+1),22,17);
        const words=it.title.trim().split(/\s+/u);let lines=[],size=19;
        for(;size>=9;size-=.5){c.font='500 '+size+'px '+face;lines=[''];
          for(const word of words){const k=lines.length-1,phrase=lines[k]?lines[k]+' '+word:word;if(lines[k]&&c.measureText(phrase).width>155)lines.push(word);else lines[k]=phrase;}
          if(lines.length<=3&&lines.every(line=>c.measureText(line).width<=155)&&lines.length*size*1.04<=53)break;
        }
        c.textBaseline='alphabetic';const base=102-(lines.length-1)*size*1.04;
        lines.forEach((v,j)=>c.fillText(v,22,base+j*size*1.04));return ink;
      });
    }
    function hit(event){const r=canvas.getBoundingClientRect(),x=event.clientX-r.left,y=event.clientY-r.top;
      // Exactly the same transformed quadratic used for painting; back-to-front
      // picking means a transparent corner never steals a covered link.
      for(let j=visiblePlates.length-1;j>=0;j--){const a=visiblePlates[j];if(pickCtx.isPointInPath(a.path,x,y))return a.i;}return -1;}
    function setHit(i){const href=i>=0?tiles[i].getAttribute('href'):null;
      if(href){if(surface.getAttribute('href')!==href)surface.setAttribute('href',href);if(surface.title!==tiles[i].title)surface.title=tiles[i].title;}
      else if(surface.hasAttribute('href')){surface.removeAttribute('href');surface.removeAttribute('title');}
    }
    function curvedPlate(l,r,t,b){const p=new Path2D();p.moveTo(-1,-1);p.quadraticCurveTo(0,-1+t,1,-1);p.quadraticCurveTo(1-r,0,1,1);p.quadraticCurveTo(0,1-b,-1,1);p.quadraticCurveTo(-1+l,0,-1,-1);p.closePath();return p;}
    function labelPlay(){const p=userPaused||reduced;play.dataset.paused=String(p);play.innerHTML=window.DiscoveryIcons.svg(p?'play':'pause',16);play.setAttribute('aria-label',reduced?(en?'Reduced motion enabled':'Включено ограничение анимации'):p?(en?'Resume rotation':'Возобновить вращение'):(en?'Pause rotation':'Приостановить вращение'));play.disabled=reduced;}
    function clearElastic(){for(const s of springs)Object.assign(s,{x:null,y:null,a:0,b:0,u:0,v:0,r:0,h:0,rv:0,hv:0})}
    const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
    function paint(dt=0){const lens=550;let best=0,max=-Infinity,xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
      const angle=2*Math.acos(clamp(Math.abs(q[3]),0,1)),manual=smooth(angle/.82);
      const pts=tiles.map((card,i)=>{const t=(i-phase)*16/total,w0=knot(t,2),z0=(w0-84)/.74,n=1-z0/lens;
        const bx=knot(t,0)-447,by=knot(t,1)-227,v=turn(q,[bx*n,by*n,z0]),p=lens/(lens-v[2]);
        // A raw perspective projection is singular when looking along the plane:
        // opposite sides can leap across the central wordmark. Keep camera-space
        // depth and derive displacement in the current station's radial/tangent
        // basis. Both responses are smooth, bounded functions (no angle wraps).
        // The unbounded roll is integrated from gestures; it has no Euler poles.
        const co=Math.cos(cameraRoll),si=Math.sin(cameraRoll),ax=bx*co-by*si,ay=bx*si+by*co,r=Math.hypot(ax,ay)||1,ux=ax/r,uy=ay/r,
          sx=v[0]*p,sy=v[1]*p,rad=r*(1+.25*Math.tanh(((ux*sx+uy*sy)/r-1)/.55)),bend=.84*Math.tanh((-uy*sx+ux*sy)/(r*.84)),
          cosine=Math.cos(bend),sine=Math.sin(bend),x=rad*(ux*cosine-uy*sine)*xunit,y=rad*(uy*cosine+ux*sine)*yunit;
        // Exact poster proportion at the home camera. When exploring, use a soft
        // depth response instead of hitting two width limits on half the deck.
        const w=w0+(78+53*Math.tanh(v[2]/137)-w0)*manual,depth=v[2];
        const score=depth+2*Math.cos((i-phase)*2*Math.PI/total);if(score>max){best=i;max=score}
        return {x,y,z:depth,w};});
      // A little type-preserving reduction where neighbors crowd together. No
      // iterative pair-repulsion: its contact normal flips at intersections.
      if(manual>.00001){const density=new Array(total).fill(0);
        for(let i=0;i<total;i++)for(let j=i+1;j<total;j++){const h=(pts[i].w+pts[j].w)*factor*.5,t=Math.max(Math.abs(pts[i].x-pts[j].x)/h,Math.abs(pts[i].y-pts[j].y)/(h*.604)),n=smooth((1.14-t)/.8);density[i]=Math.max(density[i],n);density[j]=Math.max(density[j],n)}
        pts.forEach((p,i)=>{p.w*=1-manual*.23*density[i]});
      }
      // A nearly edge-on tilt should still read as an open horizontal
      // composition, not a pile standing on its edge. Expand *centers* only,
      // never the glyphs. The authored front camera retains the exact poster.
      if(manual>0){const edges=pts.reduce((a,p)=>[Math.min(a[0],p.x),Math.max(a[1],p.x),Math.min(a[2],p.y),Math.max(a[3],p.y)],[Infinity,-Infinity,Infinity,-Infinity]),
        spread=edges[1]-edges[0],rise=edges[3]-edges[2],goal=Math.min(1.42,width/height)*rise,
        gain=1+manual*Math.max(0,goal/Math.max(spread,1)-1),mid=(edges[1]+edges[0])/2;
        for(const p of pts)p.x=mid+(p.x-mid)*gain;
      }
      for(const p of pts){p.s=p.w/157;const hw=p.w*factor*.5,hh=hw*.604;xmin=Math.min(xmin,p.x-hw);xmax=Math.max(xmax,p.x+hw);ymin=Math.min(ymin,p.y-hh);ymax=Math.max(ymax,p.y+hh)}
      const tilted=smooth(angle/.32),margin=tilted*(width<600?3:6),fit=Math.min(1,(width-2*margin)/(xmax-xmin),(height-2*margin)/(ymax-ymin));
      const ox=cx+(width/2-(xmin+xmax)/2*fit-cx)*tilted,oy=cy+(height/2-(ymin+ymax)/2*fit-cy)*tilted;
      let settling=false,ax=Infinity,bx=-Infinity,ay=Infinity,by=-Infinity;const rendered=[];
      pts.forEach(({x,y,z,s},i)=>{const st=springs[i],px=ox+x*fit,py=oy+y*fit,dx=st.x===null?0:px-st.x,dy=st.y===null?0:py-st.y;st.x=px;st.y=py;
        const length=Math.hypot(dx,dy),vel=dt>0?length/(Math.max(1,width)*dt):0;
        const amp=!reduced&&dt>0?(.13+.09*clamp(s*fit,0,1))*(-Math.expm1(-Math.max(0,vel-.005)*4)):0,inv=length>1e-5?1/(length*length):0;
        if(!reduced&&dt>0){[st.a,st.u]=spring(st.a,st.u,amp*(dx*dx-dy*dy)*inv,dt);[st.b,st.v]=spring(st.b,st.v,amp*2*dx*dy*inv,dt);[st.r,st.rv]=spring(st.r,st.rv,length?amp*dx/length:0,dt);[st.h,st.hv]=spring(st.h,st.hv,length?amp*dy/length:0,dt)}
        const stretch=Math.min(.235,Math.hypot(st.a,st.b));if(stretch>.0002||Math.hypot(st.u,st.v)>.002)settling=true;
        const xx=1+stretch*.32+st.a*.68,yy=1+stretch*.32-st.a*.68,xy=st.b*.56,hw=157*factor*s*fit*.5,hh=hw*.604;
        const ew=Math.abs(xx)*hw+Math.abs(xy)*hh,eh=Math.abs(xy)*hw+Math.abs(yy)*hh;
        ax=Math.min(ax,px-ew);bx=Math.max(bx,px+ew);ay=Math.min(ay,py-eh);by=Math.max(by,py+eh);
        const mag=Math.hypot(st.r,st.h)||1,bend=.24*stretch/.235,rx=st.r/mag,ry=st.h/mag;
        rendered.push({i,z,x:px,y:py,hw,hh,xx,yy,xy,edge:curvedPlate(bend*.62*(1+rx*.5),bend*.62*(1-rx*.5),bend*(1+ry*.5),bend*(1-ry*.5))});
      });
      const safety=Math.min(1,(width-.1)/(bx-ax),(height-.1)/(by-ay)),tx=clamp(0,.05-ax*safety,width-.05-bx*safety),ty=clamp(0,.05-ay*safety,height-.05-by*safety);
      visiblePlates=rendered.sort((a,b)=>a.z-b.z||a.i-b.i);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
      for(const p of visiblePlates){let x=p.x*safety+tx,y=p.y*safety+ty;const w=p.hw*safety,h=p.hh*safety,path=new Path2D();
        // Keep a compositional aperture around the wordmark at every camera
        // angle. Use cached optical bounds, including the elastic shear. Position
        // labels and outlines together and feed the same path to picking.
        const ex=Math.abs(p.xx)*w+Math.abs(p.xy)*h,ey=Math.abs(p.xy)*w+Math.abs(p.yy)*h,
          dx=x-width/2,dy=y-height/2,rx=lockW+ex,ry=lockH+ey,rad=Math.max(Math.abs(dx)/rx,Math.abs(dy)/ry);
        if(rad<1){const a=Math.atan2(dy||.00001,dx||.00001),co=Math.cos(a),si=Math.sin(a),distance=Math.min(rx/(Math.abs(co)||1e-8),ry/(Math.abs(si)||1e-8));
          x=clamp(width/2+co*distance,ex,width-ex);y=clamp(height/2+si*distance,ey,height-ey);
        }
        path.addPath(p.edge,new DOMMatrix([w*p.xx,w*p.xy,h*p.xy,h*p.yy,x,y]));p.path=path;
        ctx.fillStyle=paints[p.i];ctx.fill(path);
        if(sprites[p.i]){ctx.save();ctx.clip(path);ctx.drawImage(sprites[p.i],x-w,y-h,w*2,h*2);ctx.restore();}
      }
      if(cachedPointer&&!touches.size)setHit(hit(cachedPointer));
      if(best!==current){current=best;el.dataset.active=items[best].kind;front.href=items[best].url;front.title=tiles[best].title;caption.textContent=items[best].title;idx.textContent=pad(best+1)+' / '+pad(total);stage.setAttribute('aria-label',(en?'Section orbit: ':'Колесо разделов: ')+items[best].title);}
      stage.dataset.pose=q.map(x=>x.toFixed(5)).join(',');stage.dataset.phase=phase.toFixed(5);dirty=false;return settling;
    }
    function wake(){if(!dead&&!frame&&visible&&!document.hidden)frame=requestAnimationFrame(tick)}
    function tick(t){frame=0;const dt=Math.min(.045,Math.max(0,last?(t-last)/1000:0));last=t;
      let moving=false;
      if(phaseGoal!==null){[phase,phaseVelocity]=spring(phase,phaseVelocity,phaseGoal,dt);if(Math.abs(phase-phaseGoal)<.001&&Math.abs(phaseVelocity)<.005){phase=phaseGoal;phaseGoal=null;phaseVelocity=0}moving=true}
      else if(!reduced&&!userPaused){const beat=Math.cos(phase*2*Math.PI/total*2);phase-=dt*((14.2+1.15*beat)/360)*total;moving=true}
      if(!reduced&&Math.abs(spinKick)>.003){phase+=spinKick*.145*(-Math.expm1(-dt/.145));spinKick*=Math.exp(-dt/.145);moving=true}else spinKick=0;
      if(restoring){let a=2*Math.acos(clamp(Math.abs(q[3]),0,1));if((a<.001&&Math.abs(cameraRoll)<.001)||reduced){cameraRoll=0;q=identity();restoring=false}else {cameraRoll*=Math.exp(-dt*12);q=mul(axis(q.slice(0,3),-(q[3]>=0?1:-1)*a*(1-Math.exp(-dt*12))),q);}moving=true}
      else if(!touches.size&&!reduced){const v=Math.hypot(...angular);if(v>.012){const travel=.29*(-Math.expm1(-dt/.29));cameraRoll+=angular[2]*travel;q=mul(axis(angular,v*travel),q);angular=times(angular,Math.exp(-dt/.29));moving=true}else angular=[0,0,0]}
      if(paint(dt)||moving||touches.size||dirty)wake();else last=0;
    }
    function redraw(){
      width=stage.clientWidth;const w=width,small=w<600,orbitW=w*(small?.995:.97),maxH=small?w:Math.max(w*.62,Math.min(innerHeight*.79,w*.81));
      factor=Math.min(orbitW/434,maxH/357);xunit=(orbitW-84.25*factor)/349.5;yunit=factor;height=357*factor+Math.max(32,Math.min(68,w*.065));
      const left=-177*xunit-79*factor,right=172.5*xunit+5.25*factor;cx=w*.5-(left+right)*.5;cy=height*.5;stage.style.height=height.toFixed(2)+'px';el.style.setProperty('--plate-w',(157*factor)+'px');
      dpr=Math.max(1,Math.min(window.devicePixelRatio||1,2,Math.sqrt(2300000/(width*height))));const pw=Math.max(1,Math.round(width*dpr)),ph=Math.max(1,Math.round(height*dpr));if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;
      const brand=stage.querySelector('.wheel-brand').getBoundingClientRect(),gap=width<600?3:6;
      lockW=brand.width*.5+gap;lockH=brand.height*.5+gap;
      rect=stage.getBoundingClientRect();el.style.setProperty('--orbit-scale',String(factor));el.dataset.compact=String(small);
      clearElastic();dirty=true;paint();wake()}
    const resize=new ResizeObserver(redraw);resize.observe(stage);
    const visibleObserver=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible){last=0;wake()}else{cancelAnimationFrame(frame);frame=0;last=0}});visibleObserver.observe(stage);
    function select(delta,absolute){spinKick=0;const n=absolute===undefined?delta:mod(absolute-current+total/2,total)-total/2;phaseGoal=(phaseGoal??phase)+n;if(reduced){phase=phaseGoal;phaseGoal=null;phaseVelocity=0;paint()}else wake();}
    function resetPose(){angular=[0,0,0];cameraRoll=Math.atan2(Math.sin(cameraRoll),Math.cos(cameraRoll));if(reduced){q=identity();cameraRoll=0;restoring=false;clearElastic();paint()}else{restoring=true;wake()}}
    on(reset,'click',resetPose);on(el.querySelector('.wheel-prev'),'click',()=>select(-1));on(el.querySelector('.wheel-next'),'click',()=>select(1));
    on(play,'click',()=>{userPaused=!userPaused;if(userPaused){angular=[0,0,0];spinKick=0}labelPlay();last=0;wake()});
    const keyAxes={w:[1,0,0],s:[-1,0,0],a:[0,-1,0],d:[0,1,0],q:[0,0,-1],e:[0,0,1],ц:[1,0,0],ы:[-1,0,0],ф:[0,-1,0],в:[0,1,0],й:[0,0,-1],у:[0,0,1]};
    on(stage,'keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase(),v=keyAxes[k];
      if(v){restoring=false;angular=[0,0,0];cameraRoll+=v[2]*Math.PI/12;q=mul(axis(v,Math.PI/12),q);if(reduced)paint();else wake()}else if(k==='r'||k==='к')resetPose();else if(['ArrowRight','ArrowDown'].includes(e.key))select(1);else if(['ArrowLeft','ArrowUp'].includes(e.key))select(-1);else if(e.key==='Home')select(0,0);else if(e.key==='End')select(0,total-1);else if(e.key==='Enter')front.click();else return;e.preventDefault()});
    function ball(x,y){const rr=Math.max(40,Math.min(width,height)*.49),a=(x-rect.left-width/2)/rr,b=(y-rect.top-height/2)/rr,d=a*a+b*b;return unit([a,b,d<.5?Math.sqrt(1-d):.5/Math.sqrt(d)])}
    const twist=(x,y)=>Math.atan2(y-(rect.top+height/2),x-(rect.left+width/2));
    function impulse(d,dt){const len=Math.hypot(...d.slice(0,3));if(len>1e-8)cameraRoll+=2*Math.atan2(len,d[3])*d[2]/len;q=mul(d,q);const a=2*Math.acos(clamp(d[3],-1,1));if(a>1e-5){const v=times(unit(d.slice(0,3)),Math.min(3.4,a/Math.max(.008,dt)));const gain=-Math.expm1(-clamp(dt,.001,.1)/.018);angular=add(times(angular,1-gain),times(v,gain))}
      dirty=true;if(reduced)paint();else wake();}
    function capture(id){try{if(!stage.hasPointerCapture(id))stage.setPointerCapture(id)}catch{}}
    on(surface,'pointermove',e=>{if(e.pointerType==='mouse'&&!touches.size){cachedPointer={clientX:e.clientX,clientY:e.clientY};setHit(hit(e));}});on(surface,'pointerleave',()=>{cachedPointer=null;});
    on(surface,'contextmenu',e=>setHit(hit(e)));on(surface,'auxclick',e=>{const i=hit(e);if(i<0){e.preventDefault();return;}setHit(i);},{capture:true});
    on(surface,'touchstart',e=>{if(e.touches.length>1||(e.touches[0]&&hit(e.touches[0])>=0)){if(e.cancelable)e.preventDefault();}},{passive:false});
    on(stage,'pointerdown',e=>{clearTimeout(tapTimer);releaseTarget=undefined;downTarget=hit(e);setHit(downTarget);if(e.button!==0||touches.size>=2)return;rect=stage.getBoundingClientRect();restoring=false;angular=[0,0,0];if(!touches.size)blockedClick=false;
      touches.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,time:e.timeStamp,began:e.timeStamp,moved:false,plate:downTarget,onPlate:downTarget>=0});if(touches.size===2){for(const [id,p] of touches){p.moved=true;capture(id)}stage.classList.add('is-dragging');blockedClick=true}wake()});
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
      if(e.type==='pointerup'&&!cancel){const up=hit(e);releaseTarget=!p.moved&&!blockedClick&&up===p.plate?up:-1;setHit(releaseTarget);
        if(e.pointerType==='touch'&&releaseTarget>=0&&e.timeStamp-p.began<420&&Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<9){const i=releaseTarget,old=location.hash;tapTimer=setTimeout(()=>{if(!dead&&location.hash===old&&!touches.size)tiles[i].click();},100);}
      }else releaseTarget=-1;
      if(reduced||cancel||!p.moved||e.timeStamp-p.time>95)angular=[0,0,0];if(!touches.size)stage.classList.remove('is-dragging');if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);wake()}
    on(window,'pointerup',e=>end(e));on(window,'pointercancel',e=>end(e,true));on(stage,'lostpointercapture',e=>{if(e.target===stage&&touches.has(e.pointerId)&&!stage.hasPointerCapture(e.pointerId))end(e,true)});
    on(stage,'click',e=>{clearTimeout(tapTimer);if(e.target.closest('.wheel-surface')){const i=releaseTarget??hit(e);releaseTarget=undefined;if(blockedClick||i<0){e.preventDefault();e.stopPropagation();}else setHit(i);blockedClick=false;}},{capture:true});on(stage,'dragstart',e=>e.preventDefault());
    on(stage,'wheel',e=>{if(e.ctrlKey)return;const now=e.timeStamp;
      if(now-lastWheel>160||!gestureAxis)gestureAxis=e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)?'orbit':'page';
      lastWheel=now;if(gestureAxis==='page')return;e.preventDefault();phaseGoal=null;phaseVelocity=0;
      const dx=e.shiftKey?(Math.abs(e.deltaX)>=Math.abs(e.deltaY)?e.deltaX:e.deltaY):e.deltaX,step=clamp(dx*(e.deltaMode===1?16:e.deltaMode===2?width:1)/(118*factor),-2,2);
      if(reduced)phase+=step;else{phase+=.7*step;spinKick=clamp(spinKick+.3*step/.145,-6,6)}
      if(reduced)paint();else wake()},{passive:false});
    on(document,'visibilitychange',()=>{if(document.hidden){clearTimeout(tapTimer);cancelAnimationFrame(frame);frame=0;last=0;touches.clear();stage.classList.remove('is-dragging');angular=[0,0,0]}else{last=0;wake()}});
    on(rm,'change',e=>{reduced=e.matches;spinKick=0;angular=[0,0,0];clearElastic();if(reduced&&restoring){q=identity();cameraRoll=0;restoring=false}labelPlay();paint();wake()});
    cacheInk();labelPlay();redraw();const themeObserver=new MutationObserver(()=>{cacheInk();paint();wake();});themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    if(document.fonts)Promise.all([document.fonts.load('500 19px "BDO Grotesk"','Discovery'),document.fonts.load('500 19px "Golos Text"','Гипотезы')]).then(()=>{if(!dead){cacheInk();redraw();}});
    cleanup=()=>{dead=true;themeObserver.disconnect();clearTimeout(tapTimer);saved={phase:mod(phase,total),userPaused,cameraRoll,q:[...q]};controller.abort();visibleObserver.disconnect();resize.disconnect();cancelAnimationFrame(frame)};
  }
  return {markup,mount,destroy(){cleanup();cleanup=()=>{}}};
})();
