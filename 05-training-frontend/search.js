/* Ephemeral, per-workspace index. Never persist terms, fetch private records, or send queries. */
globalThis.DiscoverySearch = (() => {
  'use strict';
  const tokens = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/ё/g,'е').match(/[\p{L}\p{N}]+/gu) || [];
  const norm = value => tokens(value).join(' ');
  // Optimal string alignment distance, including one swap of adjacent letters.
  // Banded rows and a length check bound the work to (2*limit+1) cells per character.
  function distance(a,b,limit){
    const n=a.length,m=b.length,fail=limit+1;
    if(Math.abs(n-m)>limit)return fail;
    let prev2=[],prev=Array.from({length:m+1},(_,i)=>i),next=[];
    for(let i=1;i<=n;i++){
      const lo=Math.max(1,i-limit),hi=Math.min(m,i+limit);let best=fail;
      next[lo-1]=lo===1?i:fail;next[hi+1]=fail;
      for(let j=lo;j<=hi;j++){
        let v=Math.min(prev[j]+1,next[j-1]+1,prev[j-1]+Number(a[i-1]!==b[j-1]));
        if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,prev2[j-2]+1);
        next[j]=v;best=Math.min(best,v);
      }
      if(best>limit)return fail;
      [prev2,prev,next]=[prev,next,prev2];
    }
    return Math.min(prev[m],fail);
  }
  function compile(records){
    const postings=new Map(),names=[],ids=[]; // word -> [record index, field weight]
    records.forEach((r,i)=>{
      const local=new Map(),put=(values,weight)=>{for(const v of values)for(const t of tokens(v))local.set(t,Math.max(local.get(t)||0,weight));};
      put(r.body||[],1);put(r.meta||[],3);put(r.titles||[],8);put(r.ids||[],9);
      names[i]=(r.titles||[]).map(norm).filter(Boolean);ids[i]=(r.ids||[]).map(norm).filter(Boolean);
      for(const [w,weight] of local){if(!postings.has(w))postings.set(w,[]);postings.get(w).push(i,weight)}
    });
    const dictionary=[...postings.keys()],cache=new Map();
    const codeHeads=new Set(ids.flat().filter(x=>/^[a-zа-я]+ [a-zа-я0-9 ]*\d/.test(x)).map(x=>x.split(' ')[0]));

    function termHits(qt){
      if(cache.has(qt))return cache.get(qt);
      const result=new Map(),numeric=/\d/u.test(qt);
      const limit=numeric||qt.length<4||qt.length>48?0:qt.length>=7?2:1;
      for(const word of dictionary){
        let cost;
        if(word===qt)cost=0;
        else if(qt.length>=2&&word.startsWith(qt))cost=1;
        else if(limit&&Math.abs(qt.length-word.length)<=limit){
          const d=distance(qt,word,limit);if(d>limit)continue;cost=d+1;
        }else continue;
        const list=postings.get(word);
        for(let j=0;j<list.length;j+=2){
          const id=list[j],old=result.get(id),weight=list[j+1];
          if(!old||cost<old.cost||cost===old.cost&&weight>old.weight)result.set(id,{cost,weight});
        }
      }
      if(cache.size>=80)cache.delete(cache.keys().next().value);
      cache.set(qt,result);return result;
    }
    function find(query,onlyKind){
      const q=norm(query);if(!q)return [];
      // A catalog code is an address. Never match its digits against unrelated prose.
      const raw=String(query).normalize('NFKC').toLowerCase().trim().replace(/[\p{Pd}−_]/gu,'-');
      if(/\d/.test(raw)&&codeHeads.has(raw.match(/^[a-zа-я]+/)?.[0])&&(/^[a-zа-я\d-]+$/.test(raw)||/^[a-zа-я]+\s+\d+$/.test(raw))){
        const code=q.replaceAll(' ',''),exact=[],starts=[];
        records.forEach((r,i)=>{
          if(onlyKind&&(r.type!=='record'||r.kind!==onlyKind))return;
          const forms=ids[i].map(v=>v.replaceAll(' ',''));
          if(forms.includes(code))exact.push({record:r,score:105000,method:'exact',i});
          else if(forms.some(v=>v.startsWith(code)))starts.push({record:r,score:90000,method:'prefix',i});
        });
        // A CP can have both its source-analysis panel and a graph representation.
        return exact.length?exact.sort((a,b)=>Number(b.record.type==='pattern')-Number(a.record.type==='pattern')):starts;
      }
      const words=[...new Set(q.split(' '))];if(words.length>40)return []; // pasted passages are not search terms
      const hits=words.map(termHits).sort((a,b)=>a.size-b.size);
      const found=[];
      for(const [i] of hits[0]){
        const record=records[i];if(onlyKind&&(record.type!=='record'||record.kind!==onlyKind))continue;
        let worst=0,penalty=0,strength=0,all=true;
        for(const h of hits){const v=h.get(i);if(!v){all=false;break;}worst=Math.max(worst,v.cost);penalty+=v.cost;strength+=v.weight;}
        if(!all)continue;
        const idMatch=ids[i].includes(q)||(/^[a-zа-я]{1,6}\d{1,4}$/.test(q)&&ids[i].some(s=>s.replaceAll(' ','')===q));
        const full=names[i].includes(q),prefix=names[i].some(s=>s.startsWith(q)),phrase=names[i].some(s=>s.includes(' '+q));
        const score=(idMatch?80000:full?60000:0)+(4-worst)*6000+(prefix?700:phrase?200:0)+strength*18/words.length-penalty*8+(record.type==='section'?20:0);
        found.push({record,score,method:idMatch||full?'exact':worst>=2?'fuzzy':worst===1?'prefix':'exact',i});
      }
      return found.sort((a,b)=>b.score-a.score||a.i-b.i);
    }
    return {find,records};
  }
  // Alternate names describe these actual destinations, not inferred record content.
  const sectionAliases={
    home:['Главная','Home','Overview'],documents:['Документ','Documents','Document'],hypotheses:['Реестр гипотез','Дерево гипотез','Граф гипотез','Hypothesis graph','Hypothesis tree','Hypothesis registry'],
    researchHub:['Центр исследований','Interview hub'],researchPlan:['План исследования'],researchAnalysis:['Качественный анализ','Qualitative analysis'],
    researchSurveys:['Опросы','Surveys','Количественное исследование'],crud:['Права по ролям','Role permissions'],entities:['Модель продукта','Product entities'],
    matrix:['Требования','Requirements','Requirements matrix'],tasks:['Задачи','Tasks'],report:['Отчёт','Report'],sync:['Синхронизация','Sync']
  };
  const quant=[
    ['', 'Что происходит со студенческими работами','What happens to student work?'],
    ['publication','Первая добровольная публикация','First voluntary publication'],
    ['discovery','Как находят чужие работы и зачем возвращаются','How students discover and revisit work'],
    ['recognition','Обратная связь и преподавательская отметка','Feedback and instructor endorsements'],
    ['life','Жизнь работы и возвращение автора',"A project’s life and the author’s return"],
    ['career','Профессиональный показ и внешняя возможность','Professional sharing and outside opportunities'],
    ['admissions','Понимание обучения и выбор направления','Understanding courses and choosing a program']
  ];
  function both(english,items){return [...new Set(items.filter(v=>typeof v==='string'&&v.trim()).flatMap(s=>[s,english(s)]))];}
  function sections({model,groups,titleFor,locale,uri}){
    const out=[],english=locale.searchEnglish,bi=items=>both(english,items);
    for(const [,ks] of groups)for(const kind of ks){
      const ru=titleFor(kind),en=english(ru);
      out.push({kind,type:'section',ru,en,icon:model.config[kind]?.icon||'layers',url:uri(kind),ids:[],titles:bi([ru,model.config[kind]?.singular,...(sectionAliases[kind]||[])]),body:bi([model.config[kind]?.desc]),meta:[]});
    }
    return out;
  }
  function build(ctx){
    const {model,rows,seed,graph,patterns,locale,uri,recordHref}=ctx,out=sections(ctx);
    const english=locale.searchEnglish,bi=items=>both(english,items);
    for(const kind of model.kinds)for(const row of rows(kind)){
      const id=model.recordId(kind,row),ru=model.recordTitle(kind,row);
      const doc=kind==='documents'?locale.searchEdition(row):null,original=kind==='documents'?seed?.documents?.find(r=>r.id===id):null;
      const en=doc&&original?.title===ru?doc.title:english(ru);
      // Read only author-visible fields, never sync credentials, private interview answers or revision metadata.
      const content=kind==='documents'?[row.body,doc?.body]:model.config[kind].fields.flatMap(([k])=>Array.isArray(row[k])?row[k]:[row[k]]);
      out.push({row,kind,type:'record',ru,en,icon:model.config[kind].icon,url:recordHref(kind,row),ids:[id],titles:[ru,en],meta:bi([row.category,row.status,row.N,row.source,row.B]),body:bi(content)});
    }
    for(const n of graph||[]){
      const id=n.displayId||n.id,ru=n.shortTitle||n.displayTitle||n.title,en=english(ru);
      out.push({kind:'hypotheses',type:'node',ru,en,label:id,icon:'bulb',url:uri('hypotheses','',{node:n.id}),ids:[id],titles:bi([ru,n.displayTitle||n.title]),meta:bi([n.type,n.evidenceStatus]),body:bi((n.details||[]).filter(s=>typeof s==='string'))});
    }
    for(const p of patterns||[]){
      const ru=p.title,en=english(ru);
      out.push({kind:'researchAnalysis',type:'pattern',ru,en,label:p.id,icon:'search',url:uri('researchAnalysis','',{pattern:p.id}),ids:[p.id],titles:[ru,en],meta:bi([p.strength,p.evidenceType]),body:bi([p.lead,p.conclusion,...(Array.isArray(p.essence)?p.essence:[])])});
    }
    for(const [anchor,ru,en] of quant)out.push({kind:'researchSurveys',type:'report',ru,en,icon:'report',url:'assets/quant/index.html'+(anchor?'#'+anchor:''),ids:[],titles:[ru,en,...(anchor?[]:['Sankey','Санкей','Потоки ответов','Survey report'])],meta:['Sankey','Санкей'],body:[]});
    return compile(out);
  }
  return {norm,distance,compile,build,sections};
})();
