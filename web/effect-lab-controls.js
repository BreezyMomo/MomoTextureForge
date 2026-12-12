import {onLanguageChange} from './language.js';
import {uiText,uiFormat,uiError} from './ui-language.js';
import {messageError} from './message-catalog.js';

const modes=[
  ['single','effectLab.single'],['overlap','effectLab.overlap'],
  ['particles','effectLab.particles'],['trail','effectLab.trail'],['dissolve','effectLab.dissolve']
];
export const BACKGROUNDS=[
  ['dark','effect.darkBackground'],['light','effect.lightBackground'],['compare','effect.darkLightComparison'],
  ['custom','effect.customBackground'],['scene','effectLab.scene']
];
const blends=[['compare','effect.alphaAdditiveComparison'],['alpha','effect.alphaBlending'],['add','effect.additiveBlending']];
const targetOptions=[[0,'effectLab.fit'],[32],[64],[128]];
const tips={
  single:'effect.playbackAndTheTimelineUpdateEveryViewTogetherPreviewSettingsDo',
  overlap:'effectLab.overlapHint',particles:'effectLab.particlesHint',
  trail:'effectLab.trailHint',dissolve:'effectLab.dissolveHint'
};
const percent=n=>Math.round(n*100)+'%';
const seconds=n=>uiFormat('effectLab.seconds',n.toFixed(2));
const number=n=>n.toFixed(2);
const angle=n=>n+'°';
const decimal=n=>String(n);

export function createLabControls(host,values,{change,reset,loadScene,clearScene}){
  const labels=[],fields=[];
  let sceneLoaded=false,sceneError=null,floatInput=true;
  function add(parent,tag,cls='',key=''){
    const e=document.createElement(tag);
    if(cls)e.className=cls;
    if(key)labels.push(()=>e.textContent=uiText(key));
    parent.append(e);return e;
  }
  const bar=add(host,'div','effect-preview-settings effect-lab-bar');
  function button(parent,key,action,cls=''){
    const n=add(parent,'button',cls,key);
    n.type='button';n.onclick=action;return n;
  }
  function field(parent,name,key,type,aria=key){
    const row=add(parent,'label');
    add(row,'span','',key);
    const input=add(row,type==='select'?'select':'input');
    input.dataset.lab=name;
    if(type!=='select')input.type=type;
    labels.push(()=>input.setAttribute('aria-label',uiText(aria)));
    fields.push(()=>{
      if(type==='checkbox')input.checked=values[name];
      else input.value=String(values[name]);
    });
    const update=()=>{
      values[name]=type==='checkbox'?input.checked:typeof values[name]==='number'?Number(input.value):input.value;
      sync();change(name);
    };
    if(type==='color'||type==='range')input.oninput=update;
    else input.onchange=update;
    return {row,input};
  }
  function select(parent,name,key,options,aria){
    const {row,input}=field(parent,name,key,'select',aria);
    for(const [v,title] of options){
      const o=new Option('',v);input.add(o);
      labels.push(()=>o.textContent=title?uiText(title):uiFormat('effectLab.pixels',v));
    }
    return row;
  }
  function slider(parent,name,key,min,max,step,format=number){
    const {row,input}=field(parent,name,key,'range');
    Object.assign(input,{min,max,step});const out=add(row,'output');
    fields.push(()=>out.textContent=format(values[name]));
    return row;
  }
  select(bar,'mode','effectLab.test',modes);
  select(bar,'background','editor.background',BACKGROUNDS,'effect.effectBackground');
  const custom=field(bar,'color','effect.backgroundColor','color','effect.effectPreviewBackgroundColor').row;
  const scene=add(bar,'div','effect-lab-scene'),file=add(scene,'input');
  file.type='file';file.accept='image/png,image/jpeg,image/webp';file.hidden=true;
  const choose=button(scene,'effectLab.choose',()=>file.click());
  const clear=button(scene,'effectLab.clear',()=>{resetScene();values.background='dark';sync();change('background');});
  const error=add(bar,'span','effect-lab-error');error.setAttribute('role','alert');
  let loadId=0;
  function resetScene(){
    ++loadId;file.value='';sceneLoaded=false;sceneError=null;clearScene();
  }
  file.onchange=async()=>{
    const image=file.files[0];file.value='';
    if(!image)return;
    const id=++loadId;
    try{
      if(!['image/png','image/jpeg','image/webp'].includes(image.type)||image.size>32*1024*1024)
        throw messageError('effectLab.badImage');
      const bitmap=await createImageBitmap(image);
      if(loadId!==id){bitmap.close();return;}
      if(bitmap.width*bitmap.height>16777216){bitmap.close();throw messageError('effectLab.badImage');}
      loadScene(bitmap);sceneLoaded=true;sceneError=null;
    }catch(e){
      if(loadId!==id)return;
      sceneError=e?.messageKey?e:messageError('effectLab.badImage');
    }
    sync();change('scene');
  };
  select(bar,'blend','editor.blendMode',blends,'effect.effectBlending');
  select(bar,'target','effectLab.target',targetOptions);
  const size=slider(bar,'size','effect.displaySize',.2,1,.01,percent);
  slider(bar,'brightness','effect.previewBrightness',0,3,.05,v=>number(v)+'×');

  // The settings panel is modeless so playback and scrubbing stay available.
  const open=button(bar,'effectLab.settings',()=>toggle(panel.hidden),'effect-lab-open');
  open.setAttribute('aria-expanded','false');
  button(bar,'effect.resetEffectPreview',()=>reset());
  const panel=add(document.body,'div','effect-lab-settings');panel.hidden=true;
  panel.setAttribute('role','region');labels.push(()=>panel.setAttribute('aria-label',uiText('effectLab.settings')));
  const heading=add(panel,'div','effect-lab-title'),title=add(heading,'strong');
  const close=button(heading,'common.close',()=>toggle(false));
  const content=add(panel,'div','effect-lab-fields');
  const hint=add(content,'p','effect-preview-note');
  const groups={};
  for(const [mode] of modes)groups[mode]=add(content,'div','effect-lab-group');
  slider(groups.overlap,'copies','effectLab.copies',2,6,1,decimal);
  slider(groups.overlap,'spread','effectLab.spread',0,.9,.01,percent);
  slider(groups.overlap,'delay','effectLab.delay',0,.5,.01,seconds);
  slider(groups.particles,'particles','effectLab.count',2,64,1,decimal);
  slider(groups.particles,'lifetime','effectLab.lifetime',.1,5,.05,seconds);
  slider(groups.particles,'particleSize','effectLab.particleSize',.05,.7,.01,percent);
  slider(groups.particles,'variation','effectLab.variation',0,1,.01,percent);
  slider(groups.particles,'rotation','effectLab.rotation',0,360,1,angle);
  slider(groups.particles,'gravity','effectLab.gravity',-.5,1,.01);
  slider(groups.trail,'bend','effectLab.bend',-180,180,1,angle);
  slider(groups.trail,'width','effectLab.width',.04,.32,.01,percent);
  slider(groups.trail,'taper','effectLab.taper',0,.95,.01,percent);
  slider(groups.trail,'scroll','effectLab.scroll',-2,2,.01);
  select(groups.dissolve,'mask','effectLab.mask',[['luma','effectLab.luma'],['alpha','effectLab.alpha']]);
  field(groups.dissolve,'follow','effectLab.follow','checkbox');
  const cutoff=slider(groups.dissolve,'cutoff','effectLab.cutoff',0,1,.005,percent);
  slider(groups.dissolve,'edge','effectLab.edge',0,.3,.005,v=>v.toFixed(3));
  const hdrTitle=field(content,'hdr','effectLab.hdr','checkbox');
  hdrTitle.row.className='effect-lab-hdr';
  const hdr=add(content,'div','effect-lab-group'),hdrHint=add(hdr,'p','effect-preview-note');
  slider(hdr,'exposure','effectLab.exposure',-3,4,.1,v=>v.toFixed(1)+' EV');
  slider(hdr,'threshold','effectLab.threshold',0,3,.05);
  slider(hdr,'bloom','effectLab.bloom',0,1,.01,percent);
  slider(hdr,'blur','effectLab.blur',1,16,1,decimal);
  const privacy=add(content,'p','effect-preview-note','effectLab.private');
  function position(){
    if(panel.hidden)return;
    const rect=host.getBoundingClientRect();
    if(!rect.width){toggle(false);return;}
    const leftSpace=rect.left-20,rightSpace=window.innerWidth-rect.right-20;
    panel.style.width=Math.min(window.innerWidth-16,328,Math.max(202,leftSpace,rightSpace))+'px';
    const x=rightSpace>=328||rightSpace>leftSpace?rect.right+12:rect.left-panel.offsetWidth-12;
    panel.style.left=Math.max(8,Math.min(x,window.innerWidth-panel.offsetWidth-8))+'px';
    panel.style.top=Math.max(8,Math.min(rect.top,window.innerHeight-panel.offsetHeight-8))+'px';
  }
  function toggle(show){
    const restore=panel.contains(document.activeElement);
    panel.hidden=!show;open.setAttribute('aria-expanded',String(show));
    if(show){position();close.focus();}
    else if(restore)open.focus();
  }
  function escape(e){
    if(e.key==='Escape'&&!panel.hidden){e.stopPropagation();e.preventDefault();toggle(false);}
  }
  function outside(e){
    if(!panel.hidden&&!host.contains(e.target)&&!panel.contains(e.target)&&!e.target.closest('.tree-timeline,.animation-tracks'))toggle(false);
  }
  document.addEventListener('keydown',escape,true);
  document.addEventListener('pointerdown',outside,true);
  window.addEventListener('resize',position);
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(position):null;
  observer?.observe(host);observer?.observe(panel);
  function sync(){
    fields.forEach(f=>f());
    custom.hidden=values.background!=='custom';
    scene.hidden=privacy.hidden=values.background!=='scene';
    error.textContent=sceneError&&!scene.hidden?uiError(sceneError):'';
    choose.textContent=uiText(sceneLoaded?'effectLab.replace':'effectLab.choose');
    clear.hidden=!sceneLoaded;size.hidden=!!values.target;
    for(const [key,group] of Object.entries(groups))group.hidden=key!==values.mode;
    title.textContent=uiText(modes.find(([key])=>key===values.mode)[1]);
    hint.textContent=uiText(tips[values.mode]);
    cutoff.hidden=values.follow;
    hdr.hidden=!values.hdr;
    hdrHint.textContent=uiText(floatInput?'effectLab.hdrHint':'effectLab.ldrHint');
  }
  function localize(){labels.forEach(f=>f());sync();}
  localize();
  const unlisten=onLanguageChange(()=>{localize();change('language');});
  return {
    sync,resetScene,
    precision(floating){if(floatInput!==floating){floatInput=floating;sync();}},
    destroy(){
      unlisten();resetScene();observer?.disconnect();
      document.removeEventListener('keydown',escape,true);
      document.removeEventListener('pointerdown',outside,true);
      window.removeEventListener('resize',position);
      panel.remove();bar.remove();
    }
  };
}
