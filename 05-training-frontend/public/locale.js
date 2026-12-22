/* Locale is a presentation preference. The workspace model, authored fields,
 * stable record IDs and exported originals stay canonical in either language. */
(() => {
  'use strict';
  const key = 'portfolio-discovery-is-english';
  let isEnglish = false, lookup = Object.create(null), documents = Object.create(null);
  try { isEnglish = localStorage.getItem(key) === 'true'; } catch {}
  const originalText = new WeakMap(), originalAttrs = new WeakMap();
  const skipText = 'script,style,input,textarea,pre,code,[contenteditable=true],[data-locale-original],[data-locale-toggle],.interview-answer';
  const attrs = ['title', 'aria-label', 'placeholder', 'alt'];
  const hasRU = /[А-ЯЁа-яё]/; let ready = false, loading;
  const toggle = () => document.querySelector('[data-locale-toggle]');
  function paintSwitch() {
    document.documentElement.lang = isEnglish ? 'en' : 'ru';
    const b = toggle(); if (!b) return;
    b.setAttribute('aria-pressed',String(isEnglish));
    b.setAttribute('aria-label',isEnglish?'Switch to Russian':'Переключить на английский');
    b.title = isEnglish?'Switch to Russian':'Переключить на английский';
  }
  function translate(s) {
    if (!isEnglish || typeof s!=='string' || !hasRU.test(s)) return s;
    const k=s.trim();if(!k)return s;
    let v=lookup[k];
    if(!v&&documentsByTitle.has(k))v=documentsByTitle.get(k);
    if(!v){const p=k.match(/^([+•→←–—#]+\s*|(?:\d+[.)]|[A-Z]+-[\w-]+)\s+[—–-]?\s*)(.+)$/u);if(p&&lookup[p[2]])v=p[1]+lookup[p[2]];}
    if(!v&&k.includes(' · '))v=k.split(' · ').map(x=>lookup[x]||x).join(' · ');
    if(!v&&k.includes(' / '))v=k.split(' / ').map(x=>lookup[x]||x).join(' / ');
    if(!v){
      let m;
      if((m=k.match(/^(\d+) из (\d+) задач завершено$/)))v=m[1]+' of '+m[2]+' tasks complete';
      else if((m=k.match(/^(\d+) из (\d+)$/)))v=m[1]+' of '+m[2];
      else if((m=k.match(/^(\d+) (?:слов[ао]?|слово) · Markdown$/)))v=m[1]+' words · Markdown';
      else if((m=k.match(/^Найдено: (\d+)$/)))v='Results: '+m[1];
      else if((m=k.match(/^Завершить задачу (.+)$/)))v='Complete task: '+(lookup[m[1]]||m[1]);
    }
    return v?s.slice(0,s.indexOf(k))+v+s.slice(s.indexOf(k)+k.length):s;
  }
  function localizeText(n){
    const p=n.parentElement;if(!p||p.closest(skipText))return;
    if(p.tagName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',p.value);
    const current=n.nodeValue, last=originalText.get(n);
    const raw=last&&current===last.rendered?last.source:current;
    if(!hasRU.test(raw))return;
    const rendered=translate(raw); originalText.set(n,{source:raw,rendered});
    if(current!==rendered)n.nodeValue=rendered;
  }
  function localizeAttrs(el){
    if(el.closest('[data-locale-toggle]'))return;
    for(const k of attrs){const current=el.getAttribute(k);if(!current)continue;
      let saved=originalAttrs.get(el);if(!saved)originalAttrs.set(el,saved={});
      const last=saved[k], source=last&&current===last.rendered?last.source:current;
      if(!hasRU.test(source))continue;
      const rendered=translate(source);saved[k]={source,rendered};if(current!==rendered)el.setAttribute(k,rendered);
    }
  }
  function apply(root){
    if(!root)return;if(root.nodeType===3){localizeText(root);return;}
    if(root.nodeType!==1 && root.nodeType!==9)return;
    if(root.nodeType===1)localizeAttrs(root);
    for(const el of root.querySelectorAll('[title],[aria-label],[placeholder],[alt]'))localizeAttrs(el);
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);while(w.nextNode())localizeText(w.currentNode);
  }
  const sources=new WeakMap(),documentsByTitle=new Map();
  function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,'0');}
  // Search must see the same approved English edition regardless of display language.
  function searchEnglish(s){return typeof s==='string'?((Object.hasOwn(lookup,s.trim())&&lookup[s.trim()])||documentsByTitle.get(s.trim())||s):s;}
  function edition(row){return isEnglish?searchEdition(row):null;}
  function searchEdition(row){
    if(!row)return null;const item=documents[row.id];if(!item||!item.body||typeof row.body!=='string')return null;
    const last=sources.get(row);if(last&&last.body===row.body)return last.ok?item:null;
    const ok=hash(row.body)===item.sourceBodyHash;sources.set(row,{body:row.body,ok});return ok?item:null;
  }
  function readBody(row){return edition(row)?.body??row?.body??'';}
  function title(row,seed){
    const original=seed?.find?.(r=>r.id===row.id);
    return isEnglish&&original&&row.title===original.title?(documents[row.id]?.title||translate(row.title)):row.title;
  }
  function matches(row,q,seed){
    if(!isEnglish||!q)return false;const folded=q.toLocaleLowerCase('en');
    if(seed?.documents&&row.body&&typeof row.title==='string'){
      const d=edition(row),name=title(row,seed.documents);
      if(name?.toLowerCase().includes(folded)||d?.body?.toLowerCase().includes(folded))return true;
    }
    return Object.values(row).some(x=>typeof x==='string'&&x.length<10000&&translate(x).toLowerCase().includes(folded));
  }
  function initTerms(){
    if(loading)return loading;
    loading=Promise.all(['data/locales-en.json','data/discovery-en.json'].map(url=>fetch(url).then(r=>{if(!r.ok)throw Error('Locale catalog unavailable');return r.json()}))).then(([dict,docs])=>{
      lookup=dict;documents=docs;ready=true;document.documentElement.dataset.localeReady='true';
      for(const row of Object.values(docs))if(row.sourceTitle&&row.title)documentsByTitle.set(row.sourceTitle,row.title);
      return true;
    }).catch(()=>{loading=null;return false;});
    return loading;
  }
  async function set(english,persist=true){
    isEnglish=Boolean(english);if(persist)try{localStorage.setItem(key,String(isEnglish))}catch{}
    paintSwitch();const loaded=!isEnglish||await initTerms();
    if(isEnglish&&!loaded){isEnglish=false;if(persist)try{localStorage.setItem(key,'false')}catch{};paintSwitch();const msg=document.querySelector('#toast');if(msg)msg.textContent='Не удалось загрузить перевод. Попробуйте ещё раз.';}
    window.dispatchEvent(new CustomEvent('discovery:locale'));apply(document.body);
  }
  window.DiscoveryLocale={get isEnglish(){return isEnglish},get ready(){return ready},t:translate,edition,searchEdition,searchEnglish,readBody,title,matches,apply,initTerms,hash};
  paintSwitch();
  document.addEventListener('click',e=>{if(e.target.closest('[data-locale-toggle]'))set(!isEnglish);});
  window.addEventListener('storage',e=>{if(e.key===key)set(e.newValue==='true',false)});
  const obs=new MutationObserver(records=>{for(const r of records){if(r.type==='childList')for(const n of r.addedNodes)apply(n);else if(r.type==='attributes')localizeAttrs(r.target);else localizeText(r.target);}});
  obs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
  if(isEnglish)set(true,false);
})();
