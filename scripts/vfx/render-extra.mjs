// Offline selected Pixelfx studies. See docs/redesign/PIXELFX_SOURCES.md.
import {loadEffect,save} from '../../vendor/pixelfx/tools/lib/fxlib.mjs';
import {encodePNG} from '../../vendor/pixelfx/tools/lib/png.mjs';
import {renderHiResFrames} from './render-hires.mjs';
const choices=[
 {id:'nature/earth-spike',name:'earth',impact:.34,end:1.9,palette:['#3c493c','#536249','#6b7d5c','#82946c','#a0ae85','#bec9a0','#dae1ba','#f6efce'],glow:['#665c4b','#9a8d65','#c9bb84','#e4d8a6','#fff4d0']},
 {id:'arcane/mana-burst',name:'advanced',impact:.22,end:1.4,palette:['#493c68','#665682','#8d78a0','#b09bbc','#d0bad1','#e8d9df','#f7eedf','#fff9e6']},
 {id:'arcane/magic-circle-cast',name:'lunar',impact:1.52,end:3.4,palette:['#393f68','#585884','#7b78a7','#a3a0c7','#c8c6de','#e0dff0','#f0ecf7','#fff9f0']},
 {id:'arcane/rune-circle',name:'rune',impact:1,end:2,palette:['#514361','#786382','#a08da5','#c4b0c1','#e2ced2','#efdfda','#faf1e5','#fff9e9']},
 {id:'impacts/hit-spark',name:'attack',impact:0,end:.5,palette:['#695064','#93766d','#ba9680','#dec3a0','#eee1bc','#faf0d4','#fff9ec']},
];
for(const item of choices){
 const fx=await loadEffect(item.id,new URL('../../vendor/pixelfx/src/fx/',import.meta.url).pathname);
 const result=renderHiResFrames(fx,{fps:40,options:{palette:item.palette,...(item.glow?{glow:item.glow}:{})}});
 const alternate=renderHiResFrames(fx,{fps:40,options:{palette:item.palette,seed:13,...(item.glow?{glow:item.glow}:{})}});
 const scale=2,w=264*scale,h=256*scale,count=40,cols=10,sheet=new Uint8Array(w*cols*h*4*4);
 const sample=(r,t)=>{const tm=item.name==='rune'?t*2:item.name==='attack'?t*.5:t<.55?t/.55*item.impact:item.impact+(t-.55)/.45*(item.end-item.impact);return r.frames[Math.min(r.frames.length-1,Math.max(0,Math.round(tm*40)))].clear;};
 // Place differently sized and staggered renditions in the bounded target stage.
 const draw=(frame,src,factor,x,y,flip,alpha)=>{
  const sw=Math.round(result.w*factor),sh=Math.round(result.h*factor);
  for(let j=0;j<sh;j++)for(let k=0;k<sw;k++){
   const xx=x*scale+k,yy=y*scale+j;if(xx<0||xx>=w||yy<0||yy>=h)continue;
   const sx=Math.min(result.w-1,Math.floor((flip?sw-1-k:k)/factor)),sy=Math.min(result.h-1,Math.floor(j/factor));
   const si=(sy*result.w+sx)*4,di=(yy*w+xx)*4,a=src[si+3]/255*alpha,b=frame[di+3]/255,o=a+b*(1-a);if(!o)continue;
   for(let c=0;c<3;c++)frame[di+c]=Math.round((src[si+c]*a+frame[di+c]*b*(1-a))/o);
   frame[di+3]=Math.round(o*255);
  }
 };
 for(let i=0;i<count;i++){
  const t=i/count,frame=new Uint8Array(w*h*4),src=sample(result,t),alt=sample(alternate,Math.max(0,t-.10));
  if(item.name==='earth'){
   draw(frame,src,.85,-50,126,false,1);draw(frame,alt,.85,102,126,true,1);
  }else if(item.name==='advanced'){
   draw(frame,src,.85,-10,115,false,.95);draw(frame,alt,.85,135,115,true,.95);
  }else if(item.name==='lunar'){
   draw(frame,src,.92,-35,50,false,.85);draw(frame,alt,.92,145,50,true,.85);
  }else if(item.name==='rune'){
   draw(frame,src,1.0,64,145,false,.8);draw(frame,alt,.70,84,171,true,.55);
  }else{
   draw(frame,src,1.0,64,88,false,.9);draw(frame,alt,.7,95,102,true,.55);
  }
  for(let y=0;y<h;y++)sheet.set(frame.subarray(y*w*4,(y+1)*w*4),((Math.floor(i/cols)*h+y)*w*cols+(i%cols)*w)*4);
 }
 save(new URL(`../../assets/effects/pixelfx/${item.name}-study.png`,import.meta.url).pathname,encodePNG(w*cols,h*4,sheet));
 console.log(item.name,fx.meta.size,fx.meta.origin);
}
