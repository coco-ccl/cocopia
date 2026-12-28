const {test,expect}=require('./fixtures.cjs');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

test('독립 HTML 파일은 각 전투 배경과 마법서를 오프라인으로 표시한다',async({page})=>{
 test.setTimeout(120000);
 const external=[];
 await page.route(/^https?:/,route=>{external.push(route.request().url());return route.abort();});
 await page.goto(pathToFileURL(path.resolve('dist/index.html')).href);
 for(const terrain of ['forest','cave','archive','class']){
  await page.evaluate(terrain=>{
   if(B){B=null;$('battle').classList.add('hidden');}
   s.zone=terrain;startBattle({id:'boss',name:'오프라인 전투',boss:true,...(terrain==='forest'?{training:true}:{}),...(terrain==='class'?{training:true,lessonId:'runeBasics'}:{})});
  },terrain);
  await expect(page.locator('#battle')).toHaveAttribute('data-art-ready','true');
  await expect(page.locator('#battle')).toHaveAttribute('data-book-ready','true');
  const data=await page.evaluate(async()=>{
   const root=$('battle'),image=getComputedStyle(root,'::before').backgroundImage,book=root.style.getPropertyValue('--command-book');
   const uri=image.match(/^url\("(.+)"\)$/)?.[1];
   return {image,book,size:uri?(await (await fetch(uri)).blob()).size:0};
  });
  expect(data.image).toMatch(/^url\("blob:/);expect(data.size).toBeGreaterThan(1000);expect(data.book).toMatch(/^url\("blob:/);
 }
 expect(external).toEqual([]);
});

test('독립 HTML의 고해상도 스킬 일곱 종류는 실제 그림을 포함한다',async({page})=>{
 await page.goto(pathToFileURL(path.resolve('dist/index.html')).href);
 const results=await page.evaluate(async()=>{
  const root=$('battle'),names=['fire','ice','earth','advanced','lunar','rune','attack'],out=[];
  for(const name of names){
   const node=document.createElement('div');node.className=name==='rune'?'rune-chain':name==='attack'?'strike-fx':'spell-stage';
   if(name!=='rune')node.dataset.kind=name;root.append(node);
   const css=getComputedStyle(node,name==='rune'?null:'::before').backgroundImage;
   const url=css.match(/^url\("(.+)"\)$/)?.[1];if(!url)throw Error(name+': background missing');
   const img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');c.width=528;c.height=512;
   const ctx=c.getContext('2d'),frame=name==='attack'?10:26;ctx.drawImage(img,(frame%10)*528,Math.floor(frame/10)*512,528,512,0,0,528,512);
   const rgba=ctx.getImageData(0,0,528,512).data;let visible=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i]>32)visible++;
   out.push({name,width:img.naturalWidth,height:img.naturalHeight,visible});node.remove();
  }
  return out;
 });
 expect(results.map(r=>r.name)).toHaveLength(7);
 for(const result of results){expect(result.width,result.name).toBe(5280);expect(result.height,result.name).toBe(2048);expect(result.visible,result.name).toBeGreaterThan(100);}
});

test('독립 파일에서 각 속성의 1·5단계 시트를 읽는다',async({page})=>{
 await page.goto(pathToFileURL(path.resolve('dist/index.html')).href);
 const results=await page.evaluate(async()=>{
  const out=[];for(const element of ['fire','ice','earth'])for(const tier of [1,5]){
   const stage=document.createElement('div');stage.className='spell-stage';stage.dataset.kind=element;stage.dataset.tier=String(tier);$('battle').append(stage);
   const css=getComputedStyle(stage,'::before').backgroundImage,url=css.match(/^url\("(.+)"\)$/)?.[1];if(!url)throw Error(element+': '+tier+' missing');
   const image=new Image();image.src=url;await image.decode();const c=document.createElement('canvas');c.width=528;c.height=512;const ctx=c.getContext('2d');ctx.drawImage(image,2*528,2*512,528,512,0,0,528,512);
   const rgba=ctx.getImageData(0,0,528,512).data;let visible=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i]>32)visible++;
   out.push({element,tier,width:image.naturalWidth,height:image.naturalHeight,visible});stage.remove();
  }return out;
 });
 expect(results).toHaveLength(6);for(const r of results){expect(r.width).toBe(5280);expect(r.height).toBe(2048);expect(r.visible,`${r.element} ${r.tier}`).toBeGreaterThan(100);}
});
