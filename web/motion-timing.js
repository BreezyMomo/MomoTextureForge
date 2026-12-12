import {editKeys} from './animation-editing.js';
import {messageError} from './message-catalog.js';
import {find} from './tree-model.js';
import {timeKey} from './animation-values.js';

// Transform keys in the visible scope, never in a mixture of different local clocks.
export function retimeKeys(root,selection,mapFor,{offset=0,scale=1,stagger=0}={}){
 if(!selection.length||!(scale>0)||![offset,scale,stagger].every(Number.isFinite))throw messageError('studio.selectKeys');
 const layers=new Map();
 const sources=selection.map(s=>{
  const m=mapFor(s.id);
  if(!m)throw messageError('timeline.enterTheNodeSLocalTimeToEdit');
  if(!layers.has(s.id))layers.set(s.id,layers.size);
  return {s,m,t:m.inverse(s.time)};
 });
 const anchor=Math.min(...sources.map(item=>item.t));
 const changes=new Map();
 const edits=sources.map(({s,m,t})=>{
  const view=anchor+(t-anchor)*scale+offset+layers.get(s.id)*stagger;
  const local=m.forward(view);
  if(view<(m.lo??0)-1e-8||view>(m.hi??1)+1e-8||local< -1e-8||local>1+1e-8)throw messageError('ui.keyframesMustStayWithin');
  const edit={...s,from:s.time,to:Math.max(0,Math.min(1,local))};
  const track=find(root,s.id)?.node.tracks[s.path];
  if(!changes.has(track))changes.set(track,new Map());
  changes.get(track).set(timeKey(s.time),edit);
  return edit;
 });
 // Tangents belong to a segment. Moving a single endpoint should not scale
 // the tangent on an unselected segment or rewrite a stationary key.
 for(const [track,moved] of changes){
  if(!track?.segments||scale===1)continue;
  for(let i=1;i<track.keys.length;i++){
   const start=timeKey(track.keys[i-1][0]),left=moved.get(start),right=moved.get(timeKey(track.keys[i][0]));
   if(!left||!right||!track.segments[start]||right.to<=left.to)continue;
   left.segment=structuredClone(track.segments[start]);
   const factor=(right.from-left.from)/(right.to-left.to);
   for(const key of ['in','out'])if(Number.isFinite(left.segment[key]))left.segment[key]*=factor;
  }
 }
 return editKeys(root,edits);
}

export function timingScale(unit,seconds,fps){
 return unit==='frames'?seconds*fps:unit==='seconds'?seconds:1;
}
export function tickLabel(progress,unit,seconds,fps){
 const v=progress*timingScale(unit,seconds,fps);
 return unit==='frames'?String(Math.round(v)):v.toFixed(unit==='seconds'&&seconds<.2?3:2);
}
