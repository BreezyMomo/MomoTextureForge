import {uiText} from './ui-language.js';
import {createLabControls,BACKGROUNDS} from './effect-lab-controls.js';
import {LAB_DEFAULTS,layerClock,needsPixels,placements} from './effect-lab.js';
import {createPreviewLayer} from './effect-lab-frame.js';

const DEFAULTS={background:'dark',blend:'compare',size:.8,brightness:1,color:'#53647a',...LAB_DEFAULTS};
const element=(tag,className,text)=>{
  const e=document.createElement(tag);e.className=className;
  if(text)e.textContent=text;
  return e;
};

export function createEffectPreview(host,{controls,requestRender}={}){
  const values={...DEFAULTS},layers=[];
  const grid=element('div','effect-preview-grid');
  grid.setAttribute('role','group');host.append(grid);
  let tiles=[],scene=null,disposed=false,seconds=0,source=null;
  function clearScene(){scene?.close();scene=null;}
  const ui=createLabControls(controls,values,{
    reset:()=>configure({reset:true}),clearScene,
    loadScene:bitmap=>{clearScene();scene=bitmap;},
    change(name){
      if(['background','blend','language'].includes(name))build();
      // Transform and blend changes can be previewed even without a redraw
      // from TreeRenderer. Only a changed sampling plan needs new pixels.
      if(['mode','target','delay','copies','hdr','bend','width','taper','scroll','follow','mask',
        'cutoff','edge','exposure','bloom','threshold','blur'].includes(name)){
        if(source)update(source);
        else requestRender?.();
      }else draw();
    }
  });
  function configure({reset=false,...changes}){
    if(reset){Object.assign(values,DEFAULTS);ui.resetScene();}
    Object.assign(values,changes);ui.sync();build();
    if(source)update(source);else{draw();requestRender?.();}
  }
  function build(){
    grid.setAttribute('aria-label',uiText('effect.effectBlendingComparison'));
    grid.replaceChildren();tiles=[];
    const backgrounds=values.background==='compare'?['dark','light']:[values.background];
    const blends=values.blend==='compare'?['alpha','add']:[values.blend];
    grid.dataset.columns=String(blends.length);grid.dataset.rows=String(backgrounds.length);
    for(const bg of backgrounds)for(const mode of blends){
      const backgroundTitle=BACKGROUNDS.find(([key])=>key===bg)[1];
      const title=uiText(backgroundTitle)+' · '+uiText(mode==='alpha'?'effect.alphaBlending':'effect.additiveBlending');
      const card=element('section','effect-preview-card'),head=element('div','effect-preview-heading');
      const canvas=element('canvas','effect-preview-canvas');
      card.dataset.background=bg;card.dataset.blend=mode;
      canvas.setAttribute('aria-label',title+' '+uiText('editor.preview'));
      head.append(element('strong','',title),element('span','',uiText(mode==='alpha'?'effect.preservesAlphaOcclusion':'effect.addsBrightRegions')));
      card.append(head,canvas);grid.append(card);
      tiles.push({canvas,context:canvas.getContext('2d'),bg,mode});
    }
  }
  function backdrop(ctx,w,h,bg){
    const light=bg==='light',gradient=ctx.createLinearGradient(0,0,0,h);
    if(bg==='custom'){gradient.addColorStop(0,values.color);gradient.addColorStop(1,values.color);}
    else{gradient.addColorStop(0,light?'#eef1f6':'#0e1420');gradient.addColorStop(1,light?'#bdcbdc':'#26364c');}
    ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
    if(bg==='scene'&&scene){
      const scale=Math.max(w/scene.width,h/scene.height),dw=scene.width*scale,dh=scene.height*scale;
      ctx.drawImage(scene,(w-dw)/2,(h-dh)/2,dw,dh);return;
    }
    ctx.strokeStyle=light?'#52657b26':'#b0cee21c';ctx.lineWidth=1;ctx.beginPath();
    const horizon=h*.82;ctx.moveTo(0,horizon);ctx.lineTo(w,horizon);
    for(let i=-3;i<=3;i++){ctx.moveTo(w*.5+i*w*.1,horizon);ctx.lineTo(w*.5+i*w*.28,h);}
    ctx.moveTo(0,h*.9);ctx.lineTo(w,h*.9);ctx.stroke();
  }
  function draw(captureSize){
    if(disposed)return;
    const dpr=values.target?(window.devicePixelRatio||1):Math.min(2,window.devicePixelRatio||1);
    const instances=placements(values,seconds);
    for(const {canvas,context,bg,mode} of tiles){
      const rect=canvas.getBoundingClientRect();
      const w=captureSize??Math.max(1,Math.round(rect.width*dpr));
      const h=captureSize??Math.max(1,Math.round(rect.height*dpr));
      if(canvas.width!==w)canvas.width=w;
      if(canvas.height!==h)canvas.height=h;
      context.save();
      // Local screenshots must never become part of a bridge response.
      backdrop(context,w,h,captureSize&&bg==='scene'?'dark':bg);
      if(layers.length){
        for(let i=instances.length-1;i>=0;i--){
          const layer=values.mode==='overlap'&&layers[i]?layers[i]:layers[0];
          layer.paint(context,mode,w,h,instances[i],values);
        }
      }
      context.restore();
    }
  }
  function sampleSize(ratio,quick=false){
    const side=values.target||(quick?256:512);
    return {width:Math.max(1,Math.round(side*Math.min(1,ratio))),height:Math.max(1,Math.round(side/Math.max(1,ratio)))};
  }
  function resizeLayers(count){
    while(layers.length<count)layers.push(createPreviewLayer());
    while(layers.length>count)layers.pop().destroy();
  }
  function render(renderer,project,{time,formulaSeconds,quick,solo,localTime}){
    source=null;seconds=formulaSeconds;
    const start=performance.now(),read=needsPixels(values);
    const count=values.mode==='overlap'&&values.delay>0?values.copies:1;
    const {width,height}=sampleSize(project.canvas.ratio,quick||count>1);
    const transparent={...project,output:{...project.output,alpha:true}};
    resizeLayers(count);ui.precision(renderer.float);
    for(let i=0;i<count;i++){
      const phase=layerClock(time,seconds,project.output.seconds,values.delay,i);
      const pixels=renderer.draw(transparent,width,height,{...phase,solo,quality:quick?1:2,read});
      // A read pass renders into a floating-point framebuffer when supported.
      // The default path stays on the GPU with one canvas copy and no readback.
      layers[i].update(renderer.canvas,width,height,pixels,values,{progress:localTime??phase.time,seconds:phase.formulaSeconds});
    }
    draw();
    return {width,height,ms:performance.now()-start};
  }
  // Also support a supplied frame for callers without a live project.
  function update(canvas){
    if(disposed)return;
    source=canvas;seconds=0;resizeLayers(1);ui.precision(false);
    layers[0].update(canvas,canvas.width,canvas.height,null,values,{progress:0,seconds});draw();
  }
  build();
  return {
    state:()=>({...values}),configure,sampleSize,render,update,
    capture(size=512){
      if(!layers.length||disposed)throw Error('Effect preview has no rendered frame');
      try{
        draw(size);
        return tiles.map(({canvas,bg,mode})=>({background:bg==='scene'?'dark':bg,blend:mode,width:canvas.width,height:canvas.height,data:canvas.toDataURL('image/png').split(',')[1]}));
      }finally{draw();}
    },
    destroy(){
      disposed=true;ui.destroy();grid.remove();resizeLayers(0);tiles=[];source=null;
    }
  };
}
