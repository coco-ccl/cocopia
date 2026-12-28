// Rasterize Pixelfx's vector-like shapes directly at twice their original resolution.
// The original Pixelfx sources are retained unchanged under vendor/pixelfx.
import {Painter,createFrame,clearFrame,composite,resolveOptions} from '../../vendor/pixelfx/src/core/index.js';
import {edgeFade,isScreen} from '../../vendor/pixelfx/tools/lib/fxlib.mjs';

class HiResPainter extends Painter {
 constructor(frame,scale){super(frame);this.rasterScale=scale;}
 toX(x,y){return super.toX(x,y)*this.rasterScale;}
 toY(x,y){return super.toY(x,y)*this.rasterScale;}
 fromX(x,y){return super.fromX(x/this.rasterScale,y/this.rasterScale);}
 fromY(x,y){return super.fromY(x/this.rasterScale,y/this.rasterScale);}
 cell(x,y,fn){const xx=Math.floor(x),yy=Math.floor(y);this.each(xx,yy,xx+1,yy+1,(lx,ly,sx,sy)=>{if(lx>=xx&&lx<xx+1&&ly>=yy&&ly<yy+1)fn(sx,sy);});}
 px(x,y,c){this.cell(x,y,(sx,sy)=>this.put(sx,sy,c));}
 dot(x,y,c,a=1){if(a>0)this.cell(x,y,(sx,sy)=>this.put(sx,sy,c,a));}
 light(x,y,c,k=1){this.cell(x,y,(sx,sy)=>this.add(sx,sy,c,k));}
 blend(x,y,c,a){this.cell(x,y,(sx,sy)=>this.blendPx(sx,sy,c,a));}
 line(x0,y0,x1,y1,c,a=1){this.beam(x0,y0,x1,y1,1,c,a);}
 glow(x,y,r,c,k=.5){super.glow(x,y,r*this.rasterScale,c,k);}
 glowLine(x0,y0,x1,y1,r,c,k=.5){super.glowLine(x0,y0,x1,y1,r*this.rasterScale,c,k);}
 glowRing(x,y,R,r,c,k=.5){super.glowRing(x,y,R*this.rasterScale,r*this.rasterScale,c,k);}
}

export function renderHiResFrames(fx,{fps=40,options={},scale=2,maxTime=null}={}){
 const meta=fx.meta,[W,H]=meta.size,[OX,OY]=meta.origin,w=W*scale,h=H*scale;
 const n=maxTime===null?Math.max(1,Math.round(meta.duration*fps)+(meta.loop?0:1)):Math.max(1,Math.min(Math.round(meta.duration*fps)+(meta.loop?0:1),Math.ceil(maxTime*fps)+1));
 const opts=resolveOptions(meta,{x:OX,y:OY,...options});
 const impl=fx.mod.create?fx.mod.create(opts):fx.mod;
 const frame=createFrame(w,h),painter=new HiResPainter(frame,scale),frames=[];
 for(let i=0;i<n;i++){
  if(i>0&&impl.update){const dt=1/fps,steps=Math.max(1,Math.ceil(dt*120-1e-9));for(let j=0;j<steps;j++)impl.update(dt/steps,opts);}
  const t=meta.loop?(i/fps)%meta.duration:Math.min(i/fps,meta.duration);
  clearFrame(frame);painter.reset();painter.place(OX,OY,!!opts.flip,opts.angle??0);painter.lightK=opts.light??1;
  if(impl.drawBack){painter.layer='back';impl.drawBack(painter,t,opts);}
  painter.layer='front';impl.draw(painter,t,opts);
  if(!isScreen(meta))edgeFade(frame,8*scale);
  frames.push({clear:composite(frame,new Uint8ClampedArray(w*h*4),null)});
 }
 return {w,h,frames};
}
