import test from 'node:test';
import assert from 'node:assert/strict';
import {node,cloneNode,sanitizeTree,fieldSpec,project} from '../web/tree-model.js';
import {controlFields,sanitizeGroupControls,controlValues} from '../web/group-controls.js';
import {exampleProject} from '../web/project-examples.js';
import {affineClock,templateTracks} from '../web/animation-editing.js';
import {retimeKeys,timingScale,tickLabel} from '../web/motion-timing.js';
import {sanitizeMarkers} from '../web/motion-markers.js';

test('controls remap XY to cloned children, drop invalid targets and survive a round trip',()=>{
 const p=exampleProject('examples.holographicImpact.name'),original=p.root.children[0];
 const g=cloneNode(original),spec=g.groupControls[0];
 assert.equal(spec.kind,'point');
 assert.deepEqual(new Set(spec.targets.map(t=>t.id)),new Set(g.children.slice(-2).map(n=>n.id)));
 const changes=controlValues(g,spec,[.3,.8]);
 assert.deepEqual(changes.map(c=>[c.path,c.value]),[...Array(2)].flatMap(()=>[['transform.x',.3],['transform.y',.8]]));
 assert.ok(changes.every(c=>g.children.includes(c.node)));
 p.root.children.push(g);g.children.pop();
 const loaded=sanitizeTree(JSON.parse(JSON.stringify(p)));
 assert.equal(loaded.root.children[1].groupControls[0].targets.length,1);
 assert.equal(loaded.root.children[0].groupControls[0].targets.length,2);
 assert.equal(original.children.at(-1).transform.x,.64);
});

test('public values use field bounds and stable variables, with reverse mapping and timing clamps',()=>{
 const g=node('group'),a=node('shape','ShieldHex'),b=node(),c=node();
 g.children=[a,b,c];c.timing.start=.2;
 for(const {path,min,max} of controlFields(a))if(!path.startsWith('timing.'))assert.deepEqual([min,max],fieldSpec(a,path),path);
 const field=controlFields(a).find(f=>f.key==='variable:gridDensity');
 assert.ok(field);
 const [spec]=sanitizeGroupControls(g,[{name:'Power',kind:'value',targets:[
  {id:a.id,key:field.key,from:field.min,to:field.max},
  {id:b.id,key:'opacity',from:1,to:0},{id:c.id,key:'timing.end',from:0,to:1},
  {id:g.id,key:'opacity',from:0,to:1},{id:b.id,key:'__proto__',from:0,to:1}
 ]}]);
 assert.equal(spec.targets.length,3);
 assert.deepEqual(controlValues(g,spec,0).map(c=>c.value),[field.min,1,.2]);
 assert.deepEqual(controlValues(g,spec,1).map(c=>c.value),[field.max,0,1]);
 const tint={name:'Tint',kind:'color',targets:[{id:b.id},{id:c.id}]};
 assert.deepEqual(controlValues(g,tint,'#abc123').map(e=>e.value),['own','solid','#abc123','own','solid','#abc123']);
});

test('beat markers stay in their scope and units leave normalized source times intact',()=>{
 const p=exampleProject('examples.frostCrystals.name');
 const markers=sanitizeMarkers([...p.root.markers,{at:.5,beat:'impact'},{at:2,beat:'bad'},null]);
 assert.deepEqual(markers.map(m=>tickLabel(m.at,'frames',1.6,30)),['0','4','12','32']);
 p.root.children[0].markers=[markers[1]];
 const restored=sanitizeTree(p);
 assert.deepEqual(restored.root.markers,markers);
 assert.equal(restored.root.children[0].markers.length,1);
 assert.equal(timingScale('progress',1.6,30),1);
 assert.equal(tickLabel(.25,'seconds',1.6,30),'0.40');
 assert.equal(timingScale('frames',1.6,30),48);
});

test('retime across layer clocks scales tangents on selected segments only and staggers by layer',()=>{
 const root=project().root,a=root.children[0],b=node();
 root.children.push(b);b.timing.start=.2;
 a.tracks.opacity={mode:'absolute',ease:'smooth',keys:[[.2,0],[.4,1],[1,0]],segments:{'0.2':{ease:'cubic',in:1,out:2},'0.4':{ease:'cubic',out:4}}};
 b.tracks.opacity={mode:'absolute',ease:'smooth',keys:[[.25,1]]};
 const pick=(n,time)=>({id:n.id,path:'opacity',time}),map=id=>affineClock([id===a.id?a:b]);
 const result=retimeKeys(root,[pick(a,.2),pick(a,.4),pick(b,.25)],map,{offset:.1,scale:2,stagger:.08});
 assert.deepEqual(result.map(e=>e.time),[.3,.7,.725]);
 assert.ok(Math.abs(a.tracks.opacity.segments['0.3'].out-1)<1e-6);
 assert.equal(a.tracks.opacity.segments['0.7'].out,4);
 const before=structuredClone(root);
 assert.throws(()=>retimeKeys(root,result,map,{offset:.3}));
 assert.deepEqual(root,before);
});

test('reject keys outside an ancestor playback interval even when local time is in range',()=>{
 const root=project().root,child=root.children[0];
 Object.assign(child.timing,{start:.2,end:.8,from:.25,to:.75});
 child.tracks.opacity={mode:'absolute',ease:'linear',keys:[[.25,0],[.75,1]]};
 assert.throws(()=>retimeKeys(root,[{id:child.id,path:'opacity',time:.25}],()=>affineClock([child]),{offset:-.1}));
 assert.deepEqual(child.tracks.opacity.keys,[[.25,0],[.75,1]]);
});

test('four VFX templates have bounded tracks with explicit transparent endpoints',()=>{
 for(const preset of ['charge','impact','afterglow','shock']){
  const p=project(),n=p.root.children[0];
  n.tracks=templateTracks(n,preset);
  const result=sanitizeTree(p).root.children[0].tracks;
  assert.equal(Object.keys(result).length,preset==='shock'?3:1);
  assert.deepEqual(result.opacity.keys[0],[0,0]);
  assert.deepEqual(result.opacity.keys.at(-1),[1,0]);
 }
});
