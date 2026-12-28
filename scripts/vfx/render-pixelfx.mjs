// Rebuild selected Pixelfx comparisons offline; see docs/redesign/PIXELFX_SOURCES.md.
import { loadEffect, renderFrames, save } from '../../vendor/pixelfx/tools/lib/fxlib.mjs';
import { encodePNG } from '../../vendor/pixelfx/tools/lib/png.mjs';
import { renderHiResFrames } from './render-hires.mjs';
const choices = [
 {id:'fire/flame-pillar',name:'fire',palette:['#5d3443','#8a4650','#b85b4d','#db7951','#e9a46e','#f5c995','#f9deaf','#fff0cf','#fffaf0']},
 {id:'ice/ice-spikes',name:'ice',palette:['#455979','#5f7897','#799db3','#96bac8','#b6d8dc','#d0e8e7','#e6f5ed','#fffaf0']},
];
// Composite premultiplied alpha correctly; soft, interpolated scaling is applied by the browser.
function over(dst,dw,dh,src,sw,sh,x,y,scale,flip,opacity) {
 const [scaleX,scaleY]=Array.isArray(scale)?scale:[scale,scale];
 const tw=Math.round(sw*scaleX),th=Math.round(sh*scaleY);
 for(let j=0;j<th;j++)for(let i=0;i<tw;i++){
  const xx=x+i,yy=y+j;if(xx<0||xx>=dw||yy<0||yy>=dh)continue;
  const sx=Math.min(sw-1,Math.floor((flip?tw-1-i:i)/scaleX)),sy=Math.min(sh-1,Math.floor(j/scaleY));
  const si=(sy*sw+sx)*4,di=(yy*dw+xx)*4,a=src[si+3]/255*opacity,b=dst[di+3]/255,out=a+b*(1-a);if(!out)continue;
  for(let c=0;c<3;c++)dst[di+c]=Math.round((src[si+c]*a+dst[di+c]*b*(1-a))/out);
  dst[di+3]=Math.round(out*255);
 }
}
for(const item of choices){
 const directory=new URL('../../vendor/pixelfx/src/fx/',import.meta.url).pathname;
 for(const variant of ['original','study']){
  const fps=variant==='study'?40:20,scale=variant==='study'?2:1;
  const id=variant==='study'&&item.name==='fire'?'fire/_hires-flame-pillar':item.id;
  const fx=await loadEffect(id,directory);
  const base=variant==='study'?renderHiResFrames(fx,{fps,options:{palette:item.palette}}):renderFrames(fx,{fps,bg:'none',actor:false});
  const other=variant==='study'?renderHiResFrames(fx,{fps,options:{palette:item.palette,seed:11}}):null;
  const w=variant==='study'?264*scale:base.w,h=variant==='study'?256*scale:base.h,count=variant==='study'?40:20,cols=variant==='study'?10:20,sheet=new Uint8Array(w*cols*h*(count/cols)*4);
  const sample=(t,study)=>item.name==='fire'?(t<.55?t:.55+(t-.55)/.45*1.9):(study?(t<.55?t/.55*.03:.04+(t-.55)/.45*1.71):(t<.55?t/.55*.40:.40+(t-.55)/.45*1.35));
  const at=(r,t)=>r.frames[Math.min(r.frames.length-1,Math.max(0,Math.round(sample(t,variant==='study')*fps)))].clear;
  for(let i=0;i<count;i++){
   const t=i/count,frame=new Uint8Array(w*h*4),src=at(base,t);
   if(variant==='original')frame.set(src);
   else if(item.name==='fire'){
    // One main rising column and two asymmetric later tongues; the dark base stays behind the actor.
    over(frame,w,h,src,base.w,base.h,37*scale,8*scale,1,false,.8);
    over(frame,w,h,at(other,Math.max(0,t-.05)),base.w,base.h,-40*scale,38*scale,.85,true,1);
    over(frame,w,h,at(other,Math.max(0,t-.12)),base.w,base.h,153*scale,38*scale,.85,false,1);
   } else {
    // Two converging low waves form a target-centred crown; growth starts at the damage callback.
    over(frame,w,h,src,base.w,base.h,0,84*scale,[.65,1.5],false,.96);
    over(frame,w,h,at(other,Math.max(0,t-.05)),base.w,base.h,98*scale,84*scale,[.65,1.5],true,.9);
   }
   for(let y=0;y<h;y++)sheet.set(frame.subarray(y*w*4,(y+1)*w*4),((Math.floor(i/cols)*h+y)*w*cols+(i%cols)*w)*4);
  }
  save(new URL(`../../assets/effects/pixelfx/${item.name}-${variant}.png`,import.meta.url).pathname,encodePNG(w*cols,h*(count/cols),sheet));
  console.log(item.name,variant,w,h,count);
 }
}
