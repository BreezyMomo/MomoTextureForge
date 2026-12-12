import {outputDimensions} from './tree-view.js';
import {exportFrameCount,exportDuration} from './tree-model.js';
import {sequenceBudget,SEQUENCE_LIMITS} from './sequence-budget.js';
import {animationExportKind} from './atlas-preview.js';

export const atlasFormat=kind=>['atlas','atlas-exr','batch-atlas'].includes(kind);
export const batchSizes=kind=>kind==='batch-atlas'?[64,128,256]:[256,512,1024];
export function sizedFrame(width,height,edge){
 const scale=edge/Math.max(width,height);
 return {width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale))};
}
function bestPacking(width,height,frames,atlas){
 let best=null,score=Infinity;
 // Prefer a compact texture to eliminating the last empty cell with a very long strip.
 for(let n=1;n<=(atlas?Math.min(frames,32):1);n++){
  const plan=sequenceBudget(width,height,frames,atlas?n:0);
  if(!plan.valid)continue;
  const aspect=Math.abs(Math.log2(plan.width/plan.height));
  const cost=plan.empty/frames+aspect*.035+Math.max(0,aspect-1)*.08;
  if(cost<score||(cost===score&&plan.width>=plan.height)){score=cost;best=plan;}
 }
 return best;
}
export function exportReviewPlan(output,kind='atlas',ratio=output.width/output.height){
 const atlas=atlasFormat(kind),batch=kind==='batch-atlas'||kind==='batch',animated=animationExportKind(kind);
 const fps=kind==='gif'?Math.min(50,output.fps):output.fps;
 const frames=animated?exportFrameCount({...output,fps}):1;
 const d=outputDimensions(ratio,output.width);
 const depth=['exr','atlas-exr'].includes(kind)?16:['copy','gif','psd'].includes(kind)?8:output.depth;
 const tiers=(batch?batchSizes(kind).map(size=>sizedFrame(d.width,d.height,size)):[d]).map(({width,height})=>{
  const plan=sequenceBudget(width,height,frames,atlas?output.columns:0);
  return {...plan,bytes:plan.width*plan.height*4*(depth/8)};
 });
 const actual=tiers.at(-1);
 let recommended=null,shorter=null,combined=null;
 if(animated&&frames<=SEQUENCE_LIMITS.frames){
  if(atlas)recommended=bestPacking(actual.frameWidth,actual.frameHeight,frames,true);
  if(!batch&&!actual.valid&&!recommended){
   for(let w=Math.floor(d.width/2);w>=1;w=Math.floor(w/2)){
    const size=outputDimensions(ratio,w);
    recommended=bestPacking(size.width,size.height,frames,atlas);
    if(recommended)break;
   }
  }
 }
 if(animated&&!actual.valid){
  // Find the longest valid duration without changing resolution or rate.
  let low=1,high=Math.floor(exportDuration(output)*20+1e-8);
  while(low<=high){
   const step=Math.floor((low+high)/2),exportSeconds=step/20;
   const count=exportFrameCount({...output,fps,exportSeconds});
   const option=bestPacking(actual.frameWidth,actual.frameHeight,count,atlas);
   if(option){shorter={...option,exportSeconds};low=step+1;}else high=step-1;
  }
  if(!shorter&&!recommended&&!batch){
   // An extreme frame size and duration may require reducing both in one edit.
   const exportSeconds=Math.min(exportDuration(output),output.seconds,Math.floor((SEQUENCE_LIMITS.frames-1)*20/fps)/20);
   const count=exportFrameCount({...output,fps,exportSeconds});
   for(let w=d.width;w>=1;w=Math.floor(w/2)){
    const size=outputDimensions(ratio,w);
    const option=bestPacking(size.width,size.height,count,atlas);
    if(option){combined={...option,exportSeconds};break;}
   }
  }
 }
 return {...actual,atlas,batch,animated,depth,fps,tiers,recommended,shorter,combined};
}
export function atlasMetadata(output,kind,ratio){
 const {tiers,fps,frames,depth}=exportReviewPlan(output,kind,ratio);
 return {schema:'momo.texture-atlas/v1',format:kind,channel:output.mode,depth,order:'row-major',origin:'top-left',
  fps,frames,cycleSeconds:output.seconds,exportSeconds:exportDuration(output),includeEndFrame:output.loopExport===false,
  firstIndex:0,lastIndex:frames-1,
  atlases:tiers.map(({frameWidth,frameHeight,width,height,columns,rows,empty})=>({frameWidth,frameHeight,width,height,columns,rows,empty}))};
}
