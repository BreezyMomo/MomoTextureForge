// Display-only simulation. Every sample is a function of the timeline, so seeking,
// pausing or comparing blends always reproduces the same particle positions.
export const LAB_DEFAULTS={
  mode:'single',target:0,copies:4,spread:.28,delay:0,
  particles:24,lifetime:1.6,rotation:180,variation:.55,particleSize:.23,gravity:.38,
  bend:125,width:.21,taper:.55,scroll:.36,
  mask:'luma',follow:true,cutoff:.5,edge:.055,
  hdr:false,exposure:1,bloom:.65,threshold:.8,blur:6
};
const clamp=x=>Math.min(1,Math.max(0,x));
const fract=x=>x-Math.floor(x);
const noise=(i,seed)=>fract(Math.sin((i+1)*12.9898+seed*78.233)*43758.5453);

// Clock offsets use seconds, independently from normalized animation progress.
export function layerClock(time,seconds,duration,delay,index){
  const offset=delay*index;
  if(!offset)return {time,formulaSeconds:seconds};
  const t=time-offset/duration,s=seconds-offset;
  return {time:fract(t),formulaSeconds:s<0?s+Math.ceil(-s/duration)*duration:s};
}

export function placements(options,seconds){
  const {mode,copies,spread,particles,lifetime,gravity,rotation,particleSize,variation}=options;
  if(mode==='particles'){
    return Array.from({length:particles},(_,i)=>{
      const period=lifetime*(.7+.6*noise(i,1));
      const age=fract(seconds/period+noise(i,2));
      const angle=(noise(i,3)-.5)*Math.PI*1.25;
      const speed=.4+noise(i,4)*.42;
      const scale=particleSize*(1+variation*(2*noise(i,5)-1));
      return {
        x:Math.sin(angle)*age*speed*.8,
        y:.16-Math.cos(angle)*age*speed+gravity*age*age,
        angle:(2*noise(i,6)-1)*rotation*Math.PI/180*(1+age),
        scale:scale*(.55+.45*Math.sin(Math.PI*age)),
        alpha:Math.min(1,age*10,(1-age)*3)
      };
    });
  }
  if(mode==='overlap'){
    return Array.from({length:copies},(_,i)=>{
      const angle=i*2.39996323,r=spread*.5*Math.sqrt(i/(copies-1));
      return {x:r*Math.cos(angle),y:r*Math.sin(angle),scale:1,angle:0,alpha:1};
    });
  }
  return [{x:0,y:0,scale:1,angle:0,alpha:1}];
}

// Inverse projection of a texture onto a tapered cylindrical strip. Cache its
// UVs while the path is unchanged. U follows arc length and V the local normal.
export function trailMap(side,{bend,width,taper}){
  const coordinates=new Float32Array(2*side*side);
  const sweep=Math.abs(bend)*Math.PI/180,sign=bend<0?-1:1;
  const radius=sweep ? .41/Math.sin(sweep*.5) : 0;
  const center=radius*(1+Math.cos(sweep*.5))*.5;
  for(let j=0;j<side;j++)for(let i=0;i<side;i++){
    const x=(i+.5)/side-.5,y=((j+.5)/side-.5)*sign;
    const u=.5+(sweep?Math.atan2(x,center-y)/sweep:x/.82);
    const v=.5+(sweep?radius-Math.hypot(x,center-y):y)/(width*(1-taper*(1-u)));
    const k=2*(j*side+i);
    coordinates[k]=u<0||u>=1||v<0||v>=1?-1:u;
    coordinates[k+1]=v;
  }
  return coordinates;
}

export function needsPixels(o){
  return o.hdr||o.mode==='trail'||o.mode==='dissolve';
}

// Filter in premultiplied space. U repeats along the arc and V clamps at its
// edges, so scrolling never mixes hidden colors from fully transparent pixels.
function sampleTrail(data,w,h,u,v,out){
  const x=fract(u)*w-.5,y=Math.max(0,Math.min(h-1,v*h-.5));
  const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
  const x0=ix<0?w-1:ix,x1=ix+1===w?0:ix+1;
  const a=4*(iy*w+x0),b=4*(iy*w+x1),step=iy<h-1?w*4:0,c=a+step,d=b+step;
  const wa=(1-fx)*(1-fy)*data[a+3],wb=fx*(1-fy)*data[b+3];
  const wc=(1-fx)*fy*data[c+3],wd=fx*fy*data[d+3];
  const alpha=wa+wb+wc+wd;
  for(let k=0;k<3;k++)out[k]=alpha>0?(data[a+k]*wa+data[b+k]*wb+data[c+k]*wc+data[d+k]*wd)/alpha:0;
  out[3]=alpha;
}

// Inputs are unpremultiplied, top-down floats from TreeRenderer, or a normalized
// 8-bit fallback. Threshold radiance before mapping to the display range.
export function shadePreview(pixels,w,h,options,{progress,seconds,map},display,bright){
  const {mode,mask,follow,cutoff,edge,scroll,hdr,exposure,threshold,bloom}=options;
  const cut=follow?progress:cutoff,shift=scroll*seconds,gain=2**exposure;
  const texel=map?new Float32Array(4):null;
  for(let i=0;i<display.length;i+=4){
    let r,g,b,a;
    if(map){
      const u=map[i/2];
      if(u<0){display[i+3]=0;if(bright)bright[i+3]=0;continue;}
      sampleTrail(pixels,w,h,u-shift,map[i/2+1],texel);
      r=texel[0];g=texel[1];b=texel[2];a=clamp(texel[3]);
    }else{
      r=pixels[i];g=pixels[i+1];b=pixels[i+2];a=clamp(pixels[i+3]);
    }
    if(mode==='dissolve'){
      // Apply the texture to a neutral test swatch rather than changing the
      // user's nodes. Alpha-only masks must not depend on hidden RGB values.
      const value=mask==='alpha'?a:clamp((.2126*r+.7152*g+.0722*b)*a);
      const delta=value-cut;
      a=cut>=1?0:cut<=0?1:clamp(delta*255+.5);
      const rim=edge&&cut>0?clamp(1-delta/edge):0;
      const light=.85-.38*Math.floor(i/4/w)/h;
      r=light*.78+(1-light*.78)*rim;
      g=light*.91+(.48-light*.91)*rim;
      b=light+(.08-light)*rim;
    }
    if(hdr){
      r=Math.max(0,r*gain);g=Math.max(0,g*gain);b=Math.max(0,b*gain);
      if(bright){
        const high=Math.max(r,g,b);
        const soft=high>threshold?(high-threshold)/high:0;
        bright[i]=255*r*soft;bright[i+1]=255*g*soft;bright[i+2]=255*b*soft;
        bright[i+3]=255*a*bloom;
      }
      r=1-Math.exp(-r);g=1-Math.exp(-g);b=1-Math.exp(-b);
    }
    display[i]=r*255;display[i+1]=g*255;display[i+2]=b*255;display[i+3]=a*255;
  }
}
