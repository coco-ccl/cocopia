const {test}=require('node:test');
const assert=require('node:assert/strict');
test('high-resolution VFX rasterizes shapes at the target resolution',async()=>{
 const {renderHiResFrames}=await import('../scripts/vfx/render-hires.mjs');
 const meta={size:[16,16],origin:[8,8],duration:0,loop:false,options:{}};
 const fx={meta,mod:{meta,draw:p=>p.circle(0,0,4.4,0xffffffff)}};
 const result=renderHiResFrames(fx,{fps:40});
 assert.equal(result.w,32);assert.equal(result.h,32);
 const rgba=result.frames[0].clear;let mixed=0;
 for(let y=0;y<32;y+=2)for(let x=0;x<32;x+=2){
  const alpha=(dx,dy)=>rgba[((y+dy)*32+x+dx)*4+3];
  const block=[alpha(0,0),alpha(1,0),alpha(0,1),alpha(1,1)];
  if(block.some(v=>v!==block[0]))mixed++;
 }
 assert.ok(mixed>0,'shape edges must be sampled at the higher resolution');
});
