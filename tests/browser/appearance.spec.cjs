const {test,expect}=require('./fixtures.cjs');
const legacy=require('../fixtures/v16.3.json');
test('기존 저장에서 남학생 선택 · 방향별 이동 · 전투 · 재접속',async({page})=>{
 await page.addInitScript(state=>{if(!sessionStorage.fixture){localStorage.setItem('starlight-demo-v4',JSON.stringify(state));sessionStorage.fixture='1';}},legacy);
 await page.goto('/');
 await page.locator('#hudResetBtn').click();
 await page.getByRole('button',{name:'외형 선택'}).click();
 await page.getByRole('button',{name:'남학생'}).click();
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('starlight-demo-v4')).appearance)).toBe('male');
 await expect(page.locator('#hudPortrait img')).toHaveAttribute('src',/ice-male-portrait/);
 for(const key of ['ArrowLeft','ArrowUp','ArrowDown','ArrowRight']){await page.keyboard.down(key);await page.waitForTimeout(250);await page.keyboard.up(key);}
 await page.screenshot({path:'test-results/male-field.png'});
 await page.evaluate(()=>{startBattle({id:'slime',name:'슬라임'});});
 await expect(page.locator('#pa img')).toHaveAttribute('src',/ice-male-battle/);
 await page.screenshot({path:'test-results/male-battle.png'});
 await page.reload();
 await expect(page.locator('#hudPortrait img')).toHaveAttribute('src',/ice-male-portrait/);
});

test('남학생 측면 프레임은 다음 행의 모자를 그리지 않는다',async({page})=>{
 await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),legacy);
 await page.goto('/');
 const measurements=await page.evaluate(async()=>{
  const results=[];
  for(const element of ['fire','ice','earth']){
   const sheet=maleWalk[element]; await sheet.decode();
   s.element=element; s.appearance='male';
   const key=`${element}:male`, current=redesignedWalk[key]; redesignedWalk[key]=null;
   const original=CanvasRenderingContext2D.prototype.drawImage;
   let args;
   CanvasRenderingContext2D.prototype.drawImage=function(image,...rest){if(image===sheet)args=rest; return original.call(this,image,...rest);};
   try { sdFacing='left'; sdPrevZone=null; drawSD({type:'player',x:300,y:300}); }
   finally { CanvasRenderingContext2D.prototype.drawImage=original; redesignedWalk[key]=current; }
   const c=document.createElement('canvas'); c.width=sheet.width; c.height=sheet.height;
   const context=c.getContext('2d');context.drawImage(sheet,0,0);
   const data=context.getImageData(0,0,c.width,c.height).data, sh=sheet.height/3;
   const count=(from,to)=>{let n=0;for(let y=Math.ceil(from);y<Math.floor(to);y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]>=128)n++;return n;};
   results.push({height:args[3],expected:380*sh/(1261/3),tail:count(sh+380,2*sh),gap:count(sh+365,sh+380)});
  }
  return results;
 });
 for(const result of measurements){expect(result.height).toBeCloseTo(result.expected);expect(result.tail).toBeGreaterThan(0);expect(result.gap).toBe(0);}
});

test('여섯 외형의 걷기 셀·초상화·전투 이미지가 대응한다',async({page})=>{
 await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),legacy);
 await page.goto('/');
 const results=await page.evaluate(async()=>{
  const results=[];
  for(const element of ['fire','ice','earth'])for(const appearance of ['female','male']){
   s.element=element;s.appearance=appearance;
   const sheet=redesignedWalk[`${element}:${appearance}`];await sheet.decode();
   const c=document.createElement('canvas');c.width=sheet.width;c.height=sheet.height;const ctx=c.getContext('2d');ctx.drawImage(sheet,0,0);
   const d=ctx.getImageData(0,0,c.width,c.height).data, cells=[];
   for(let row=0;row<5;row++)for(let col=0;col<3;col++){
    let minY=256,maxY=-1,edge=0;
    for(let y=0;y<256;y++)for(let x=0;x<256;x++){const a=d[((row*256+y)*c.width+col*256+x)*4+3];if(a>=128){minY=Math.min(minY,y);maxY=Math.max(maxY,y);if(x===0||x===255||y===0||y===255)edge++;}}
    cells.push({minY,maxY,edge});
   }
   const portrait=portraitAsset();startBattle({id:'slime',name:'슬라임'});const actor=$('pa').querySelector('img'),battle=actor.getAttribute('src');
   const scale=getComputedStyle(actor).scale;motion($('pa'),'attack');const movingScale=getComputedStyle(actor).scale;
   results.push({element,appearance,cells,portrait,battle,scale,movingScale});B=null;
  }
  return results;
 });
 for(const r of results){expect(r.portrait).toContain(`${r.element}-${r.appearance}-portrait.png`);expect(r.battle).toContain(`${r.element}-${r.appearance}-battle.png`);expect(r.movingScale).toBe(r.scale);for(const cell of r.cells){expect(cell.minY).toBeGreaterThan(0);expect(cell.maxY).toBeGreaterThanOrEqual(228);expect(cell.maxY).toBeLessThanOrEqual(230);expect(cell.edge).toBe(0);}}
});

test('여덟 방향 입력은 대응하는 행과 좌우 반전을 사용한다',async({page})=>{
 await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),legacy);
 await page.goto('/');
 const draws=await page.evaluate(async()=>{
  s.element='fire';s.appearance='female';const sheet=redesignedWalk['fire:female'];await sheet.decode();
  const directions=[[0,5],[5,5],[5,0],[5,-5],[0,-5],[-5,-5],[-5,0],[-5,5]],results=[];
  const original=CanvasRenderingContext2D.prototype.drawImage;
  try {for(const [dx,dy] of directions){let call;CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(image===sheet)call={row:args[1]/256,mirrored:this.getTransform().a<0};return original.call(this,image,...args);};sdPrevZone=s.zone;sdPrevX=300;sdPrevY=300;sdStep=0;drawSD({type:'player',x:300+dx,y:300+dy});results.push(call);}}
  finally{CanvasRenderingContext2D.prototype.drawImage=original;}
  return results;
 });
 expect(draws).toEqual([{row:0,mirrored:false},{row:3,mirrored:true},{row:1,mirrored:true},{row:4,mirrored:true},{row:2,mirrored:false},{row:4,mirrored:false},{row:1,mirrored:false},{row:3,mirrored:false}]);
});

test('방향키 실제 이동에서 여덟 방향을 바라본다',async({page})=>{
 await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),legacy);
 await page.goto('/');
 const directions=[['down',['ArrowDown']],['down-right',['ArrowDown','ArrowRight']],['right',['ArrowRight']],['up-right',['ArrowUp','ArrowRight']],['up',['ArrowUp']],['up-left',['ArrowUp','ArrowLeft']],['left',['ArrowLeft']],['down-left',['ArrowDown','ArrowLeft']]];
 for(const [facing,keys] of directions){
  await page.evaluate(()=>{setZone('school',[480,490]);moveTarget=null;moveQueue=[];});
  for(const key of keys)await page.keyboard.down(key);
  await expect.poll(()=>page.evaluate(()=>sdFacing)).toBe(facing);
  for(const key of keys)await page.keyboard.up(key);
  await page.waitForTimeout(100);
  // Releasing two real keys is not atomic: a frame may see only the second key.
  const remaining={ArrowDown:'down',ArrowUp:'up',ArrowLeft:'left',ArrowRight:'right'};
  const valid=keys.length===2?[facing,remaining[keys[1]]]:[facing];
  expect(valid).toContain(await page.evaluate(()=>sdFacing));
 }
});
