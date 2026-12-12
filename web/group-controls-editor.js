import {uiText,uiFormat,uiError} from './ui-language.js';
import {controlFields,controlTargets,sanitizeGroupControls,resolveControls,controlValues} from './group-controls.js';
import {editorIcon} from './editor-icons.js';

function make(tag,cls,text){
 const e=document.createElement(tag);e.className=cls;
 if(text!==undefined)e.textContent=text;return e;
}
function button(key,fn,icon){
 const b=make('button','ui-action-quiet');b.type='button';b.onclick=fn;
 if(icon){b.append(editorIcon(icon));b.title=uiText(key);b.setAttribute('aria-label',b.title);}
 else b.textContent=uiText(key);
 return b;
}
function field(name,input){
 const label=make('label','',name);label.append(input);if(!input.hasAttribute('aria-label'))input.setAttribute('aria-label',name);return label;
}
function editor(group,index,api){
 const spec=group.groupControls?.[index],dialog=make('dialog','studio-link-editor');
 const head=make('header',''),title=make('strong','',uiText('studio.bind')),name=make('input',''),kind=make('select','');
 dialog.setAttribute('aria-label',title.textContent);
 head.append(title,button('common.close',()=>dialog.close(),'clear'));
 name.type='text';name.maxLength=64;name.value=spec?.name??'';
 for(const id of ['value','point','color'])kind.add(new Option(uiText('studio.kind.'+id),id));
 kind.value=spec?.kind??'value';
 const form=make('div','studio-link-content'),rows=make('div','studio-bindings'),hint=make('p','tree-note');
 form.append(field(uiText('editor.name'),name),field(uiText('studio.kind'),kind),hint,rows);
 const entries=controlTargets(group).map(({node,name})=>{
  const target=spec?.targets.find(t=>t.id===node.id),row=make('div','studio-link-row'),use=make('input','');
  use.type='checkbox';use.checked=!!target;
  const property=make('select',''),from=make('input',''),to=make('input',''),fields=controlFields(node);
  property.setAttribute('aria-label',uiFormat('studio.targetField',name));
  for(const f of fields)property.add(new Option(api.label(f.path,node),f.key));
  property.value=target?.key??'opacity';
  const range=make('div','studio-link-range');
  range.append(property,field(uiText('studio.from'),from),field(uiText('studio.to'),to));
  function reset(){
   const data=fields.find(f=>f.key===property.value);
   for(const input of [from,to])Object.assign(input,{type:'number',min:data.min,max:data.max,step:'any',required:true});
   from.value=target?.key===data.key?target.from:data.min;
   to.value=target?.key===data.key?target.to:data.max;
  }
  reset();property.onchange=reset;
  const sync=()=>range.hidden=!use.checked||kind.value!=='value';
  use.onchange=sync;sync();
  const label=make('label','studio-target');label.append(use,document.createTextNode(name));row.append(label,range);rows.append(row);
  return {node,use,property,from,to,sync};
 });
 kind.onchange=()=>{hint.textContent=uiText('studio.help.'+kind.value);for(const entry of entries)entry.sync();};
 kind.onchange();
 const error=make('p','tree-note');error.setAttribute('role','alert');
 function save(){
  const targets=entries.filter(e=>e.use.checked).map(e=>({id:e.node.id,key:e.property.value,from:e.from.valueAsNumber,to:e.to.valueAsNumber}));
  const [control]=sanitizeGroupControls(group,[{name:name.value,kind:kind.value,targets}]);
  if(!control||control.targets.length!==targets.length){error.textContent=uiText('studio.invalidLink');return;}
  if(api.edit(()=>{group.groupControls??=[];group.groupControls[index]=control;}))dialog.close();
 }
 const footer=make('footer','');footer.append(error);
 if(spec)footer.append(button('common.delete',()=>{api.edit(()=>group.groupControls.splice(index,1));dialog.close();}));
 const commit=button('studio.save',save);commit.className='primary';footer.append(commit);
 dialog.append(head,form,footer);document.body.append(dialog);
 dialog.onclose=()=>dialog.remove();dialog.showModal();name.focus();
}

export function groupControlsEditor(group,api){
 const host=make('div','studio-controls'),specs=group.groupControls??[],updates=[],pins=[];
 host.refreshControls=()=>updates.forEach(sync=>sync());
 host.placePins=region=>pins.forEach(place=>place(region));
 for(const [i,spec] of specs.entries()){
  const targets=resolveControls(group,spec);
  if(!targets.length)continue;
  const first=targets[0],read=path=>api.value(first.node,path),title=make('div','studio-control-title');
  title.append(make('strong','',spec.name),make('small','',uiFormat('studio.layers',targets.length)),button('studio.bind',()=>editor(group,i,api),'edit'));
  const control=make('div','studio-control');control.append(title);host.append(control);
  const blocked=controlValues(group,spec,spec.kind==='point'?[0,0]:0).map(({node,path})=>api.lockReason(node,path)).find(Boolean);
  if(blocked){
   const note=make('small','studio-readonly',uiText(blocked));
   control.append(note);
  }
  let live=false;
  function input(value){
   if(blocked||api.busy())return;
   try{
    if(!live){api.begin();live=true;}
    for(const change of controlValues(group,spec,value))api.assign(change.node,change.path,change.value);
    api.preview();
   }catch(e){live=false;api.cancel();api.error(uiError(e));}
  }
  function finish(){if(live){live=false;api.end();}}
  if(spec.kind==='point'){
   const pad=make('div','studio-point'),dot=make('span','');pad.append(dot);
   const coords=['x','y'].map(axis=>{
    const number=make('input','');Object.assign(number,{type:'number',min:-2,max:2,step:'any',value:read('transform.'+axis)});
    number.setAttribute('aria-label',spec.name+' '+axis.toUpperCase());return number;
   });
   const sync=()=>{dot.style.left=(100*coords[0].value)+'%';dot.style.bottom=(100*coords[1].value)+'%';};
   const change=()=>{if(coords.every(c=>c.value&&c.reportValidity())){sync();input(coords.map(c=>+c.value));}};
   const move=e=>{
    const box=pad.getBoundingClientRect();
    coords[0].value=Math.min(1,Math.max(0,(e.clientX-box.left)/box.width)).toFixed(3);
    coords[1].value=Math.min(1,Math.max(0,(box.bottom-e.clientY)/box.height)).toFixed(3);change();
   };
   pad.onpointerdown=e=>{if(!blocked&&e.button===0){pad.setPointerCapture(e.pointerId);move(e);}};
   pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))move(e);};
   pad.onpointerup=finish;pad.onpointercancel=()=>{if(live){live=false;api.cancel();}};
   for(const c of coords){c.disabled=blocked;c.onchange=()=>{change();finish();};}
   updates.push(()=>{
    if(live||coords.includes(document.activeElement))return;
    const point=api.evaluated(first.node.id).transform;
    coords[0].value=+point.x.toFixed(5);coords[1].value=+point.y.toFixed(5);sync();
   });
   // Direct children of a single unarranged group share its local coordinate system.
   if(!blocked&&!group.arrange[0]&&targets.every(t=>group.children.includes(t.node))&&api.onCanvas){
    const pin=make('button','studio-pin'),surface=document.getElementById('tree-preview-surface');
    pin.type='button';pin.title=spec.name;pin.setAttribute('aria-label',spec.name);pin.hidden=true;
    surface.append(pin);
    let region=null;
    function drag(e){
     const rect=surface.getBoundingClientRect(),[a,b,,d]=region.corners;
     const x=(e.clientX-rect.left)/rect.width-a[0],y=(rect.bottom-e.clientY)/rect.height-a[1];
     const u=b[0]-a[0],v=b[1]-a[1],w=d[0]-a[0],h=d[1]-a[1],det=u*h-v*w;
     if(Math.abs(det)<1e-8)return;
     const clamp=t=>Math.min(1,Math.max(0,t)).toFixed(3);
     coords[0].value=clamp((x*h-y*w)/det);coords[1].value=clamp((u*y-v*x)/det);change();
    }
    pin.onpointerdown=e=>{
     e.stopPropagation();if(e.button!==0||!region||api.busy())return;
     e.preventDefault();pin.setPointerCapture(e.pointerId);
    };
    pin.onpointermove=e=>{if(region&&pin.hasPointerCapture(e.pointerId))drag(e);};
    pin.onpointerup=finish;pin.onpointercancel=pad.onpointercancel;
    pin.onclick=e=>{e.stopPropagation();if(!e.detail)coords[0].focus();};
    pins.push(current=>{
     region=current;pin.hidden=!region;
     if(!region)return;
     const t=api.evaluated(first.node.id).transform;
     const [x,y]=region.point([t.x,t.y]);
     pin.style.left=x*100+'%';pin.style.top=(1-y)*100+'%';
    });
   }
   const pair=make('div','studio-pair');pair.append(field('X',coords[0]),field('Y',coords[1]));sync();control.append(pad,pair);
  }else{
   const slider=make('input',''),out=make('output','');
   if(spec.kind==='color'){slider.type='color';slider.value=read('color.high');}
   else Object.assign(slider,{type:'range',min:0,max:1,step:.001,value:(read(first.field.path)-first.from)/(first.to-first.from)});
   const sync=()=>out.textContent=spec.kind==='color'?slider.value:Math.round(slider.value*1000)/10+'%';
   slider.disabled=blocked;
   updates.push(()=>{
    if(live)return;
    slider.value=spec.kind==='color'?read('color.high'):(read(first.field.path)-first.from)/(first.to-first.from);
    sync();
   });
   slider.setAttribute('aria-label',spec.name);slider.oninput=()=>{sync();input(spec.kind==='color'?slider.value:+slider.value);};
   slider.onchange=slider.onblur=finish;sync();control.append(slider,out);
  }
 }
 const add=button('studio.addControl',()=>editor(group,specs.length,api));add.disabled=specs.length>=32||!controlTargets(group).length;
 host.append(add);return host;
}
