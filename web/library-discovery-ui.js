import {treeSamples} from './tree-samples.js';
import {projectFromExample as exampleProject} from './project-examples.js';
import {project,cloneNode} from './tree-model.js';
import {graphicIsAnimated} from './graphic-list-filters.js';
import {matchesPurpose,rankedMatches} from './graphic-discovery.js';
import {uiText,uiFormat} from './ui-language.js';
import {interfaceLanguage} from './language.js';

function make(tag,css,text){
 const element=document.createElement(tag);element.className=css;if(text)element.textContent=text;return element;
}
function button(css,text,action){
 const element=make('button',css,text);element.type='button';element.onclick=action;return element;
}
export function matchingExamples(samples,query,purpose,mode){
 if((!query.trim()&&!purpose)||!['all','animated'].includes(mode))return [];
 return rankedMatches(samples.filter(s=>matchesPurpose(s,purpose)&&(mode!=='animated'||graphicIsAnimated(s))),query);
}

// One shared animation at a time, rendered by the existing thumbnail renderer.
// Never mutate the source image, materialize remote resources or play offscreen.
export function installThumbnailMotion(thumbs){
 let active=null;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const visible=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.target===active?.host&&!entry.isIntersecting))stop();
 });
 function stop(){
  if(!active)return;
  clearTimeout(active.delay);cancelAnimationFrame(active.frame);active.canvas.remove();
  visible.unobserve(active.host);active=null;
 }
 function start(host,load){
  if(reduced.matches||document.hidden||active?.host===host)return;
  stop();const canvas=make('canvas','library-motion');canvas.width=canvas.height=112;canvas.setAttribute('aria-hidden','true');
  const session=active={host,canvas};visible.observe(host);
  session.delay=setTimeout(async()=>{
   try{
    const state=await load();if(active!==session)return;if(!state||!host.isConnected){stop();return;}
    const started=performance.now();let last=-Infinity;
    function draw(now){
     if(active!==session)return;
     if(!host.isConnected||!host.getClientRects().length||document.hidden||reduced.matches){stop();return;}
     if(now-last>=1000/15){
      last=now;
      const seconds=(now-started)/1000,time=seconds/(state.output.seconds||3)%1;
      try{thumbs.paint(canvas,state,{time,seconds});if(!canvas.isConnected)host.append(canvas);}
      catch{stop();return;}
     }
     session.frame=requestAnimationFrame(draw);
    }
    draw(started);
   }catch{if(active===session)stop();}
  },150);
 }
 function watch(element,host,load){
  element.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')start(host,load);});
  element.addEventListener('focus',()=>start(host,load));
  const leave=()=>{if(active?.host===host)stop();};
  element.addEventListener('pointerleave',leave);element.addEventListener('blur',leave);
 }
 document.addEventListener('visibilitychange',stop);window.addEventListener('blur',stop);reduced.addEventListener('change',stop);
 return {watch,stop};
}

export function installLibraryReview({thumbs,openExample,openDrafts,moreExamples,resolve,entries}){
 const stage=document.getElementById('canvas-stage'),gallery=document.getElementById('shape-library');
 const motion=installThumbnailMotion(thumbs),placeholder=make('section','canvas-starters');
 placeholder.hidden=true;stage.append(placeholder);
 placeholder.addEventListener('pointerdown',event=>event.stopPropagation());
 placeholder.addEventListener('keydown',event=>event.stopPropagation());
 const tracked=new WeakSet();
 async function motionState(entry){
  if(!entry||entry.remote&&!entry.folderVariant&&!entry.root)return;
  const loaded=await resolve(entry);
  if(!loaded?.root)return;
  const state=project();state.root.children=[cloneNode(loaded.root)];return state;
 }
 function managerPreview(preview,item){
  if(tracked.has(preview)||!item.capabilities?.animated||item.remote&&!item.folderVariant&&!item.root)return;
  tracked.add(preview);
  preview.tabIndex=0;preview.setAttribute('role','img');
  preview.setAttribute('aria-label',preview.querySelector('img')?.alt||item.name);
  motion.watch(preview,preview,()=>motionState(item));
 }
 function bindCards(){
  for(const card of gallery.querySelectorAll('.tree-pattern-card:has(.graphic-animated)')){
   const inspect=card.querySelector('.component-inspect'),frame=inspect.querySelector('.tree-thumbnail-preview');
   if(!frame||tracked.has(frame))continue;
   tracked.add(frame);
   motion.watch(inspect,frame,()=>motionState(entries().find(e=>e.id===card.dataset.entryId)));
  }
 }
 let samples,emptyKey='',lastQuery='',dismissed=false;
 const starters=['hitFlash','energyVortex','diamondLattice'];
 const queue=new Map();let pending=false;
 function schedule(){
  if(pending||!queue.size)return;pending=true;
  requestAnimationFrame(()=>{
   pending=false;
   const [canvas,sample]=queue.entries().next().value??[];if(!canvas)return;
   queue.delete(canvas);
   if(canvas.isConnected&&canvas.getClientRects().length){
    try{
     const state=exampleProject(sample);
     Object.assign(state.output,sample.previewOutput);
     thumbs.paint(canvas,state,{time:sample.previewTime??.3});
    }catch{canvas.hidden=true;}
   }else if(canvas.isConnected)observer.observe(canvas);
   schedule();
  });
 }
 const observer=new IntersectionObserver(changes=>{
  for(const {target,isIntersecting}of changes){
   if(!isIntersecting)continue;
   observer.unobserve(target);queue.set(target,target.sample);
  }
  schedule();
 });
 function clear(host){for(const canvas of host.querySelectorAll('canvas')){queue.delete(canvas);observer.unobserve(canvas);}host.replaceChildren();}
 function tile(sample,large){
  const label=uiText(sample.nameKey),trigger=button('example-tile',null,()=>{motion.stop();openExample(sample);});
  const frame=make('span','example-art'),canvas=make('canvas','example-frame');
  canvas.width=canvas.height=large?192:100;canvas.sample=sample;
  frame.append(canvas);observer.observe(canvas);
  trigger.title=uiText(sample.description);
  trigger.setAttribute('aria-label',uiFormat('libraryReview.editNamed',label));
  trigger.append(frame,make('span','example-caption',label));
  if(graphicIsAnimated(sample))motion.watch(trigger,frame,()=>exampleProject(sample));
  return trigger;
 }
 function empty(show){
  if(!show){dismissed=false;placeholder.hidden=true;return;}
  placeholder.hidden=dismissed;
  if(dismissed||emptyKey===interfaceLanguage())return;
  emptyKey=interfaceLanguage();samples??=treeSamples();clear(placeholder);
  const header=make('header','starter-heading');
  header.append(make('strong','',uiText('libraryReview.start')),button('starter-more',uiText('libraryReview.more'),moreExamples));
  const tiles=make('div','starter-cards');
  for(const id of starters){
   const sample=samples.find(item=>item.nameKey==='examples.'+id+'.name');
   if(sample)tiles.append(tile(sample,true));
  }
  const actions=make('div','starter-actions');
  actions.append(button('starter-recent',uiText('libraryReview.recent'),openDrafts),button('starter-dismiss',uiText('libraryReview.blank'),()=>{placeholder.hidden=true;dismissed=true;stage.focus();}));
  placeholder.append(header,tiles,actions);
 }
 function update(query,{mode,purpose,categories},count){
  bindCards();
  const key=JSON.stringify([query,mode,purpose,categories,count,interfaceLanguage()]);
  if(key===lastQuery)return;
  lastQuery=key;
  const host=document.getElementById('library-examples');if(!host)return;
  clear(host);host.hidden=true;
  if((!query.trim()&&!purpose)||categories.length)return;
  const matches=matchingExamples(samples??=treeSamples(),query,purpose,mode);if(!matches.length)return;
  host.hidden=false;
  const title=make('strong','example-match-title',uiFormat('libraryReview.examples',matches.length));
  const tiles=make('div','example-match-tiles');
  const expand=button('example-more',uiText('libraryReview.expand'),()=>{for(const sample of matches.slice(2))tiles.append(tile(sample,false));expand.remove();});
  for(const sample of matches.slice(0,2))tiles.append(tile(sample,false));
  host.append(title,tiles);
  if(matches.length>2)host.append(expand);
  host.append(make('small','',uiText('libraryReview.copy')));
 }
 return {empty,update,managerPreview};
}
