/* Isolated, dependency-free force simulation for the hypotheses workspace. */
window.HypothesesGraph = (() => {
  const icon=window.DiscoveryIcons.svg,disclosure=()=>'<span class="ds-disclosure" aria-hidden="true">'+icon('chevron',16)+'</span>';
  const ns='http://www.w3.org/2000/svg';
  const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const element=(name,attrs={})=>{const e=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e};
  const entities = [
    ['H','Hypothesis','Гипотеза','Проверяемое предположение о проблеме, поведении или эффекте.'],
    ['RF','Research Finding','Исследовательский вывод','Вывод непосредственно из исследовательских данных.'],
    ['CP','Cross-interview Pattern','Кросс-интервью паттерн','Закономерность, повторяющаяся при сравнении интервью.'],
    ['D','Decision','Решение','Принятое продуктовое решение или ограничение.'],
    ['REQ','Requirement','Требование','Конкретное продуктовое или системное требование.'],
    ['RISK','Risk','Риск','Угроза реализации ценности или проверке гипотезы.'],
    ['OPEN','Open Question','Открытый вопрос','Неопределённость, которую ещё нужно проверить.'],
    ['ACT','Activity','Действие','Наблюдаемое действие с работой после публикации.'],
    ['VAL','Value','Ценность','Полезная функция работы после учебной задачи.']
  ];
  const relations={STRONGLY_SUPPORTS:'сильно поддерживает',SUPPORTS:'поддерживает',CONFIRMS_PROBLEM:'подтверждает проблему',GATES:'необходимое условие',THREATENS:'угрожает',NEGATIVELY_AFFECTS:'негативно влияет',CONSTRAINS:'ограничивает',ENABLES:'создаёт возможность',LEADS_TO_HYPOTHESIS:'ведёт к гипотезе',CONTRIBUTES_TO:'вносит вклад',DOES_NOT_EQUAL:'не равно',DOES_NOT_PROVE:'не доказывает',DEFINES_VALIDATION_CRITERIA:'задаёт критерии проверки'};
  const legend=()=>`<aside class="hg-legend"><details open><summary>Легенда графа</summary><div class="hg-legend-body"><div class="hg-legend-index" aria-label="${window.DiscoveryLocale.isEnglish?'Map key':'Обозначения'}">${[['blue','Фокус','Focus'],['green','Поддержано','Supported'],['yellow','Частично','Partial'],['red','Риск','Risk'],['grey','Открыто','Open'],['shared','Общая связь','Shared']].map(([c,ru,en])=>`<span><i class="hg-dot ${c}"></i>${window.DiscoveryLocale.isEnglish?en:ru}</span>`).join('')}</div><details><summary>Сущности</summary>${entities.map(([id,en,ru,desc])=>`<div class="hg-legend-row"><strong>${id} — ${en}</strong><span>${ru}</span><small>${desc}</small></div>`).join('')}</details><details><summary>Как читать граф</summary><p>Research Findings и Cross-interview Patterns формируют основания и могут поддерживать Hypothesis. Гипотеза может приводить к Decisions, а решения — к Requirements. Risks угрожают реализации, Open Questions показывают неопределённости, Activities описывают действия, Values — ценность.</p></details><details><summary>Цвета и размеры</summary><p><i class="hg-dot blue"></i> Синий — фокус<br><i class="hg-dot green"></i> Зелёный — подтверждённый вывод или принятое решение (не доказательство эффекта)<br><i class="hg-dot yellow"></i> ${window.DiscoveryLocale.isEnglish?'Orange — partially supported':'Оранжевый — частично подтверждено'}<br><i class="hg-dot red"></i> Красный — риск<br><i class="hg-dot grey"></i> Серый — нейтральное или открытое<br><i class="hg-dot shared"></i> Фиолетовый ободок — общая сущность нескольких гипотез, не подтверждение<br><i class="hg-dot survey"></i> ${window.DiscoveryLocale.isEnglish?'Orange dot — awaiting quantitative research; H-01’s orange marker means partially supported':'Оранжевая точка — ожидает количественного исследования; оранжевый маркер H-01 — частично подтверждена'}</p><p><b>L — Large</b><br>Центральная или системообразующая сущность.</p><p><b>M — Medium</b><br>Значимая поддерживающая сущность.</p><p><b>S — Small</b><br>Локальная или уточняющая сущность.</p><p>Размер — важность, не статус. Компактные ссылки не имеют назначенной важности.</p></details><details><summary>Типы связей</summary><p>Стрелка показывает направление отношения.</p>${Object.entries(relations).map(([key,value])=>`<div class="hg-legend-row"><strong>${key}</strong><small>${value}</small></div>`).join('')}</details><p>Нажмите на узел, чтобы открыть карточки.</p></div></details></aside>`;
  async function mount(host){
    if(!host)return;
    host.innerHTML='<header class="hg-heading"><span>PORTFOLIO / RESEARCH</span><h1>Гипотезы</h1><p>Связи между гипотезой, исследованием и продуктовыми решениями</p></header><div class="hg-workspace"><div class="hg-loading">Загружаем граф…</div></div>';
    const box=host.querySelector('.hg-workspace');
    try {
      const response=await fetch('data/hypotheses-graph.json');if(!response.ok)throw Error('Данные недоступны');
      const data=await response.json();if(!host.isConnected)return;
      if(!Array.isArray(data.nodes)||!Array.isArray(data.edges)||!data.nodes.length)throw Error('Неверный формат данных');
      const nodes=data.nodes.map((n,i)=>({...n,shared:n.shared||n.id==='RF-H06-06',clusterX:n.shared?0:(/H07|H-07/.test(n.id)?-1650:/H08|H-08/.test(n.id)?1650:(/H06-ADM|H-06-ADM/.test(n.id)?1650:((/H06|H-06/.test(n.id))?0:(/H03|H-03/.test(n.id))?-850:(/H04|H-04/.test(n.id))?850:(i>=17?850:-850)))),clusterY:n.shared?0:(/H07|H-07|H08|H-08/.test(n.id)?3000:(/H06-ADM|H-06-ADM/.test(n.id)?1700:((/H06|H-06/.test(n.id))?1600:(/H03|H-03|H04|H-04/.test(n.id))?750:-750))),x:Math.cos(i*2.4)*(i?230:0)+(n.shared?0:(/H07|H-07/.test(n.id)?-1650:/H08|H-08/.test(n.id)?1650:(/H06-ADM|H-06-ADM/.test(n.id)?1650:((/H06|H-06/.test(n.id))?0:(/H03|H-03/.test(n.id))?-850:(/H04|H-04/.test(n.id))?850:(i>=17?850:-850))))),y:Math.sin(i*2.4)*(i?220:0)+(n.shared?0:(/H07|H-07|H08|H-08/.test(n.id)?3000:(/H06-ADM|H-06-ADM/.test(n.id)?1700:((/H06|H-06/.test(n.id))?1600:(/H03|H-03|H04|H-04/.test(n.id))?750:-750)))),vx:0,vy:0,r:n.importance==='L'?48:n.importance==='M'?39:31}));
      const byId=new Map(nodes.map(n=>[n.id,n]));if(byId.size!==nodes.length||data.edges.some(e=>!byId.has(e.source)||!byId.has(e.target)))throw Error('Связи содержат неизвестные узлы');
      const edges=data.edges.map(e=>({...e,a:byId.get(e.source),b:byId.get(e.target)}));
      const en=window.DiscoveryLocale.isEnglish,ui=(ru,eng)=>en?eng:ru;
      const instructions=ui('Прокрутка листает страницу. Для перемещения схемы на сенсорном экране включите «Двигать схему». Масштаб меняют кнопки или Ctrl и колесо.', 'Scroll to read the page. Enable “Pan map” to move the diagram on a touch screen. Zoom with the buttons or Ctrl and the wheel.');
      box.innerHTML='<div class="hg-rail">'+legend().replaceAll('</summary>',disclosure()+'</summary>')+'<div class="hg-tools" role="group" aria-label="'+ui('Управление схемой','Map controls')+'"><button type="button" class="hg-pan-mode" aria-pressed="false">'+ui('Двигать схему','Pan map')+'</button><button type="button" class="hg-reset" aria-label="'+ui('Показать всю схему','Fit entire map')+'">'+icon('fit',20)+'</button><button type="button" class="hg-zoom-in" aria-label="'+ui('Увеличить масштаб','Zoom in')+'">'+icon('plus',20)+'</button><button type="button" class="hg-zoom-out" aria-label="'+ui('Уменьшить масштаб','Zoom out')+'">'+icon('minus',20)+'</button></div></div><svg class="hg-canvas" role="group" aria-label="'+ui('Интерактивный граф гипотез','Interactive hypothesis map')+'" aria-describedby="hg-usage"></svg><p id="hg-usage" class="hg-usage">'+instructions+'</p><div class="hg-detail" hidden></div>';
      const svg=box.querySelector('.hg-canvas'),detail=box.querySelector('.hg-detail'),panButton=box.querySelector('.hg-pan-mode');
      box.querySelector('.hg-legend > details').open=false;
      panButton.onclick=()=>{const active=panButton.getAttribute('aria-pressed')!=='true';panButton.setAttribute('aria-pressed',String(active));svg.classList.toggle('is-panning',active)};
      const defs=element('defs'),marker=element('marker',{id:'hg-arrow',viewBox:'0 0 10 10',refX:'9',refY:'5',markerWidth:'5',markerHeight:'5',orient:'auto-start-reverse'}),arrow=element('path',{d:'M 0 0 L 10 5 L 0 10 z',fill:'var(--ui-graph-edge)'});marker.append(arrow);defs.append(marker);const activeMarker=marker.cloneNode(true);activeMarker.id='hg-arrow-active';activeMarker.firstChild.setAttribute('fill','var(--ui-focus)');defs.append(activeMarker);const sharedMarker=marker.cloneNode(true);sharedMarker.id='hg-arrow-shared';sharedMarker.firstChild.setAttribute('fill','var(--data-shared)');defs.append(sharedMarker);svg.append(defs);
      const plane=element('g');svg.append(plane);const edgeLayer=element('g'),nodeLayer=element('g');plane.append(edgeLayer,nodeLayer);
      for(const e of edges){e.el=element('line',{class:'hg-edge','marker-end':'url(#hg-arrow)'});const title=element('title');title.textContent=(byId.get(e.source)?.displayId||e.source)+' → '+e.relation+' → '+(e.targetLabel||byId.get(e.target)?.displayId||e.target);e.el.append(title);edgeLayer.append(e.el)}
      for(const n of nodes){n.el=element('g',{class:'hg-node hg-'+n.colorRole+(n.shared?' hg-shared':''),tabindex:'0',role:'button','aria-label':n.displayTitle||n.id+' '+n.shortTitle});const shared=element('circle',{r:n.r+7,class:'hg-shared-ring'});const ring=element('circle',{r:n.r+3,class:'hg-ring'});const c=element('circle',{r:n.r,class:'hg-node-fill'});const id=element('text',{class:'hg-node-id',y:'4','text-anchor':'middle'});id.textContent=n.displayId||n.id;const label=element('text',{class:'hg-node-label',y:n.r+20,'text-anchor':'middle'});const heading=window.DiscoveryLocale.t(n.displayTitle||n.shortTitle);const titleWords=(n.displayTitle?heading.replace(/^H-0[56]\s*[:—–-]\s*/,''):heading).split(' ');let titleLine='';const titleLines=[];for(const word of titleWords){if(titleLine&&(titleLine+' '+word).length>24){titleLines.push(titleLine);titleLine=word}else titleLine+=(titleLine?' ':'')+word}if(titleLine)titleLines.push(titleLine);titleLines.forEach((text,i)=>{const part=element('tspan',{x:0,dy:i?13:0});part.textContent=text;label.append(part)});n.el.append(shared,ring,c,id,label);if(n.awaitingSurvey){const dot=element('circle',{cx:n.r*.72,cy:-n.r*.72,r:6,class:'hg-survey-marker'});const info=element('title');info.textContent='Ожидает количественного исследования';dot.append(info);n.el.append(dot)}if(n.evidenceStatus==='partial'){const evidence=element('circle',{cx:-n.r*.72,cy:-n.r*.72,r:7,class:'hg-evidence-marker'});const note=element('title');note.textContent='Исследовательский статус: частично подтверждена';evidence.append(note);n.el.append(evidence)}nodeLayer.append(n.el)}
      // Fit the unmodified ID inside the actual ink-safe chord of each circle.
      // Prefer breaks after hyphens/spaces, and split a long token only if unavoidable.
      // The hit target, radius, coordinates and full accessible ID are unchanged.
      function fitNodeIds(){
        if(!host.isConnected)return;
        const ctx=document.createElement('canvas').getContext('2d');if(!ctx)return;
        const sample=getComputedStyle(nodes[0].el.querySelector('.hg-node-id'));
        const fontSize=parseFloat(sample.fontSize),cache=new Map();
        const width=(s,size)=>{const key=size+':'+s;if(!cache.has(key)){ctx.font=sample.fontWeight+' '+size+'px '+sample.fontFamily;cache.set(key,ctx.measureText(s).width)}return cache.get(key)};
        for(const n of nodes){
          const id=n.el.querySelector('.hg-node-id'),raw=n.displayId||n.id,r=n.r-4;
          let lines=null,size=fontSize,step=10;
          const chord=(i,count)=>2*Math.sqrt(Math.max(0,r*r-(Math.abs((i-(count-1)/2)*step)+size*.72)**2));
          for(const ratio of [1,.94,.88,.82]){
            size=fontSize*ratio;step=size*1.12;
            for(const hard of [false,true]){
              for(let count=1;!lines&&count<=5;count++){
                const caps=Array.from({length:count},(_,i)=>chord(i,count)),failed=new Set();
                function wrap(start,row){
                  if(row===count)return start===raw.length?[]:null;
                  const key=start+':'+row;if(start===raw.length||failed.has(key))return null;
                  for(let end=raw.length;end>start;end--){
                    if(!hard&&end<raw.length&&!/[-\s]/.test(raw[end-1]))continue;
                    const run=raw.slice(start,end);if(width(run,size)>caps[row])continue;
                    const tail=wrap(end,row+1);if(tail)return [run,...tail];
                  }
                  failed.add(key);return null;
                }
                lines=wrap(0,0);
              }
              if(lines)break;
            }
            if(lines)break;
          }
          // Extremely long future IDs still keep every character inside the
          // circle rather than falling back to an unbounded line.
          if(!lines){const chunks=4;lines=Array.from({length:chunks},(_,i)=>raw.slice(Math.round(i*raw.length/chunks),Math.round((i+1)*raw.length/chunks))).filter(Boolean)}
          id.replaceChildren();id.style.fontSize=size+'px';id.setAttribute('y',size*.33-(lines.length-1)*step/2);
          lines.forEach((value,i)=>{const span=element('tspan',{x:0,dy:i?step:0,textLength:Math.min(width(value,size),chord(i,lines.length)),lengthAdjust:'spacingAndGlyphs'});span.textContent=value;id.append(span)});
        }
      }
      fitNodeIds();document.fonts?.ready.then(fitNodeIds);
      let scale=.55,tx=0,ty=0,selected=null,hovered=null,drag=null,frame=0,alpha=1,userMoved=false;
      const resize=()=>{if(!svg.clientWidth)return; if(!tx&&!ty){tx=svg.clientWidth*.52;ty=svg.clientHeight*.48}updateTransform()};
      const updateTransform=()=>{plane.setAttribute('transform',`translate(${tx} ${ty}) scale(${scale})`);positionCard()};
      function cardBounds(){const r=detail.getBoundingClientRect(), margin=8;return {left:Math.max(0,-r.left)+margin,top:Math.max(0,-r.top)+margin,right:Math.min(r.width,innerWidth-r.left)-margin,bottom:innerHeight-r.top-margin}}
      function clampCard(el){const b=cardBounds(), width=Math.max(1,b.right-b.left),height=Math.max(1,b.bottom-b.top);el.style.width=Math.min(el.classList.contains('hg-key')?442:360,width)+'px';const sc=el.querySelector('.hg-card-scroll'),header=el.querySelector('.hg-card-handle');const hh=header.offsetHeight;let x=Math.max(b.left,Math.min(parseFloat(el.style.left)||b.left,b.right-el.offsetWidth)),y=Math.max(b.top,Math.min(parseFloat(el.style.top)||b.top,b.bottom-Math.min(height,hh+40)));el.style.left=x+'px';el.style.top=y+'px';el.style.maxHeight=Math.max(1,b.bottom-y)+'px';sc.style.maxHeight=Math.max(0,Math.min(el.classList.contains('hg-key')?Math.max(170,height*.84):Math.max(160,height*.65),b.bottom-y-hh-2))+'px'}
      function positionCard(){detail.querySelectorAll('.hg-card[data-float]').forEach(clampCard)}
      // Fit the drawing to its own grid cell, never to the page's scroll offset.
      const cardObserver=new ResizeObserver(()=>{if(!host.isConnected){cardObserver.disconnect();return}fitInitial();positionCard()});cardObserver.observe(svg);
      const syncFloating=()=>{if(host.isConnected){positionCard();return}window.removeEventListener('scroll',syncFloating);cardObserver.disconnect()};
      window.addEventListener('scroll',syncFloating,{passive:true});
      function emphasize(){const current=hovered||selected, linked=new Set(current?[current.id]:[]);if(current)for(const e of edges)if(e.source===current.id||e.target===current.id){linked.add(e.source);linked.add(e.target)}for(const n of nodes){n.el.classList.toggle('hg-dim',!!current&&!linked.has(n.id));n.el.classList.toggle('hg-selected',n===selected);n.el.classList.toggle('hg-hover',n===hovered)}for(const e of edges){const active=!!current&&(e.source===current.id||e.target===current.id);e.el.classList.toggle('hg-active',active);e.el.classList.toggle('hg-shared-active',active&&!!current.shared);e.el.classList.toggle('hg-dim',!!current&&!active);e.el.setAttribute('marker-end',active?(current.shared?'url(#hg-arrow-shared)':'url(#hg-arrow-active)'):'url(#hg-arrow)')}}
      function clearSelection(){selected=null;hovered=null;detail.hidden=true;detail.innerHTML='';emphasize()}
      box.addEventListener('keydown',e=>{
        if(e.key!=='Escape'||detail.hidden)return;e.preventDefault();
        const active=e.target.closest('.hg-card[data-float]');
        if(active){active.querySelector('.hg-close').click();return}
        const node=selected;clearSelection();node?.el.focus({preventScroll:true});svg.scrollIntoView({block:"nearest"});
      });
      function choose(n,center=false){userMoved=true;selected=n;hovered=null;emphasize();if(n.type==='H'&&scale<.7){scale=.7;center=true}if(center){tx=svg.clientWidth*.43-n.x*scale;ty=svg.clientHeight*.48-n.y*scale;updateTransform()}
        const details=[...(n.details||[]),...(n.sharedDetails||[])], shortIndex=details.findIndex(t=>t==='Коротко:'||t.includes('Короткая формулировка'));
        const status=n.status||(details.find(t=>/^Статус(?: исследования)?:/.test(t))||'').replace(/^Статус(?: исследования)?:\s*/, '');
        const role=details.find(t=>t.startsWith('Роль:'))||'';
        const short=shortIndex>=0?details[shortIndex+1]:'';
        const sourceAttrs=details.filter(t=>/^(Тип|Статус|Статус исследования|Цвет|Размер|Роль):/.test(t));
        const idLink=(id,label=byId.get(id)?.displayId||id)=>byId.has(id)?'<button type="button" class="hg-entity-link" data-node="'+escape(id)+'">'+escape(label===id?(byId.get(id)?.displayId||id):label)+'</button>':escape(label);
        const linkText=text=>{text=window.DiscoveryLocale.t(text);let out='',last=0;const ids=nodes.map(x=>x.id).filter(id=>/^(?:H|RF|CP|OPEN|RISK|ACT|VAL|REQ|D)-[A-Z0-9-]+$/.test(id)).sort((a,b)=>b.length-a.length);const pattern=new RegExp('https?:\\/\\/[^\\s<>]+|\\b(?:'+ids.join('|')+')(?![A-Z0-9-])','g');for(const m of text.matchAll(pattern)){out+=escape(text.slice(last,m.index));if(m[0].startsWith('http')){const url=m[0].replace(/[.,;]+$/,'');out+='<a href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+escape(url)+'</a>'+escape(m[0].slice(url.length))}else out+=idLink(m[0]);last=m.index+m[0].length}return out+escape(text.slice(last))};
        const groups=[];let group={title:'Подробно',items:[]};
        for(let i=0;i<details.length;i++){const t=details[i];if(/^(Тип|Статус|Статус исследования|Цвет|Размер|Роль):/.test(t)||(shortIndex>=0&&(i===shortIndex||i===shortIndex+1)))continue;if(/^\d+\.\d+\.|^\d+\. Что H-01 не доказывает|^\d+\. Критерий будущего/.test(t)||/^(Подробно|Что требуется проверить|Необходимо определить|Важно|Следствие):$/.test(t)){if(group.items.length)groups.push(group);group={title:t.replace(/^\d+(?:\.\d+)?\.\s*/, '').replace(/:$/, ''),items:[]};continue}if(/^(Связь|Связи|Ключевая связь):$/.test(t))continue;group.items.push(t)}if(group.items.length)groups.push(group);
        const card=(title,body,key=false)=>'<article class="hg-card'+(key?' hg-key':'')+'" tabindex="0"><header class="hg-card-handle"><span>'+escape(title)+'</span><button class="hg-close" type="button" aria-label="Закрыть карточку">'+icon('close',16)+'</button></header><div class="hg-card-scroll">'+body+'</div><button type="button" class="hg-card-top" aria-label="Вернуться к началу карточки" hidden>'+icon('up',16)+'</button></article>';
        const summary='<span class="hg-detail-kicker">'+escape(n.type==='Ссылка'?'Связанное направление':n.type)+' · '+escape(n.displayId||n.id)+'</span><h2>'+escape(n.displayTitle||n.shortTitle)+'</h2><div class="hg-meta">'+(status?'<span>'+escape(status)+'</span>':'')+(n.importance?'<span>'+ui('Важность','Importance')+' · '+escape(n.importance)+'</span>':'')+(n.shared?'<span>Общая сущность нескольких гипотез</span>':'')+(n.awaitingSurvey?'<span>Ожидает количественного исследования</span>':'')+(n.evidenceStatus==='partial'&&status.toLowerCase()!=='частично подтверждена'?'<span>Частично подтверждена</span>':'')+'</div>'+(short?'<p class="hg-key-text">'+linkText(short)+'</p>':'')+(role?'<p>'+linkText(role)+'</p>':'');
        const rel=edges.filter(e=>e.source===n.id||e.target===n.id);
        let html=sourceAttrs.length?card(ui('Поля источника','Source fields'),sourceAttrs.map(t=>'<p>'+linkText(t)+'</p>').join('')):'';
        for(const g of groups)html+=card(g.title,g.items.map(t=>'<p>'+linkText(t)+'</p>').join(''));
        if(n.absorbedEntities?.length)html+=card('Вложенные требования',n.absorbedEntities.map(req=>'<details><summary>'+escape(req.id+' — '+req.title)+'</summary>'+req.details.map(t=>'<p>'+linkText(t)+'</p>').join('')+'</details>').join(''));
        if(n.images?.length)html+=card('Иллюстрации источников',n.images.map(item=>'<figure><a href="'+escape(item.src)+'" target="_blank" rel="noopener noreferrer"><img src="'+escape(item.src)+'" alt="'+escape(item.alt)+'" loading="lazy" style="width:100%;height:auto"></a><figcaption>'+escape(item.caption)+'</figcaption></figure>').join(''));
        if(rel.length)html+=card('Связи',rel.map(e=>'<p class="hg-relation">'+idLink(e.source)+' <span title="'+escape(relations[e.relation]||e.relation)+'">→ '+escape(e.relation)+' →</span> '+idLink(e.target,e.targetLabel||e.target)+'</p>').join(''));
        // A selected node opens a single reading surface, rather than many
        // overlapping windows. Any subsection can still be detached and dragged.
        const template=document.createElement('template');template.innerHTML=html;
        const sheets=[...template.content.querySelectorAll('.hg-card')].map(a=>({title:a.querySelector('header>span').textContent,body:a.querySelector('.hg-card-scroll').innerHTML}));
        const index=sheets.map(({title,body},i)=>'<details class="hg-sheet"><summary><small>'+String(i+1).padStart(2,'0')+'</small><span>'+escape(title)+'</span>'+disclosure()+'</summary><div class="hg-sheet-body">'+body+'<button type="button" class="hg-detach" data-sheet="'+i+'">'+ui('Открыть отдельно','Open separately')+icon('external',16)+'</button></div></details>').join('');
        detail.innerHTML=card(ui('Карточка узла','Node record'),summary+index,true);detail.hidden=false;
        detail.onclick=e=>{
          const link=e.target.closest('.hg-entity-link');if(link){choose(byId.get(link.dataset.node),true);return}
          const detach=e.target.closest('.hg-detach');if(!detach)return;
          const i=Number(detach.dataset.sheet),sheet=sheets[i];if(!sheet)return;
          const old=detail.querySelector('[data-float="'+i+'"]');if(old){old.style.zIndex=String(++z);old.focus({preventScroll:true});return;}
          detail.insertAdjacentHTML('beforeend',card(sheet.title,sheet.body));
          const next=detail.lastElementChild;next.dataset.float=String(i);bindCard(next,detail.children.length-1);next.focus({preventScroll:true});
        };
        let z=2;
        function bindCard(cardEl,index){
          // The primary record is on the page. Only explicitly detached sheets float.
          if(cardEl.classList.contains('hg-key')){cardEl.querySelector('.hg-close').onclick=()=>{clearSelection();n.el.focus({preventScroll:true});svg.scrollIntoView({block:'nearest'})};return}
          const bounds=cardBounds(),width=Math.max(1,bounds.right-bounds.left),height=Math.max(1,bounds.bottom-bounds.top);
          const isKey=cardEl.classList.contains('hg-key'),cw=Math.min(isKey?442:360,width), phone=width<600;
          cardEl.style.left=(isKey?bounds.right-cw:bounds.left+Math.min(width-cw,phone?0:24*index))+'px';
          cardEl.style.top=(bounds.top+Math.min((phone?7:16)*index,height*.25))+'px';cardEl.style.zIndex=String(++z);clampCard(cardEl);
          const bring=()=>{cardEl.style.zIndex=String(++z)};cardEl.addEventListener('pointerdown',bring);cardEl.addEventListener('wheel',e=>e.stopPropagation());
          const handle=cardEl.querySelector('.hg-card-handle');let moving=null;
          handle.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;e.stopPropagation();bring();moving={x:e.clientX,y:e.clientY,left:parseFloat(cardEl.style.left),top:parseFloat(cardEl.style.top)};handle.setPointerCapture(e.pointerId);cardEl.classList.add('hg-dragging')});
          handle.addEventListener('pointermove',e=>{if(!moving)return;e.stopPropagation();cardEl.style.left=(moving.left+e.clientX-moving.x)+'px';cardEl.style.top=(moving.top+e.clientY-moving.y)+'px';clampCard(cardEl)});
          const finish=()=>{moving=null;cardEl.classList.remove('hg-dragging')};handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);
          cardEl.querySelector('.hg-close').onclick=()=>{const origin=cardEl.hasAttribute('data-float')?detail.querySelector('.hg-detach[data-sheet="'+cardEl.dataset.float+'"]'):null;cardEl.remove();if(!detail.querySelector('.hg-card')){clearSelection();n.el.focus({preventScroll:true})}else (origin?.offsetWidth?origin:detail.querySelector('.hg-card'))?.focus({preventScroll:true})};
          const scroller=cardEl.querySelector('.hg-card-scroll'),top=cardEl.querySelector('.hg-card-top');scroller.addEventListener('scroll',()=>{top.hidden=scroller.scrollTop<80});top.onclick=()=>scroller.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
        }
        bindCard(detail.firstElementChild,0);
        // Keep keyboard users within the opened reading surface; Escape restores the node.
        detail.firstElementChild.focus({preventScroll:true});detail.firstElementChild.scrollIntoView({block:'start'});
      }

      function paint(){for(const n of nodes)n.el.setAttribute('transform',`translate(${n.x} ${n.y})`);for(const e of edges){const dx=e.b.x-e.a.x,dy=e.b.y-e.a.y,d=Math.hypot(dx,dy)||1;e.el.setAttribute('x1',e.a.x+dx/d*e.a.r);e.el.setAttribute('y1',e.a.y+dy/d*e.a.r);e.el.setAttribute('x2',e.b.x-dx/d*(e.b.r+3));e.el.setAttribute('y2',e.b.y-dy/d*(e.b.r+3))}positionCard()}
      function fitInitial(){
        if(userMoved||!svg.clientWidth)return;
        const xs=nodes.map(n=>n.x),ys=nodes.map(n=>n.y),minX=Math.min(...xs)-110,maxX=Math.max(...xs)+110,minY=Math.min(...ys)-115,maxY=Math.max(...ys)+115;
        // Legend and tools are outside the drawing; both sides of the actual
        // page grid are usable. The data centres and relationships never move.
        const margin=svg.clientWidth<=700?10:22,left=margin,right=margin,top=margin,bottom=margin;
        const ww=Math.max(32,svg.clientWidth-left-right),hh=Math.max(32,svg.clientHeight-top-bottom);
        scale=Math.max(.015,Math.min(.65,ww/(maxX-minX),hh/(maxY-minY)));
        tx=left+(ww-(maxX-minX)*scale)/2-minX*scale;ty=top+(hh-(maxY-minY)*scale)/2-minY*scale;updateTransform();
      }
      function tick(){if(!host.isConnected){frame=0;return}for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){let a=nodes[i],b=nodes[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.max(1,Math.hypot(dx,dy)),f=(5000/(d*d)+(d<205?(205-d)*.035:0))*alpha;dx/=d;dy/=d;if(!a.fixed){a.vx-=dx*f;a.vy-=dy*f}if(!b.fixed){b.vx+=dx*f;b.vy+=dy*f}}for(const e of edges){let dx=e.b.x-e.a.x,dy=e.b.y-e.a.y,d=Math.hypot(dx,dy)||1,f=(d-250)*.004*alpha;dx/=d;dy/=d;if(!e.a.fixed){e.a.vx+=dx*f;e.a.vy+=dy*f}if(!e.b.fixed){e.b.vx-=dx*f;e.b.vy-=dy*f}}for(const n of nodes)if(!n.fixed){n.vx=(n.vx+(n.clusterX-n.x)*.012*alpha)*.82;n.vy=(n.vy+(n.clusterY-n.y)*.012*alpha)*.82;n.x+=n.vx;n.y+=n.vy}alpha*=.975;paint();if(!userMoved)fitInitial();if(alpha>.008)frame=requestAnimationFrame(tick);else{frame=0;fitInitial()}}
      const start=()=>{alpha=Math.max(alpha,.6);if(!frame)frame=requestAnimationFrame(tick)};
      for(const n of nodes){n.el.addEventListener('pointerenter',()=>{hovered=n;emphasize()});n.el.addEventListener('pointerleave',()=>{hovered=null;emphasize()});n.el.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.stopPropagation();userMoved=true;drag={node:n,x:e.clientX,y:e.clientY,moved:false};n.fixed=true;n.el.setPointerCapture(e.pointerId)});n.el.addEventListener('pointermove',e=>{if(drag?.node!==n)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>2)drag.moved=true;n.x+=dx/scale;n.y+=dy/scale;drag.x=e.clientX;drag.y=e.clientY;start();paint()});n.el.addEventListener('pointerup',()=>{if(drag?.node!==n)return;const moved=drag.moved;drag=null;n.fixed=false;if(!moved)choose(n);start()});n.el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(n)}})}
      svg.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('.hg-node')||(e.pointerType==='touch'&&!svg.classList.contains('is-panning')))return;userMoved=true;drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};svg.setPointerCapture(e.pointerId)});svg.addEventListener('pointermove',e=>{if(!drag||drag.node)return;if(Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>4)drag.moved=true;tx+=e.clientX-drag.x;ty+=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;updateTransform()});svg.addEventListener('pointerup',()=>{if(drag&&!drag.node){if(!drag.moved)clearSelection();drag=null}});
      svg.addEventListener('pointercancel',()=>{if(drag?.node){drag.node.fixed=false;start()}drag=null});
      function zoom(f,x=svg.clientWidth/2,y=svg.clientHeight/2){userMoved=true;let next=Math.max(.015,Math.min(2,scale*f));tx=x-(x-tx)*next/scale;ty=y-(y-ty)*next/scale;scale=next;updateTransform()}
      svg.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();const rect=svg.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.001),e.clientX-rect.left,e.clientY-rect.top)},{passive:false});box.querySelector('.hg-zoom-in').onclick=()=>zoom(1.2);box.querySelector('.hg-zoom-out').onclick=()=>zoom(1/1.2);box.querySelector('.hg-reset').onclick=()=>{userMoved=false;fitInitial()};
      resize();fitInitial();paint();frame=requestAnimationFrame(tick);
      const deepId=new URLSearchParams(location.hash.split('?')[1]||'').get('node');
      if(deepId&&byId.has(deepId))choose(byId.get(deepId),true);
    }catch(error){if(host.isConnected)box.innerHTML='<div class="hg-loading" role="alert">Не удалось загрузить граф. Проверьте данные и обновите страницу.</div>';console.error('Hypotheses graph:',error)}
  }
  return {mount};
})();
