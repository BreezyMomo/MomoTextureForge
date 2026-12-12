import {uiText,uiFormat,uiError} from './ui-language.js';
import {exportReviewPlan,atlasMetadata} from './export-review-plan.js';
import {inspectExport,locateLayers} from './export-inspection.js';

const label=(key,...values)=>values.length?uiFormat('exportReview.'+key,...values):uiText('exportReview.'+key);
function element(tag,cls='',text){
 const node=document.createElement(tag);
 if(cls)node.className=cls;
 if(text!=null)node.textContent=text;
 return node;
}
const note=text=>element('p','tree-note',text);
function button(text,action){
 const b=element('button','',text);
 b.type='button';b.onclick=action;return b;
}
function heading(parent,key){
 const details=element('details','review-details');
 details.append(element('summary','',label(key)));parent.append(details);return details;
}
export function createBudgetReview(project,kind,{busy,apply,metadata}){
 const o=project.output,ratio=project.canvas.ratio,plan=exportReviewPlan(o,kind,ratio);
 const {valid,atlas,animated,recommended:r,shorter:s,combined,frames,depth,batch}=plan;
 const panel=element('section','export-review');
 panel.dataset.valid=String(valid);
 if(animated){
  panel.append(element('strong','',label(atlas?'overview':'budget')));
  if(atlas)panel.append(element('div','review-values',label('capacity',plan.columns,plan.rows,frames,plan.empty)));
  else panel.append(element('div','review-values',label('sampled',frames,(plan.frameWidth*plan.frameHeight*frames/1e6).toFixed(2))));
 }
 if(atlas||!animated){
  for(const tier of plan.tiers)panel.append(element('div','review-values',label('gpu',tier.width,tier.height,depth,(tier.bytes/1048576).toFixed(2))));
 }
 if(!valid){
  const problem=element('div','review-alert',uiText(plan.issues[0]));
  problem.setAttribute('role','status');panel.append(problem);
 }
 const actions=element('div','review-actions');
 const offer=(title,patch)=>actions.append(button(title,()=>apply(patch)));
 if(r&&!batch&&r.frameWidth!==plan.frameWidth){
  const patch={width:r.frameWidth,height:r.frameHeight};
  if(atlas)patch.columns=r.columns;
  offer(atlas?label('applySizeGrid',r.frameWidth,r.frameHeight,r.columns,r.rows):label('applySize',r.frameWidth,r.frameHeight),patch);
 }else if(r&&atlas&&r.columns!==plan.columns){
  offer(label('applyLayout',r.columns,r.rows,r.empty),{columns:r.columns});
 }
 if(!valid){
  const oneCycle=o.exportSeconds>o.seconds&&exportReviewPlan({...o,exportSeconds:o.seconds},kind,ratio).valid;
  if(oneCycle)offer(label('applyCycle',o.seconds),{exportSeconds:o.seconds});
  if(s&&s.exportSeconds<o.exportSeconds&&(!oneCycle||s.exportSeconds!==o.seconds))offer(atlas?label('applyDurationGrid',s.exportSeconds,s.frames,s.columns):label('applyDuration',s.exportSeconds,s.frames),{exportSeconds:s.exportSeconds,...(atlas?{columns:s.columns}:{})});
  if(combined){
   const {frameWidth:width,frameHeight:height,columns,exportSeconds}=combined;
   const size=atlas?label('applySizeGrid',width,height,columns,combined.rows):label('applySize',width,height);
   offer(size+' · '+label('applyDuration',exportSeconds,combined.frames),{width,height,exportSeconds,...(atlas?{columns}:{})});
  }
 }
 if(actions.childNodes.length)panel.append(actions);
 if(atlas||!animated){
  const tips=heading(panel,'unity');
  tips.append(note(label('gpuHint')));
  tips.append(note(label(o.mode==='normal'?'unityNormal':o.mode==='color'?'unityColor':'unityData')));
  if(atlas){
   tips.append(note(label('unityGrid',plan.columns,plan.rows,frames,plan.fps)),note(label('unityEdges')));
   if(valid)tips.append(button(label('json'),()=>metadata(atlasMetadata(o,kind,ratio))));
  }
 }
 if(busy)for(const b of panel.querySelectorAll('button'))b.disabled=true;
 let warning;
 if(!valid){
  warning=button(label('raise'),()=>panel.scrollIntoView({block:'center'}));
  warning.className='review-alert';warning.disabled=busy;
 }
 return {panel,warning,plan};
}
function draw(canvas,width,height,pixels,mode){
 const ctx=canvas.getContext('2d');
 canvas.width=width;canvas.height=height;
 const image=ctx.createImageData(width,height),d=image.data;
 let max=.01;
 if(mode==='heat')for(const value of pixels)max=Math.max(max,value);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const sx=mode==='x'?(x+Math.ceil(width/2))%width:x;
  const sy=mode==='y'?(y+Math.ceil(height/2))%height:y;
  const i=(y*width+x)*4,j=(sy*width+sx)*4;
  if(mode==='heat'){
   const v=Math.sqrt(pixels[i/4]/max);
   d[i]=255*Math.min(1,v*1.65);d[i+1]=255*Math.max(0,v*1.9-.9);d[i+2]=68*v;
  }else if(typeof mode==='number')d[i]=d[i+1]=d[i+2]=pixels[j+mode]*255;
  else for(let k=0;k<3;k++)d[i+k]=pixels[j+k]*255;
  d[i+3]=mode==='image'||mode==='x'||mode==='y'?pixels[j+3]*255:255;
 }
 ctx.putImageData(image,0,0);
}
function tile(host,text,width,height,pixels,mode){
 const parent=element('figure','review-tile'),canvas=element('canvas');
 canvas.setAttribute('aria-label',text);
 parent.append(canvas,element('figcaption','',text));host.append(parent);
 draw(canvas,width,height,pixels,mode);return canvas;
}
export function channelViewer({getPixels,report,busy}){
 const panel=element('div','review-channels'),grid=element('div','review-grid');
 const inspect=button(label('channels'),()=>{
  try{
   const {width,height,pixels}=getPixels();grid.replaceChildren();
   for(const [i,letter]of ['R','G','B','A','RGB'].entries())tile(grid,letter,width,height,pixels,i===4?'rgb':i);
   help.hidden=false;
  }catch(error){report(uiError(error));}
 });
 const help=note(label('channelsHint'));help.hidden=true;
 inspect.disabled=busy;panel.append(inspect,grid,help);return panel;
}
const score=value=>(value*100).toFixed(2)+'%';
export function createInspection({project,kind,current,render,locate,animated,busy}){
 const panel=element('section','export-review review-inspection');
 const header=element('strong','',label(animated?'inspect':'spatial'));
 const status=element('div','review-values'),output=element('div','review-result'),cont=element('div','review-actions');
 status.setAttribute('role','status');
 let disposed=false,controller,timer,active=false;
 const stopReplay=()=>{clearInterval(timer);timer=undefined;};
 const run=button(label('run'),()=>execute(scan));
 const cancel=button(label('cancel'),()=>controller?.abort());
 cancel.hidden=true;run.disabled=busy;
 cont.append(run,cancel,status);
 panel.append(header,note(label(animated?'inspectHint':'spatialHint')),cont,output);
 async function execute(task){
  if(active||disposed||busy)return;
  controller=new AbortController();active=true;
  const {signal}=controller;
  const controls=[...panel.querySelectorAll('button,select')].filter(el=>el!==cancel&&!el.disabled);
  controls.forEach(b=>b.disabled=true);
  cancel.hidden=false;
  let last=-Infinity;
  const step=async(i,total)=>{
   if(performance.now()-last>=30||i===total){
    status.textContent=label('progress',Math.min(i+1,total),total);
    await new Promise(resolve=>setTimeout(resolve,0));last=performance.now();
   }
   signal.throwIfAborted();
  };
  try{
   await task(step);
   status.textContent='';
  }catch(error){status.textContent=signal.aborted?'':uiError(error);}
  finally{
   cancel.hidden=true;controls.forEach(b=>b.disabled=false);active=false;
  }
 }
 async function scan(step){
  stopReplay();output.replaceChildren();
  const copy=structuredClone(project),result=await inspectExport({project:copy,kind,current:current(),render,step});
  if(disposed||controller.signal.aborted)return;
  const {width,height,packed,x,y}=result,mode=packed?'rgb':'image';
  const events=[];
  if(animated){
   const {first,last,seam,jumps,clip,frames}=result;
   const images=element('div','review-grid review-three');
   tile(images,label('first'),width,height,first,mode);
   tile(images,label('last'),width,height,last,mode);
   tile(images,label('heat'),width,height,seam.heat,'heat');
   output.append(images,element('div',seam.flagged?'review-alert':'review-values',(seam.flagged?label('flag')+' · ':'')+label('score',score(seam.score),score(seam.baseline),score(result.endpointDelta))),note(label('metric')));
   const playback=element('div','review-playback'),canvas=element('canvas'),counter=element('output');
   canvas.hidden=true;canvas.setAttribute('aria-label',label('loop'));
   const replay=button(label('loop'),()=>{
    if(timer){stopReplay();replay.textContent=label('loop');return;}
    let index=Math.floor(clip.length/2);
    canvas.hidden=false;replay.textContent=label('pause');
    const tick=()=>{const frame=clip[index++%clip.length];draw(canvas,width,height,frame.pixels,mode);counter.textContent=label('counter',frame.index+1,frames);};
    tick();timer=setInterval(tick,4000/result.fps);
   });
   playback.append(replay,counter,canvas);
   output.append(playback,element('div',jumps.length?'review-alert':'review-values',label('jumpCount',jumps.length)));
   events.push(...jumps,seam);
  }
  const edges=element('div','review-grid review-two');
  for(const event of [x,y]){
   const title=label(event===x?'edgeX':'edgeY');
   const text=animated?label('edgeScore',title,event.a+1,score(event.score),score(event.baseline)):label('edgeStatic',title,score(event.score),score(event.baseline));
   tile(edges,(event.flagged?label('flag')+' · ':'')+text,width,height,event.pixels,event.kind);
   events.push(event);
  }
  output.append(edges,note(label('edgeHint')));
  const controls=element('div','review-actions'),list=element('div','review-actions'),picker=element('select');
  picker.setAttribute('aria-label',label('locate'));
  for(const [i,event]of events.entries()){
   const text=event.kind==='jump'?label('jump',event.a+1,event.b+1,score(event.score)):label(({seam:'seam',x:'edgeX',y:'edgeY'})[event.kind]);
   picker.add(new Option(text,String(i)));
  }
  const selected=()=>events[Number(picker.value)];
  const jump=id=>locate(id,result.sample(selected().kind==='jump'?selected().b:selected().a));
  const find=button(label('locate'),()=>execute(async step=>{
   list.replaceChildren();
   const matches=await locateLayers(copy,result,selected(),step);
   if(!matches.length)list.append(note(label('noLayer')));
   for(const node of matches.slice(0,8))list.append(button(node.name+' · −'+score(node.reduction),()=>jump(node.id)));
  }));
  picker.onchange=()=>list.replaceChildren();
  controls.append(picker,find);
  if(animated)controls.append(button(label('jumpTo'),()=>jump(null)));
  output.append(controls,note(label('locateHint')),list);
  output.scrollIntoView({block:'start'});
 }
 return {panel,dispose(){disposed=true;controller?.abort();stopReplay();}};
}
