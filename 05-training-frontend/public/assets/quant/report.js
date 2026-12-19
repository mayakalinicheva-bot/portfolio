'use strict';
const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)],pct=(a,b)=>b?new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1}).format(100*a/b)+'%':'—',sum=a=>a.reduce((x,y)=>x+y,0);
function activate(fig){
 const d=JSON.parse(q('script[type="application/json"]',fig).textContent),svg=q('svg',fig),info=q('[role=status]',fig),reset=q('.reset',fig),units=q('.units',fig),ns='http://www.w3.org/2000/svg', rows=d.m.map(sum),cols=d.lb.map((_,j)=>sum(d.m.map(a=>a[j]))),paths=qa('path.band',svg),nodes=qa('g.node',svg), pool=q('g.fibres',svg);
 let active=null,split=false;const make=(tag,attrs,text)=>{let e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e};
 function show(sel){
  active=sel; pool.replaceChildren();let msg='Выберите ленту или узел. Толщина ленты соответствует числу ответов.';let match=(p)=>!sel||((sel.i==null||+p.dataset.i===sel.i)&&(sel.j==null||+p.dataset.j===sel.j));
  paths.forEach(p=>{p.classList.toggle('dim',!match(p));p.classList.toggle('on',!!sel&&match(p));p.setAttribute('aria-pressed',sel?.i===+p.dataset.i&&sel?.j===+p.dataset.j?'true':'false')});
  nodes.forEach(p=>{const left=p.dataset.axis==='l',j=+p.dataset.k,has=!sel||(left?(sel.i!=null?sel.i===j:d.m[j][sel.j]>0):(sel.j!=null?sel.j===j:d.m[sel.i][j]>0));p.classList.toggle('dim',!has);p.setAttribute('aria-pressed',sel&&(left?sel.j==null&&sel.i===j:sel.i==null&&sel.j===j)?'true':'false')});
  reset.disabled=!sel;const pair=sel&&sel.i!=null&&sel.j!=null;units.disabled=!pair;units.textContent=split?'Собрать ленту':'Разложить по одному ответу';units.setAttribute('aria-pressed',String(!!(split&&pair)));
  if(pair){let {i,j}=sel,n=d.m[i][j];msg=d.la[i]+' → '+d.lb[j]+': '+n+' из '+d.n+' ('+pct(n,d.n)+'). От входа: '+n+'/'+rows[i]+' ('+pct(n,rows[i])+'); от выхода: '+n+'/'+cols[j]+' ('+pct(n,cols[j])+').';if(split){const p=paths.find(v=>+v.dataset.i===i&&+v.dataset.j===j);const a=Number(p.dataset.y1),b=Number(p.dataset.y2),h=Number(p.dataset.h);for(let z=0;z<n;z++){const off=h*(z+.5)/n;pool.append(make('path',{d:'M272 '+(a+off)+' C410 '+(a+off)+' 490 '+(b+off)+' 628 '+(b+off),fill:'none',stroke:'#182c48','stroke-width':Math.min(1.7,h/n*.48)}))}msg+=' Одна нить = один вклад в эту пару. Это разложение счётчика, не отдельные анкеты.'}}
  else if(sel){let l=sel.i!=null,k=l?sel.i:sel.j,n=(l?rows:cols)[k];msg=(l?'Вход: ':'Выход: ')+(l?d.la:d.lb)[k]+'. '+n+' из '+d.n+' ('+pct(n,d.n)+'); подсвечены только связанные ленты.'}
  info.textContent=msg;
 }
 function on(el,find){let act=()=>{split=false;let newSel=find();show(JSON.stringify(newSel)===JSON.stringify(active)?null:newSel)};el.addEventListener('click',act);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act()}})}
 paths.forEach(p=>on(p,()=>({i:+p.dataset.i,j:+p.dataset.j})));nodes.forEach(g=>on(g,()=>g.dataset.axis==='l'?{i:+g.dataset.k}:{j:+g.dataset.k}));
 qa('.pairpick',fig).forEach(btn=>btn.addEventListener('click',()=>{split=false;show({i:+btn.dataset.i,j:+btn.dataset.j})}));
 reset.addEventListener('click',()=>{split=false;show(null)});units.addEventListener('click',()=>{split=!split;show(active)});show(null);
}
qa('figure.figure').forEach(activate);
