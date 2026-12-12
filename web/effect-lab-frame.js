import {needsPixels,shadePreview,trailMap} from './effect-lab.js';

function surface(){
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  let pixels=null;
  return {
    canvas,ctx,
    size(w,h){
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;pixels=null;}
    },
    buffer(){return pixels??=ctx.createImageData(canvas.width,canvas.height);},
    destroy(){canvas.width=canvas.height=1;pixels=null;}
  };
}

// One shared layer per distinct playback time. Multiple backgrounds, blends
// and particles reuse its same frame and prefiltered bloom.
export function createPreviewLayer(){
  const frame=surface();
  let highlight,glow,mapKey,map,haloScale=1;
  function update(source,w,h,pixels,options,clock){
    const side=Math.max(w,h),trail=options.mode==='trail';
    frame.size(trail?side:w,trail?side:h);
    if(!needsPixels(options)){
      frame.ctx.clearRect(0,0,w,h);
      frame.ctx.drawImage(source,0,0);
      return;
    }
    if(!pixels){
      const scratch=surface();
      scratch.size(w,h);scratch.ctx.drawImage(source,0,0);
      pixels=Float32Array.from(scratch.ctx.getImageData(0,0,w,h).data,v=>v/255);
      scratch.destroy();
    }
    if(trail){
      const key=[side,options.bend,options.width,options.taper].join('/');
      if(key!==mapKey){mapKey=key;map=trailMap(side,options);}
    }
    const display=frame.buffer();
    let bright;
    if(options.hdr&&options.bloom>0){
      highlight??=surface();highlight.size(display.width,display.height);
      bright=highlight.buffer();
    }
    shadePreview(pixels,w,h,options,{...clock,map:trail?map:null},display.data,bright?.data);
    frame.ctx.putImageData(display,0,0);
    if(bright){
      highlight.ctx.putImageData(bright,0,0);
      // Filter only the bright pass. Padding keeps the falloff outside the quad.
      glow??=surface();
      const length=128,pad=Math.ceil(3*options.blur),s=length/side;
      const gw=Math.max(1,Math.round(display.width*s)),gh=Math.max(1,Math.round(display.height*s));
      glow.size(gw+2*pad,gh+2*pad);haloScale=s;
      glow.ctx.clearRect(0,0,glow.canvas.width,glow.canvas.height);
      glow.ctx.filter='blur('+options.blur+'px)';
      glow.ctx.drawImage(highlight.canvas,pad,pad,gw,gh);
    }
  }
  function paint(ctx,blend,w,h,instance,settings){
    const {canvas}=frame;
    const scale=settings.target?settings.target/Math.max(canvas.width,canvas.height):
      Math.min(w/canvas.width,h/canvas.height)*settings.size;
    const width=canvas.width*scale*instance.scale,height=canvas.height*scale*instance.scale;
    const span=Math.max(canvas.width,canvas.height)*scale;
    const x=w/2+instance.x*span,y=h/2+instance.y*span;
    ctx.save();ctx.translate(x,y);ctx.rotate(instance.angle);
    ctx.globalCompositeOperation=blend==='alpha'?'source-over':'lighter';
    ctx.globalAlpha=instance.alpha;
    if(settings.brightness!==1)ctx.filter='brightness('+settings.brightness+')';
    const left=-width/2,top=-height/2;
    if(settings.target&&instance.scale===1){
      // Snap unrotated test sprites to real backing-store pixels, including
      // when the destination width and the target size have different parity.
      ctx.translate(Math.round(x+left)-x-left,Math.round(y+top)-y-top);
    }
    ctx.drawImage(canvas,left,top,width,height);
    if(settings.hdr&&settings.bloom>0&&glow){
      ctx.globalCompositeOperation='lighter';
      const k=scale*instance.scale/haloScale;
      const gw=glow.canvas.width*k,gh=glow.canvas.height*k;
      ctx.drawImage(glow.canvas,-gw/2,-gh/2,gw,gh);
    }
    ctx.restore();
  }
  return {
    update,paint,
    destroy(){frame.destroy();highlight?.destroy();glow?.destroy();map=null;}
  };
}
