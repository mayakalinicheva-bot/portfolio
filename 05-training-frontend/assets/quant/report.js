'use strict';
const english = document.documentElement.lang === 'en';
const copy = english ? {
  select: 'Select a band or node. Band thickness reflects the number of responses.',
  merge: 'Merge the band', split: 'Split into count units', of: ' of ',
  shareIn: ' Share of input: ', shareOut: 'share of output: ',
  units: ' One strand represents one contribution to this pair. This visual breakdown shows counts, not individual questionnaires.',
  input: 'Input: ', output: 'Output: ', related: '; only connected bands are highlighted.'
} : {
  select: 'Выберите ленту или узел. Толщина ленты соответствует числу ответов.',
  merge: 'Собрать ленту', split: 'Разложить по одному ответу', of: ' из ',
  shareIn: ' От входа: ', shareOut: 'от выхода: ',
  units: ' Одна нить = один вклад в эту пару. Это разложение счётчика, не отдельные анкеты.',
  input: 'Вход: ', output: 'Выход: ', related: '; подсвечены только связанные ленты.'
};
const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)],pct=(a,b)=>b?new Intl.NumberFormat(english ? 'en-US' : 'ru-RU',{maximumFractionDigits:1}).format(100*a/b)+'%':'—',sum=a=>a.reduce((x,y)=>x+y,0);
// Shared, decorative SVGs; labels, native targets and keyboard semantics stay intact.
function addReportIcon(el,name,size=16,end=false){
 if(!el||!window.DiscoveryIcons?.svg)return false;
 el.insertAdjacentHTML(end?'beforeend':'afterbegin',window.DiscoveryIcons.svg(name,size));
 return true;
}
if(window.DiscoveryIcons?.svg){
 for(const a of qa('.report-nav .back, a.up')){
   a.textContent=a.textContent.replace(/^[←↑]\s*/,'');
   addReportIcon(a,a.classList.contains('back')?'back':'up',16);
 }
}
function activate(fig){
 const d=JSON.parse(q('script[type="application/json"]',fig).textContent),svg=q('svg',fig),info=q('[role=status]',fig),reset=q('.reset',fig),units=q('.units',fig),ns='http://www.w3.org/2000/svg', rows=d.m.map(sum),cols=d.lb.map((_,j)=>sum(d.m.map(a=>a[j]))),paths=qa('path.band',svg),nodes=qa('g.node',svg), pool=q('g.fibres',svg);
 let active=null,split=false;
 // Text space mirrors the actual matrix and is usable without horizontal panning.
 const word=(ru,en)=>english?en:ru;
 const html=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 const wrap=svg.parentElement,header=html('div','chart-head'),title=html('b','chart-count','N = '+d.n);
 header.append(title,html('span','src',word('Цвет: вход','Colour: input')),html('span','dst',word('Нейтральный: выход','Neutral: output')),html('span','weight',word('Толщина: число ответов','Width: responses')),html('span','mobile-scroll',word('Прокрутите вправо →','Scroll right →')));
 const scrollHint=q('.mobile-scroll',header);
 if(window.DiscoveryIcons?.svg){scrollHint.textContent=scrollHint.textContent.replace(/\s*→$/,'');addReportIcon(scrollHint,'arrow',16,true);}
 wrap.before(header);
 // Text metrics differ between Cyrillic and Latin webfonts. Only fit labels
 // that cross the available edge; no ribbon, node, count or viewBox is resized.
 function fitEdgeLabels(){
   for(const g of nodes){const t=q('text',g),x=Number(t.getAttribute('x')),limit=(g.dataset.axis==='l'?x:svg.viewBox.baseVal.width-x)-10;
     t.removeAttribute('textLength');if(t.getComputedTextLength()>limit){t.setAttribute('lengthAdjust','spacingAndGlyphs');t.setAttribute('textLength',String(limit));}
   }
 }
 requestAnimationFrame(fitEdgeLabels);document.fonts?.ready.then(fitEdgeLabels);

 wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',(english?'Flow diagram: ':'Диаграмма потоков: ')+q('h3',fig).textContent);

 const categories=html('details','chart-categories'),choices=html('div','chart-choices'),summary=html('summary',null,word('Категории и численность','Categories and counts'));
 categories.append(summary,choices);info.after(categories);
 const unitsLabel=html('span',null,copy.split);units.replaceChildren(unitsLabel);
 addReportIcon(units,'split');addReportIcon(reset,'reset');
 const alternatives=[];
 for(const [axis,labels,counts] of [['l',d.la,rows],['r',d.lb,cols]]){
   const column=html('div'),heading=html('h4',null,axis==='l'?word('Вход','Input'):word('Выход','Output'));column.append(heading);choices.append(column);
   labels.forEach((name,k)=>{const b=html('button','chart-choice');b.type='button';b.dataset.axis=axis;b.dataset.k=k;b.setAttribute('aria-pressed','false');
     const swatch=html('i');swatch.setAttribute('aria-hidden','true');b.append(swatch,html('span',null,name),html('b',null,String(counts[k])));
     b.addEventListener('click',()=>{split=false;const sel=axis==='l'?{i:k}:{j:k};show(JSON.stringify(sel)===JSON.stringify(active)?null:sel)});alternatives.push(b);column.append(b);
   });
 }
 function isMatch(sel,el){
   if(!sel)return true;
   if(el.classList.contains('band'))return(sel.i==null||+el.dataset.i===sel.i)&&(sel.j==null||+el.dataset.j===sel.j);
   const left=el.dataset.axis==='l',k=+el.dataset.k;
   return left?(sel.i!=null?sel.i===k:d.m[k][sel.j]>0):(sel.j!=null?sel.j===k:d.m[sel.i][k]>0);
 }
 function probe(sel){
   for(const el of [...paths,...nodes]){const yes=isMatch(sel,el);el.classList.toggle('probe',!active&&!!sel&&yes);el.classList.toggle('probe-dim',!active&&!!sel&&!yes);}
 }
const make=(tag,attrs,text)=>{let e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e};
 function show(sel){
  active=sel; probe(null);info.dataset.selection=String(!!sel);
  for(const btn of alternatives){const l=btn.dataset.axis==='l',k=+btn.dataset.k;btn.setAttribute('aria-pressed',String(!!sel&&(l?sel.j==null&&sel.i===k:sel.i==null&&sel.j===k)));}
  for(const btn of qa('.pairpick',fig))btn.setAttribute('aria-pressed',String(!!sel&&sel.i===+btn.dataset.i&&sel.j===+btn.dataset.j));
  pool.replaceChildren();let msg=copy.select;let match=(p)=>!sel||((sel.i==null||+p.dataset.i===sel.i)&&(sel.j==null||+p.dataset.j===sel.j));
  paths.forEach(p=>{p.classList.toggle('dim',!match(p));p.classList.toggle('on',!!sel&&match(p));p.setAttribute('aria-pressed',sel?.i===+p.dataset.i&&sel?.j===+p.dataset.j?'true':'false')});
  nodes.forEach(p=>{const left=p.dataset.axis==='l',j=+p.dataset.k,has=!sel||(left?(sel.i!=null?sel.i===j:d.m[j][sel.j]>0):(sel.j!=null?sel.j===j:d.m[sel.i][j]>0));p.classList.toggle('dim',!has);p.setAttribute('aria-pressed',sel&&(left?sel.j==null&&sel.i===j:sel.i==null&&sel.j===j)?'true':'false')});
  reset.disabled=!sel;const pair=sel&&sel.i!=null&&sel.j!=null;units.disabled=!pair;unitsLabel.textContent=split?copy.merge:copy.split;units.setAttribute('aria-pressed',String(!!(split&&pair)));
  if(pair){let {i,j}=sel,n=d.m[i][j];msg=d.la[i]+' → '+d.lb[j]+': '+n + copy.of + d.n+' ('+pct(n,d.n)+').'+copy.shareIn+n+'/'+rows[i]+' ('+pct(n,rows[i])+'); '+copy.shareOut+n+'/'+cols[j]+' ('+pct(n,cols[j])+').';if(split){const p=paths.find(v=>+v.dataset.i===i&&+v.dataset.j===j);const a=Number(p.dataset.y1),b=Number(p.dataset.y2),h=Number(p.dataset.h);for(let z=0;z<n;z++){const off=h*(z+.5)/n;pool.append(make('path',{d:'M272 '+(a+off)+' C410 '+(a+off)+' 490 '+(b+off)+' 628 '+(b+off),fill:'none',stroke:'var(--flow-fibre)','stroke-width':Math.min(1.7,h/n*.48)}))}msg+=copy.units}}
  else if(sel){let l=sel.i!=null,k=l?sel.i:sel.j,n=(l?rows:cols)[k];msg=(l?copy.input:copy.output)+(l?d.la:d.lb)[k]+'. '+n + copy.of + d.n+' ('+pct(n,d.n)+')'+copy.related}
  info.textContent=msg;
 }
 function on(el,find){
  el.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')probe(find())});
  el.addEventListener('pointerleave',()=>probe(null));el.addEventListener('focus',()=>probe(find()));el.addEventListener('blur',()=>probe(null));
  let act=()=>{split=false;let newSel=find();show(JSON.stringify(newSel)===JSON.stringify(active)?null:newSel)};el.addEventListener('click',act);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act()}})}
 paths.forEach(p=>on(p,()=>({i:+p.dataset.i,j:+p.dataset.j})));nodes.forEach(g=>on(g,()=>g.dataset.axis==='l'?{i:+g.dataset.k}:{j:+g.dataset.k}));
 qa('.pairpick',fig).forEach(btn=>btn.addEventListener('click',()=>{split=false;show({i:+btn.dataset.i,j:+btn.dataset.j})}));
 fig.addEventListener('keydown',e=>{if(e.key==='Escape'&&(active||split)){e.preventDefault();split=false;show(null);}});
 reset.addEventListener('click',()=>{split=false;show(null)});units.addEventListener('click',()=>{split=!split;show(active)});show(null);
}
qa('figure.figure').forEach(activate);

if(window.DiscoveryIcons?.svg){
 for(const sum of qa('#top details > summary')){
   const label=document.createElement('span');label.textContent=sum.textContent;sum.replaceChildren(label);
   sum.classList.add('report-disclosure-label');
   if(sum.parentElement.querySelector('table.matrix'))addReportIcon(sum,'table',16);
   addReportIcon(sum,'chevron',16,true);
 }
}
