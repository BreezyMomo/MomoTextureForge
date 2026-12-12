import {BY_ID} from './catalog.js';
import {parameterRole} from './parameter-metadata.js';

// A binding is editing metadata. All changes go to ordinary child properties or
// their existing tracks, so previews, baked files and copied resources agree.
const ranges={
 'transform.x':[-2,2],'transform.y':[-2,2],'transform.width':[0,1],'transform.height':[0,1],
 'transform.rotation':[-3600,3600],opacity:[0,1],'post.0':[-.6,.6],'post.1':[.1,3],
 'timing.end':[0,1],'timing.cycles':[.01,64],'shapeClock.speed':[-10,10],'shapeClock.offset':[-600,600],'uv.4':[-2,2],instancePhase:[-1,1],
};
export function controlFields(n){
 const fields=Object.entries(ranges).filter(([key])=>!key.startsWith('shapeClock.')||n.kind==='shape'&&BY_ID.get(n.type)?.usesTime)
  .map(([key,[min,max]])=>({key,path:key,min,max}));
 if(n.kind==='shape')for(const p of BY_ID.get(n.type)?.parameters??[]){
  if(p.type==='select'||p.type==='color'||!p.variable||!(p.max>p.min))continue;
  fields.push({key:'variable:'+p.variable,path:'params.'+p.slot,min:parameterRole(p)==='feather'?0:p.min,max:p.max,step:p.step});
 }
 return fields;
}
export function controlTargets(group){
 const result=[];
 function add(n,prefix){
  const name=prefix+n.name;
  result.push({node:n,name});
  for(const child of n.children)add(child,name+' / ');
  if(n.mask)add(n.mask,name+' / ');
 }
 for(const n of group.children)add(n,'');
 if(group.mask)add(group.mask,'');
 return result;
}
export function sanitizeGroupControls(group,items){
 if(group.kind!=='group'||!Array.isArray(items))return [];
 const nodes=new Map(controlTargets(group).map(({node})=>[node.id,node])),result=[];
 for(const spec of items.slice(0,32)){
  if(!['value','point','color'].includes(spec?.kind)||!Array.isArray(spec.targets)||typeof spec.name!=='string'||!spec.name.trim())continue;
  const targets=[],used=new Set();
  for(const t of spec.targets.slice(0,256)){
   const n=nodes.get(t?.id);
   if(!n||used.has(n.id))continue;
   if(spec.kind==='value'){
    const field=controlFields(n).find(f=>f.key===t.key);
    if(!field)continue;
    const valid=v=>Number.isFinite(v)&&v>=field.min&&v<=field.max;
    if(!valid(t.from)||!valid(t.to)||t.from===t.to)continue;
    targets.push({id:n.id,key:t.key,from:t.from,to:t.to});
   }else targets.push({id:n.id});
   used.add(n.id);
  }
  if(targets.length)result.push({kind:spec.kind,name:spec.name.trim().slice(0,64),targets});
 }
 return result;
}
export function remapGroupControls(group,ids){
 if(!group.groupControls)return;
 for(const spec of group.groupControls)for(const t of spec.targets)t.id=ids.get(t.id);
 const controls=sanitizeGroupControls(group,group.groupControls);
 if(controls.length)group.groupControls=controls;else delete group.groupControls;
}
export function resolveControls(group,spec){
 const nodes=new Map(controlTargets(group).map(({node})=>[node.id,node]));
 return spec.targets.flatMap(t=>{
  const n=nodes.get(t.id);if(!n)return [];
  const field=spec.kind==='value'?controlFields(n).find(f=>f.key===t.key):null;
  return spec.kind==='value'&&!field?[]:[{...t,node:n,field}];
 });
}
export function controlValues(group,spec,value){
 return resolveControls(group,spec).flatMap(({node,field,from,to})=>{
  const set=(path,v)=>({node,path,value:v});
  if(spec.kind==='point')return [set('transform.x',value[0]),set('transform.y',value[1])];
  if(spec.kind==='color')return [set('color.mode','own'),set('color.fill','solid'),set('color.high',value)];
  const mapped=from+(to-from)*Math.max(0,Math.min(1,value));
  if(field.path==='timing.end')return [set(field.path,Math.max(node.timing.start,mapped))];
  return [set(field.path,field.step===1?Math.round(mapped):mapped)];
 });
}
