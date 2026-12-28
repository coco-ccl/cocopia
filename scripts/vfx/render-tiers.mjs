// Offline elemental progression sheets, derived from the pinned Pixelfx sources.
// See docs/redesign/SKILL_PROGRESSION.md for source and timing for every tier.
import {loadEffect,save} from '../../vendor/pixelfx/tools/lib/fxlib.mjs';
import {encodePNG} from '../../vendor/pixelfx/tools/lib/png.mjs';
import {renderHiResFrames} from './render-hires.mjs';
const palettes={
 fire:['#5d3443','#8a4650','#b85b4d','#db7951','#e9a46e','#f5c995','#f9deaf','#fff0cf','#fffaf0'],
 ice:['#455979','#5f7897','#799db3','#96bac8','#b6d8dc','#d0e8e7','#e6f5ed','#fffaf0'],
 earth:['#3c493c','#536249','#6b7d5c','#82946c','#a0ae85','#bec9a0','#dae1ba','#f6efce']
};
// Existing fire/ice/earth-study are tier 4. Times map the main hit to 550 ms.
const recipes=[
 {element:'fire',tier:1,id:'fire/_hires-spirit-flame',end:1.4,anchor:'center'},
 {element:'fire',tier:2,id:'fire/_hires-fireball',end:1.15,anchor:'center'},
 {element:'fire',tier:3,id:'fire/_hires-fire-ring',impact:.32,end:1.55},
 {element:'fire',tier:5,id:'fire/_hires-meteor',impact:.62,end:2.25},
 {element:'ice',tier:1,id:'ice/_storybook-flurry',end:1.4,anchor:'center'},
 {element:'ice',tier:2,id:'ice/ice-lance',end:.75,anchor:'center'},
 {element:'ice',tier:3,id:'ice/icicle-fall',impact:.93,end:1.55},
 {element:'ice',tier:5,id:'ice/frost-nova',impact:.62,end:2.05},
 {element:'earth',tier:1,id:'nature/boulder',impact:.5,end:1.1,anchorX:140},
 {element:'earth',tier:2,id:'nature/root-snare',impact:.62,end:1.55,offsets:[-90,90]},
 {element:'earth',tier:3,id:'nature/thorns',impact:.62,end:1.2,anchorX:110},
 {element:'earth',tier:5,id:'nature/quake',impact:.5,end:1.7},
];
const outW=528,outH=512,cols=10,frames=40;
// Optional element-tier argument regenerates one effect without touching other sheets.
const requested=process.argv[2];
for(const item of recipes){
 if(requested && requested!==`${item.element}-${item.tier}`)continue;
 const fx=await loadEffect(item.id,new URL('../../vendor/pixelfx/src/fx/',import.meta.url).pathname);
 const r=renderHiResFrames(fx,{fps:40,maxTime:item.end,options:{palette:palettes[item.element]}});
 const sheet=new Uint8Array(outW*cols*outH*4*4),[W,H]=fx.meta.size,[OX,OY]=fx.meta.origin;
 // Preserve proportions, ground/projectile pivot and a transparent margin in each frame.
 const fit=Math.min(215/W,185/H),drawW=Math.round(r.w*fit),drawH=Math.round(r.h*fit);
 const x0=Math.round(264-(item.anchorX??OX)*2*fit),y0=Math.round((item.anchor==='center'?280:432)-OY*2*fit);
 for(let i=0;i<frames;i++){
  const t=i/frames,tm=item.impact===undefined?t*item.end:t<.55?t/.55*item.impact:item.impact+(t-.55)/.45*(item.end-item.impact);
  const src=r.frames[Math.min(r.frames.length-1,Math.max(0,Math.round(tm*40)))].clear;
  const ox=(i%cols)*outW,oy=Math.floor(i/cols)*outH;
  for(const offset of (item.offsets??[0]))for(let y=0;y<drawH;y++){const yy=y0+y;if(yy<0||yy>=outH)continue;const sy=Math.min(r.h-1,Math.floor(y/fit));
   for(let x=0;x<drawW;x++){const xx=x0+x+offset;if(xx<0||xx>=outW)continue;const sx=Math.min(r.w-1,Math.floor(x/fit)),from=(sy*r.w+sx)*4,to=((oy+yy)*outW*cols+ox+xx)*4;const a=src[from+3]/255;if(!a)continue;const b=sheet[to+3]/255,out=a+b*(1-a);
    for(let c=0;c<3;c++)sheet[to+c]=Math.round((src[from+c]*a+sheet[to+c]*b*(1-a))/out);
    sheet[to+3]=Math.round(out*255);}
  }
 }
 const path=new URL(`../../assets/effects/pixelfx/${item.element}-tier${item.tier}.png`,import.meta.url).pathname;
 save(path,encodePNG(outW*cols,outH*4,sheet));console.log(item.element,item.tier,item.id);
}
