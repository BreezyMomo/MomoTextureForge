import {exportDuration,exportFrameCount,exportFrameProgress,exportFrameSeconds} from './tree-model.js';
import {animationExportKind} from './atlas-preview.js';
import {SEQUENCE_LIMITS} from './sequence-budget.js';
import {messageError} from './message-catalog.js';
import {sizedFrame} from './export-review-plan.js';

// Shader readback is straight RGBA, top to bottom. In an ordinary transparent image,
// hidden RGB is unobservable. In a packed map all four values are independent data.
function distance(a,i,b,j,packed){
 const aa=packed?1:a[i+3],ba=packed?1:b[j+3];
 return Math.max(Math.abs(a[i+3]-b[j+3]),Math.abs(a[i]*aa-b[j]*ba),Math.abs(a[i+1]*aa-b[j+1]*ba),Math.abs(a[i+2]*aa-b[j+2]*ba));
}
export function frameDelta(a,b,packed=false,heat=null){
 let sum=0;
 for(let i=0;i<a.length;i+=4){
  const d=distance(a,i,b,i,packed);
  sum+=d*d;
  if(heat)heat[i/4]=d;
 }
 return Math.sqrt(sum/(a.length/4));
}
export function edgeDelta(pixels,width,height,axis,packed=false){
 const x=axis==='x',length=x?height:width,step=x?4:width*4,end=((x?width:height)-1)*step;
 let sum=0,nearby=0;
 for(let k=0;k<length;k++){
  const i=k*(x?width*4:4),j=i+end;
  sum+=distance(pixels,i,pixels,j,packed)**2;
  if(end>step)nearby+=(distance(pixels,i,pixels,i+step,packed)**2+distance(pixels,j,pixels,j-step,packed)**2)/2;
 }
 const score=Math.sqrt(sum/length),baseline=Math.sqrt(nearby/length);
 return {score,baseline,excess:score-baseline,flagged:score>.02&&score>baseline*2.5};
}
function median(samples){
 const a=samples.slice().sort((a,b)=>a-b),i=Math.floor(a.length/2);
 return a.length?(a[i]+a[Math.max(0,a.length-1-i)])/2:0;
}
export function jumpEvents(deltas){
 const events=[];
 for(let i=0;i<deltas.length;i++){
  const baseline=median([...deltas.slice(Math.max(0,i-4),i),...deltas.slice(i+1,i+5)]);
  const score=deltas[i];
  if(deltas.length>=3&&score>.025&&score>baseline*3)events.push({kind:'jump',a:i,b:i+1,score,baseline});
 }
 return events.sort((a,b)=>b.score-a.score);
}
export function inspectionTiming(output,kind){
 const timing={...output,fps:kind==='gif'?Math.min(output.fps,50):output.fps};
 return {...timing,frames:exportFrameCount(timing)};
}
export function inspectionSample(timing,index){
 // The exact endpoint is an extra diagnostic sample even when the export omits it.
 if(index==='end'){
  const end={...timing,loopExport:false};
  return {time:exportFrameProgress(end,exportFrameCount(end)-1),formulaSeconds:exportDuration(end)};
 }
 return {time:exportFrameProgress(timing,index),formulaSeconds:exportFrameSeconds(timing,index)};
}
export async function inspectExport({project,kind,current,render,step}){
 const animated=animationExportKind(kind),o=inspectionTiming(project.output,kind),frames=animated?o.frames:1;
 if(frames>SEQUENCE_LIMITS.frames)throw messageError('editor.moreThanFramesReduceFPSOrDuration');
 const {width,height}=sizedFrame(o.width,o.height,Math.min(128,Math.max(o.width,o.height)));
 const packed=o.mode==='rgba',sample=index=>animated?inspectionSample(o,index):current;
 const read=(index,p=project)=>render(p,width,height,sample(index));
 let first,previous,x,y;
 const deltas=[],clip=[],radius=Math.min(12,Math.max(2,Math.ceil(o.fps*.18)));
 for(let i=0;i<frames;i++){
  await step(i,frames);
  const pixels=read(i);
  if(i===0)first=pixels;
  else deltas.push(frameDelta(previous,pixels,packed));
  const dx=edgeDelta(pixels,width,height,'x',packed),dy=edgeDelta(pixels,width,height,'y',packed);
  if(!x||dx.excess>x.excess)x={...dx,a:i,kind:'x',pixels};
  if(!y||dy.excess>y.excess)y={...dy,a:i,kind:'y',pixels};
  if(i<radius||i>=frames-radius)clip.push({index:i,pixels});
  previous=pixels;
 }
 const result={width,height,frames,first,last:previous,x,y,clip,animated,packed,sample,read,fps:o.fps};
 if(animated){
  await step(frames,frames);
  result.endpoint=o.loopExport===false?previous:read('end');
  const heat=new Float32Array(width*height);
  const score=frameDelta(previous,first,packed,heat);
  const baseline=median(deltas.length>8?[...deltas.slice(0,4),...deltas.slice(-4)]:deltas);
  result.seam={a:frames-1,b:0,kind:'seam',score,baseline,flagged:score>.025&&score>baseline*3,heat};
  result.endpointDelta=frameDelta(result.endpoint,first,packed);
  result.jumps=jumpEvents(deltas);
 }
 return result;
}

// Measure how much a discontinuity decreases when each node is muted in a private
// copy. This retains ancestor transforms, timing, filters and sibling compositing.
export async function locateLayers(project,result,event,step){
 const copy=structuredClone(project),nodes=[],scores=[];
 function collect(node,depth){
  if(depth)nodes.push({node,depth});
  for(const child of node.children)collect(child,depth+1);
  if(node.mask)collect(node.mask,depth+1);
 }
 collect(copy.root,0);
 const {width,height,packed,read}=result;
 for(const [i,{node,depth}]of nodes.entries()){
  await step(i,nodes.length);
  const enabled=node.enabled,visibility=node.tracks.enabled;
  node.enabled=false;delete node.tracks.enabled;
  try{
   const a=read(event.a,copy);
   const delta=event.b===undefined?edgeDelta(a,width,height,event.kind,packed).score:frameDelta(a,read(event.b,copy),packed);
   const reduction=event.score-delta;
   if(reduction>1e-5)scores.push({name:node.name,id:node.id,depth,reduction});
  }finally{
   node.enabled=enabled;
   if(visibility)node.tracks.enabled=visibility;
  }
 }
 return scores.sort((a,b)=>b.reduction-a.reduction||b.depth-a.depth);
}
