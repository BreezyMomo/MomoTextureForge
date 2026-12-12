import {uiText,uiFormat} from './ui-language.js';
import {editorIcon} from './editor-icons.js';
import {node,pathGet} from './tree-model.js';
import {BY_ID} from './catalog.js';

const storageKey='momo-texture-forge:parameter-tools:v1';
export function parameterTools(storage){
 const read=()=>{try{return JSON.parse(storage?.getItem(storageKey)??'{}')??{};}catch{return {};}};
 const saved=read();
 const set=list=>new Set(Array.isArray(list)?list.filter(x=>typeof x==='string'):[]);
 const stars=set(saved.stars),locks=set(saved.locks);
 const persist=()=>{try{storage?.setItem(storageKey,JSON.stringify({stars:[...stars],locks:[...locks]}));}catch{}};
 const identity=(n,path)=>path.startsWith('params.')?JSON.stringify([n.type,BY_ID.get(n.type)?.parameters.find(p=>p.slot===+path.slice(7))?.variable??path]):path;
 const locked=(n,path)=>locks.has(identity(n,path));
 let scope=null,query='',mode='all',expanded=false;
 function decorate(host,n,tab){
  const bar=host.querySelector('.inspector-animation-mode');
  if(!bar)return;
  const rows=[],seen=new Set(),defaults=node(n.kind,n.type);
  if(scope!==n.id+'|'+tab){scope=n.id+'|'+tab;query='';mode='all';}
  const make=(tag,cls)=>{const el=document.createElement(tag);el.className=cls;return el;};
  const chooser=make('button','studio-find-button');
  chooser.type='button';chooser.title=uiText('studio.searchHelp');chooser.textContent=uiText('studio.filter');
  const box=make('div','studio-finder'),search=make('input','studio-search'),filter=make('select','studio-filter');
  search.type='search';search.value=query;search.placeholder=uiText('studio.search');search.setAttribute('aria-label',search.placeholder);
  filter.setAttribute('aria-label',uiText('studio.filter'));
  for(const k of ['all','changed','animated','starred','locked'])filter.add(new Option(uiText('studio.show.'+k),k));
  filter.value=mode;
  const empty=make('small','tree-note');empty.textContent=uiText('studio.noFields');empty.hidden=true;
  const modules=[...host.querySelectorAll('details.inspector-module')],before=new Map();
  function apply(){
   const searching=expanded&&(query!==''||mode!=='all');
   const visible=new Set();
   for(const {row,path,id,text} of rows){
    const ok=!searching||text.includes(query)&&(mode==='all'||mode==='starred'&&stars.has(id)||mode==='locked'&&locks.has(id)||mode==='animated'&&n.tracks[path]?.keys.length||mode==='changed'&&pathGet(n,path)!==pathGet(defaults,path));
    row.classList.toggle('studio-filter-out',!ok);
    if(ok)for(let at=row.parentElement;at&&at!==host;at=at.parentElement)if(at.matches('details.inspector-module'))visible.add(at);
   }
   for(const m of modules){
    if(searching&&!before.has(m))before.set(m,m.open);
    m.classList.toggle('studio-filter-out',searching&&!visible.has(m));
    if(searching&&visible.has(m))m.open=true;
    if(!searching&&before.has(m)){m.open=before.get(m);before.delete(m);}
   }
   host.classList.toggle('studio-field-tools',expanded);
   empty.hidden=!searching||visible.size>0;box.hidden=!expanded;
   chooser.setAttribute('aria-expanded',String(expanded));
  }
  function toggle(container,set,id,key,name,icon){
   const b=make('button','studio-field-button');b.type='button';b.dataset.action=key;
   const sync=()=>{b.setAttribute('aria-pressed',String(set.has(id)));b.setAttribute('aria-label',uiFormat('studio.'+key,name));b.title=b.getAttribute('aria-label');};
   b.append(editorIcon(icon));sync();
   b.onclick=e=>{e.preventDefault();e.stopPropagation();if(set.has(id))set.delete(id);else set.add(id);persist();sync();apply();};
   container.append(b);
  }
  for(const input of host.querySelectorAll('[data-animation-path]')){
   const path=input.dataset.animationPath,row=input.closest('.tree-field,.tree-check');
   if(!row||seen.has(row)||input.dataset.animationNode!==n.id)continue;
   seen.add(row);
   const id=identity(n,path),name=row.querySelector(':scope>label')?.textContent||input.getAttribute('aria-label')||row.firstChild?.textContent||path;
   const param=path.startsWith('params.')&&BY_ID.get(n.type)?.parameters.find(p=>p.slot===+path.slice(7));
   const text=[path,name,param?.variable,...Object.values(param?.aliases??{}),row.querySelector('label')?.textContent].join(' ').toLowerCase();
   const tray=make('span','studio-field-actions');
   toggle(tray,stars,id,'favorite',name,'star');
   if(param)toggle(tray,locks,id,'lock',name,'lock');
   const label=row.querySelector(':scope>label,:scope>.color-choice-heading');
   (label??row).append(tray);
   rows.push({row,path,id,text});
  }
  if(!rows.length)return;
  bar.append(chooser);box.append(search,filter,empty);bar.after(box);
  chooser.onclick=()=>{expanded=!expanded;apply();if(expanded)search.focus();};
  search.oninput=()=>{query=search.value.trim().toLowerCase();apply();};
  filter.onchange=()=>{mode=filter.value;apply();};
  box.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();expanded=false;apply();chooser.focus();}};
  apply();
 }
 return {locked,decorate};
}
