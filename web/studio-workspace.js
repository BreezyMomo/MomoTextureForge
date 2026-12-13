import {uiText,uiFormat,uiError} from './ui-language.js';
import {editorIcon} from './editor-icons.js';
import {exportFrameProgress,exportFrameSeconds} from './tree-model.js';
import {TreeRenderer} from './tree-renderer.js';
import {exportReviewPlan} from './export-review-plan.js';
import {SEQUENCE_LIMITS} from './sequence-budget.js';
import {outputDimensions} from './tree-view.js';

const $=id=>document.getElementById(id);
function make(tag,cls=''){
 const e=document.createElement(tag);e.className=cls;return e;
}
function button(cls,action){
 const b=make('button',cls);b.type='button';b.onclick=action;return b;
}
function label(e,key){
 e.title=uiText('studio.'+key);e.setAttribute('aria-label',e.title);
}

// On-demand thumbnail grid. Use the same frame times and row order as export,
// never change the live renderer, and discard partial results on edit or close.
function atlasPanel(api){
 const panel=make('details','studio-atlas'),summary=make('summary'),heading=make('strong'),dims=make('span');
 summary.append(heading,dims);panel.append(summary);
 const info=make('div','studio-stats'),meter=make('meter'),budget=make('span','studio-budget');
 meter.min=0;meter.max=100;
 const settings=make('details','studio-atlas-settings'),caption=make('summary');
 const fields=make('div','studio-pair');
 function number(key,max){
  const field=make('label'),name=make('span'),input=make('input');
  Object.assign(input,{type:'number',min:1,max,step:1,required:true});
  field.append(name,input);fields.append(field);
  input.onchange=()=>{
   if(!input.reportValidity()){input.value=api.project().output[key];return;}
   api.edit(()=>{
    const p=api.project();
    if(key==='width')Object.assign(p.output,outputDimensions(p.canvas.ratio,input.valueAsNumber));
    else p.output.columns=input.valueAsNumber;
   });
  };
  return {input,name};
 }
 const width=number('width',4096),columns=number('columns',32);
 const grid=make('canvas','studio-atlas-grid'),hint=make('small'),actions=make('div','studio-grid-actions');
 grid.hidden=true;hint.setAttribute('role','status');
 const gridBox=make('div','studio-grid-box'),cursor=make('span','studio-cell');gridBox.append(grid,cursor);
 grid.onclick=e=>{
  if(working||grid.hidden)return;
  const rect=grid.getBoundingClientRect(),col=Math.floor((e.clientX-rect.left)*plan.columns/rect.width);
  const row=Math.floor((e.clientY-rect.top)*plan.rows/rect.height),i=row*plan.columns+col;
  if(i>=0&&i<plan.frames)api.seekFrame(i);
 };
 let progress=0,seconds=0;
 function playhead(t,s=t*api.project().output.seconds){
  progress=t;seconds=s;
  if(!plan||grid.hidden)return;
  const o=api.project().output;
  const sample=s>o.seconds&&s<=o.exportSeconds?s:t*o.seconds;
  const i=Math.min(plan.frames-1,Math.round(sample*o.fps));
  cursor.style.width=100/plan.columns+'%';cursor.style.height=100/plan.rows+'%';
  cursor.style.transform='translate('+i%plan.columns*100+'%,'+Math.floor(i/plan.columns)*100+'%)';
 }
 let plan,serial=0,stamp='',working=false;
 const apply=button('ui-action-quiet',()=>api.edit(()=>{
  const p=api.project(),r=plan.recommended;
  Object.assign(p.output,outputDimensions(p.canvas.ratio,r.frameWidth),{columns:r.columns});
 }));
 const generate=button('ui-action-quiet',drawGrid),open=button('ui-action-quiet',api.openAtlas);
 actions.append(generate,open);
 caption.append(budget);
 settings.append(caption,meter,fields);
 panel.append(gridBox,info,hint,actions,settings,apply);
 $('selected-heading').before(panel);
 function stop(){serial++;working=false;}
 function updateButtons(){
  generate.disabled=working||plan.frames>256;
  generate.textContent=uiText(working?'studio.working':'studio.previewGrid');
  if(plan.frames>256)hint.textContent=uiText('studio.previewSkip');
 }
 function sync(){
  const p=api.project(),o=p.output,stampNow=[p.root.id,api.revision(),o.width,o.height,o.columns,o.seconds,o.exportSeconds,o.loopExport,o.fps,o.mode,p.canvas.ratio].join('/');
  if(stampNow!==stamp){
   stop();hint.textContent=grid.hidden?'':uiText('studio.stale');grid.hidden=true;stamp=stampNow;
   plan=exportReviewPlan(o,'atlas',p.canvas.ratio);
  }
  const {valid,frames,empty,rows,recommended}=plan;
  grid.title=uiText('studio.seekFrame');grid.setAttribute('aria-label',grid.title);heading.textContent=uiText('studio.preflight');dims.textContent=plan.width+' × '+plan.height;
  info.textContent=uiFormat('studio.frameInfo',plan.columns,rows,frames,empty);
  panel.classList.toggle('over-budget',!valid);
  const percentage=plan.width*plan.height*100/SEQUENCE_LIMITS.atlasPixels;
  meter.value=Math.min(100,percentage);
  budget.textContent=uiFormat('studio.budget',+percentage.toFixed(1))+' · '+(valid?(plan.bytes/1048576).toFixed(1)+' MiB':uiText('studio.over'));
  meter.setAttribute('aria-label',budget.textContent);
  width.name.textContent=uiText('studio.size');width.input.value=o.width;
  columns.name.textContent=uiText('studio.layoutColumns');columns.input.value=o.columns;
  caption.title=width.name.textContent+' · '+columns.name.textContent;
  if(!valid)settings.open=true;
  apply.hidden=!recommended||recommended.frameWidth===plan.frameWidth&&recommended.columns===plan.columns;
  if(!apply.hidden)apply.textContent=uiText('studio.preflightApply')+' · '+recommended.frameWidth+' px / '+recommended.columns+' × '+recommended.rows;
  open.textContent=uiText('studio.preflightDetails');updateButtons();
 }
 async function drawGrid(){
  if(working||plan.frames>256)return;
  const id=++serial,p=api.snapshot(),o=p.output,{frames,columns,rows,frameWidth,frameHeight}=plan;
  const factor=Math.min(1,72/Math.max(frameWidth,frameHeight),1024/Math.max(plan.width,plan.height));
  const w=Math.max(1,Math.round(frameWidth*factor)),h=Math.max(1,Math.round(frameHeight*factor));
  grid.width=columns*w;grid.height=rows*h;grid.hidden=false;
  gridBox.style.setProperty('--atlas-ratio',grid.width/grid.height);playhead(progress,seconds);
  const ctx=grid.getContext('2d');let renderer;
  working=true;hint.textContent='';updateButtons();
  try{
   renderer=new TreeRenderer(document.createElement('canvas'));
   for(let i=0;i<frames;i++){
    if(id!==serial)return;
    renderer.draw(p,w,h,{time:exportFrameProgress(o,i),formulaSeconds:exportFrameSeconds(o,i),quality:1});
    const x=i%columns*w,y=Math.floor(i/columns)*h;
    ctx.drawImage(renderer.canvas,x,y,w,h);
    ctx.strokeStyle='rgba(150,155,170,.24)';ctx.strokeRect(x+.5,y+.5,w-1,h-1);
    if(i%3===2)await new Promise(requestAnimationFrame);
   }
  }catch(error){if(id===serial){grid.hidden=true;hint.textContent=uiError(error);}}
  finally{renderer?.destroy({releaseContext:true});if(id===serial){working=false;updateButtons();}}
 }
 let lastStudio=false,selection=null;
 function layout(){
  const timeline=document.querySelector('.tree-workspace.with-timeline');
  const studio=!!timeline?.querySelector('.dock-stack:has([data-panel-tab="nodes"]) [data-panel-tab="library"]');
  const next=api.selection();
  if(studio!==lastStudio){panel.open=studio;lastStudio=studio;}
  else if(next!==selection&&next!==api.project().root.id&&grid.hidden)panel.open=false;
  selection=next;
  if(!timeline&&working){stop();grid.hidden=true;updateButtons();}
 }
 panel.ontoggle=()=>{if(!panel.open&&working){stop();grid.hidden=true;updateButtons();}};
 return {layout,sync,playhead};
}

export function installStudio(api){
 const atlas=atlasPanel(api),stage=$('canvas-stage'),preview=$('dock-content-canvas'),workspace=document.querySelector('.tree-workspace');
 const toolbar=make('div','studio-compare');
 let saved=null,showA=false,revision=-1;
 const reference=()=>showA&&api.canCompare()&&revision===api.revision()?saved:null;
 const capture=button('',()=>{saved=api.snapshot();compare(false);});
 const a=button('',()=>compare(true)),b=button('',()=>compare(false));
 a.textContent='A';b.textContent='B';toolbar.append(capture,a,b);
 document.querySelector('.preview-actions').prepend(toolbar);
 function compare(next){
  revision=api.revision();showA=next;syncCompare();api.render();
 }
 let lastAvailability;
 function syncCompare(){
  const p=api.project();
  if(saved&&(saved.root.id!==p.root.id||saved.canvas.ratio!==p.canvas.ratio))saved=null;
  if(!saved||!reference())showA=false;
  const unavailable=!api.canCompare();lastAvailability=!unavailable;
  if(unavailable)capture.title=uiText('studio.onlyCanvas');else capture.title=uiText('studio.capture');
  a.disabled=unavailable||!saved;capture.disabled=unavailable;b.disabled=!showA;
  a.setAttribute('aria-pressed',String(showA));b.setAttribute('aria-pressed',String(!!saved&&!showA));
  preview.classList.toggle('studio-reference',showA);
 }
 const focus=button('studio-focus-button ui-action-quiet',toggleFocus);focus.append(editorIcon('expand'));
 document.querySelector('.canvas-zoom-controls').append(focus);
 const timeline=$('open-docked-timeline'),transport=document.querySelector('.tree-timeline');
 transport.append(timeline);
 // Keep navigation and transport reachable when the editor is docked or floating.
 const strip=make('div','studio-transport'),tools=$('preview-2d-toolbar');
 tools.before(strip);strip.append(tools,transport);
 $('canvas-display-menu').querySelector('.canvas-dropdown-panel').append($('preview-hint'));
 for(const px of [32,64,128])$('zoom').append(new Option(px+' px','px'+px));
 function focusLabel(){
  const on=workspace.classList.contains('studio-focus');
  label(focus,on?'exitFocus':'focus');focus.setAttribute('aria-pressed',String(on));
 }
 function toggleFocus(){
  workspace.classList.toggle('studio-focus');focusLabel();stage.focus({preventScroll:true});api.render();
 }
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat||!preview.isConnected)return;
  const escape=e.key==='Escape'&&workspace.classList.contains('studio-focus');
  const tab=e.key==='Tab'&&(e.target===stage||e.target===document.body||e.target===focus);
  if((tab||escape)&&!document.querySelector('dialog[open],[aria-modal="true"]:not([hidden])')){
   e.preventDefault();e.stopPropagation();toggleFocus();
  }
 });
 function sync(){
  capture.textContent=uiText('studio.saveA');label(capture,'capture');label(a,'compareA');label(b,'compareB');
  focusLabel();syncCompare();atlas.sync();atlas.layout();
  timeline.title=uiText('editor.animationEditorTimeline');timeline.setAttribute('aria-label',timeline.title);
  timeline.textContent=uiText('layout.timeline');
 }
 sync();
 return {reference,sync,layout:atlas.layout,playhead(t,s){if(api.canCompare()!==lastAvailability)syncCompare();atlas.playhead(t,s);},changed(){syncCompare();atlas.sync();}};
}
