import test from 'node:test';
import assert from 'node:assert/strict';
import {project,sanitizeTree} from '../web/tree-model.js';
import {treeSamples,exampleOutput} from '../web/tree-samples.js';
import {exampleProject,projectFromExample} from '../web/project-examples.js';
import {sequenceBudget} from '../web/sequence-budget.js';
import {exportReviewPlan,atlasMetadata} from '../web/export-review-plan.js';
import {frameDelta,edgeDelta,jumpEvents,inspectExport,locateLayers,inspectionSample} from '../web/export-inspection.js';

test('examples preserve independent times, resolve frame counts and fit implicit dynamic resolutions',()=>{
 for(const sample of treeSamples()){
  const p=projectFromExample(sample),output=sanitizeTree(p).output;
  assert.equal(output.frames,p.output.frames,sample.name);
  if(sample.output?.seconds&&sample.output.width==null)assert.ok(exportReviewPlan(output).valid,sample.name);
  if(sample.output?.width)assert.equal(output.width,sample.output.width);
  if(sample.category==='vfx')assert.ok(exportReviewPlan(output).valid,sample.name);
 }
 const {output:o}=exampleProject('examples.hitFlash.name');
 assert.deepEqual([o.exportSeconds,o.frames,o.width],[.6,19,512]);
 assert.equal(exampleOutput({seconds:1,exportSeconds:4},project().output).frames,120);
});
test('packing preflight reports real costs and suggests only feasible fixes',()=>{
 const o=project().output,plan=exportReviewPlan(o);
 assert.equal(plan.valid,false);
 assert.equal(plan.width*plan.height,25165824);
 assert.ok(plan.shorter.valid);
 assert.equal(plan.recommended.frameWidth,256);
 const {output:frost}=exampleProject('examples.frostNova.name'),f=exportReviewPlan(frost);
 assert.deepEqual([f.frames,f.empty,f.recommended.columns,f.recommended.rows],[49,7,7,7]);
 assert.equal(f.bytes,4096*3584*4);
 assert.equal(exportReviewPlan(frost,'atlas-exr').bytes,f.bytes*2);
 const meta=atlasMetadata(frost,'batch-atlas',1);
 assert.deepEqual(meta.atlases.map(a=>a.frameWidth),[64,128,256]);
 assert.equal(meta.lastIndex,48);
 assert.equal(meta.includeEndFrame,true);
 assert.equal(exportReviewPlan({...o,fps:120},'gif').frames,150);
 assert.equal(sequenceBudget(4096,4096,1,1).valid,true);
 assert.equal(sequenceBudget(1,1,10001).valid,false);
 for(const kind of ['frames','gif','atlas','atlas-exr','batch-atlas']){
  for(const ratio of [.2,1,4]){
   const config={...o,width:2048,height:512,columns:3,exportSeconds:12};
   const {shorter:s,recommended:r,atlas}=exportReviewPlan(config,kind,ratio);
   if(s)assert.ok(exportReviewPlan({...config,exportSeconds:s.exportSeconds,columns:s.columns},kind,ratio).valid);
   if(r)assert.ok(exportReviewPlan({...config,width:r.frameWidth,columns:atlas?r.columns:config.columns},kind,ratio).valid);
  }
 }
});
test('pixel comparison accounts for alpha, tile axes, neighboring motion and the true endpoint',()=>{
 const a=new Float32Array(4),b=new Float32Array([1,0,0,0]);
 assert.equal(frameDelta(a,b),0);
 assert.equal(frameDelta(a,b,true),1);
 const pixels=Float32Array.from({length:8*4*4},(_,i)=>i%4===3?1:(i%32)>=16?1:0);
 assert.ok(edgeDelta(pixels,8,4,'x').flagged);
 assert.equal(edgeDelta(pixels,8,4,'y').score,0);
 assert.equal(jumpEvents([.1,.1,.1,.1]).length,0);
 assert.equal(jumpEvents([.01,.01,.8,.01])[0].b,3);
 const o={seconds:2,exportSeconds:6,loopExport:true,fps:30};
 assert.deepEqual(inspectionSample(o,'end'),{time:1,formulaSeconds:6});
 assert.equal(inspectionSample(o,60).time,0);
 assert.equal(inspectionSample({...o,exportSeconds:1.2},'end').time,.6);
});
test('inspection samples every retained frame and localizes a jump without authoring changes',async()=>{
 const p=project();Object.assign(p.output,{seconds:1,exportSeconds:1,fps:8,width:4,height:4});
 const original=structuredClone(p),step=async()=>{};
 const render=(copy,w,h,{time})=>Float32Array.from({length:w*h*4},(_,i)=>i%4===3?1:copy.root.children[0].enabled&&time>=.5?1:0);
 const result=await inspectExport({project:p,kind:'atlas',render,step});
 assert.ok(result.seam.flagged);
 assert.equal(result.jumps[0].b,4);
 assert.equal(result.seam.heat[0],1);
 const scores=await locateLayers(p,result,result.jumps[0],step);
 assert.equal(scores[0].id,p.root.children[0].id);
 assert.deepEqual(p,original);
 await assert.rejects(inspectExport({project:p,kind:'atlas',render,step:()=>{throw Error('cancel');}}),/cancel/);
});
