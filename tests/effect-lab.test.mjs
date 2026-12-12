import test from 'node:test';
import assert from 'node:assert/strict';
import {LAB_DEFAULTS,placements,trailMap,layerClock,needsPixels,shadePreview} from '../web/effect-lab.js';

test('the default blend comparison shares a single frame, offsets wrap time without jumping backwards',()=>{
  assert.equal(needsPixels(LAB_DEFAULTS),false);
  assert.deepEqual(placements(LAB_DEFAULTS,0),[{x:0,y:0,scale:1,angle:0,alpha:1}]);
  assert.deepEqual(layerClock(1,2,2,.2,0),{time:1,formulaSeconds:2});
  assert.deepEqual(layerClock(.125,.25,2,.25,2),{time:.875,formulaSeconds:1.75});
  assert.deepEqual(layerClock(.125,6.25,2,.25,2),{time:.875,formulaSeconds:5.75});
  const stacked=placements({...LAB_DEFAULTS,mode:'overlap',copies:6},1);
  assert.equal(stacked.length,6);
  assert.ok(new Set(stacked.map(p=>p.x)).size>1);
});

test('emitter trajectories are deterministic when seeking and honor the rotation, size and lifetime settings',()=>{
  const options={...LAB_DEFAULTS,mode:'particles',particles:16};
  const frozen=placements(options,.35);
  assert.equal(frozen.length,16);
  assert.deepEqual(placements(options,.35),frozen);
  assert.notDeepEqual(placements(options,.35+.2),frozen);
  for(const p of frozen)assert.ok(p.alpha>=0&&p.alpha<=1&&p.scale>0);
  const noSpin=placements({...options,rotation:0,variation:0},.35);
  assert.ok(noSpin.every(p=>Math.abs(p.angle)===0));
  assert.notEqual(noSpin[2].scale,frozen[2].scale);
  assert.notEqual(placements({...options,lifetime:3},.35)[0].y,frozen[0].y);
});

test('arc mapping follows curvature, taper and horizontal texture scrolling',()=>{
  const options={...LAB_DEFAULTS,mode:'trail',bend:0,taper:0,width:.2};
  const at=(map,x,y)=>map[2*(y*101+x)];
  const flat=trailMap(101,options);
  assert.equal(at(flat,50,50),.5);
  assert.equal(at(flat,50,5),-1);
  assert.ok(at(flat,18,42)>0);
  assert.equal(at(trailMap(101,{...options,taper:.9}),18,42),-1);
  const up=trailMap(101,{...options,bend:150}),down=trailMap(101,{...options,bend:-150});
  assert.equal(at(up,50,34),.5);assert.equal(at(down,50,66),.5);
  assert.equal(at(down,50,34),-1);
  const out=new Uint8ClampedArray(4);
  shadePreview([1,0,0,1,0,0,1,1],2,1,{...options,scroll:.5},{seconds:1,map:[.75,.5]},out);
  assert.deepEqual([...out],[255,0,0,255]);
  shadePreview([1,0,0,1,0,1,0,0],2,1,options,{seconds:0,map:[.5,.5]},out);
  assert.deepEqual([...out],[255,0,0,128]);
});

test('a dissolve mask drives swatch alpha and can follow the timeline or a manual threshold',()=>{
  const pixels=[0,0,0,1,1,1,1,1,1,1,1,.25];
  const options={...LAB_DEFAULTS,mode:'dissolve'};
  function alpha(progress,settings={}){
    const out=new Uint8ClampedArray(pixels.length);
    shadePreview(pixels,3,1,{...options,...settings},{progress,seconds:0},out);
    return [out[3],out[7],out[11]];
  }
  assert.deepEqual(alpha(0),[255,255,255]);
  assert.deepEqual(alpha(.5),[0,255,0]);
  assert.deepEqual(alpha(1),[0,0,0]);
  assert.deepEqual(alpha(1,{follow:false,cutoff:.4,mask:'alpha'}),[255,255,0]);
});

test('the highlight threshold is applied to float input before display tone mapping',()=>{
  const options={...LAB_DEFAULTS,hdr:true,exposure:0,bloom:1,threshold:1.2};
  const pixels=[1,1,1,1,2,.5,0,1],out=new Uint8ClampedArray(8),bright=new Uint8ClampedArray(8);
  shadePreview(pixels,2,1,options,{progress:0,seconds:0},out,bright);
  assert.equal(bright[0],0);assert.ok(bright[4]>0);
  assert.ok(out[4]>out[0]&&out[4]<255);
  assert.equal(out[3],255);assert.equal(out[7],255);
});
