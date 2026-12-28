const {test,expect}=require('./fixtures.cjs');
const fs=require('node:fs');
const path=require('node:path');
const legacy=require('../fixtures/v16.3.json');
const state={...legacy,zone:'forest',hp:100,mp:50,spells:['basic','advanced','lunar']};
const cases=[['fire','basic'],['ice','basic'],['earth','basic'],['fire','advanced'],['fire','lunar']];

// CDP screencast records real browser frames; save/ATB/windup are isolated fixtures,
// while selection and casting use a real browser click or emulated touchscreen tap.
for(const viewport of [{width:1440,height:1000},{width:360,height:640},{width:390,height:844}]){
 test(`연속 재생·피해 시점·예고 ${viewport.width}`,async({browser})=>{
  test.setTimeout(180000);
  const context=await browser.newContext({viewport,hasTouch:viewport.width<760,isMobile:viewport.width<760});
  const page=await context.newPage();
  await page.addInitScript(s=>localStorage.setItem('starlight-demo-v4',JSON.stringify(s)),state);
  await page.goto('/');
  const cdp=await context.newCDPSession(page);
  for(const [element,spell] of cases){
   const name=spell==='basic'?element:spell;
   await page.evaluate(el=>{if(B){B=null;$('battle').classList.add('hidden');}s.element=el;s.hp=100;s.mp=50;startBattle({id:'boss',name:'연출 연습',boss:true,training:true});},element);
   await expect(page.locator('#battle')).toHaveAttribute('data-art-ready','true');
   await expect(page.locator('.battle-enter')).toHaveCount(0);
   const select=page.locator(`[data-spell="${spell}"]`);await select.scrollIntoViewIfNeeded();
   if(viewport.width<760)await select.tap();else await select.click();
   await page.evaluate(()=>{B.pg=100;B.eg=0;B.windup={remaining:1.2,intent:{label:'큰 공격',special:true}};updateBattleUI();});
   const frames=[];let recording=false,last=0,started=0;
   const onFrame=event=>{const now=Date.now();if(recording&&now-last>=60&&frames.length<24){last=now;frames.push({time:now-started,data:Buffer.from(event.data,'base64')});}void cdp.send('Page.screencastFrameAck',{sessionId:event.sessionId}).catch(()=>{});};
   cdp.on('Page.screencastFrame',onFrame);
   await cdp.send('Page.startScreencast',{format:'jpeg',quality:75,maxWidth:viewport.width,maxHeight:viewport.height,everyNthFrame:1});
   const before=await page.evaluate(()=>B.hp);
   const cast=page.locator('[data-act="spell"]');await cast.scrollIntoViewIfNeeded();started=Date.now();recording=true;
   if(viewport.width<760)await cast.tap();else await cast.click();
   await expect(page.locator('.spell-fx')).toBeVisible();
   const stage=page.locator('.spell-stage');await expect(stage).toHaveAttribute('data-kind',name);
   const bounds=await page.evaluate(()=>{const stage=document.querySelector('.spell-stage'),r=stage.getBoundingClientRect();const overlap=n=>{const b=n.getBoundingClientRect();return r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top;};return {pointer:getComputedStyle(stage).pointerEvents,width:r.width,height:r.height,actor:$('ea').getBoundingClientRect().height,stageZ:Number(getComputedStyle(stage).zIndex),infoZ:Number(getComputedStyle(document.querySelector('.enemy-fighter .fighter-info')).zIndex),covered:[...document.querySelectorAll('.fighter-info,#windup:not(.hidden),.combat-console')].some(overlap)};});
   expect(bounds.pointer).toBe('none');expect(bounds.width).toBeGreaterThan(bounds.actor);expect(bounds.height).toBeGreaterThanOrEqual(bounds.actor*(spell==='basic'?(viewport.width<760?1.45:2.0):(viewport.width<760?2.2:3.1)));expect(bounds.infoZ).toBeGreaterThan(bounds.stageZ);
   await page.waitForTimeout(200);
   expect(await page.evaluate(()=>B.hp),`${name} 피해 전`).toBe(before);
   await page.waitForTimeout(450);
   expect(await page.evaluate(()=>B.hp),`${name} 명중 후`).toBeLessThan(before);
   await expect(page.locator('#windup')).toBeVisible();
   await page.waitForTimeout(650);recording=false;
   await cdp.send('Page.stopScreencast');cdp.off('Page.screencastFrame',onFrame);
   expect(frames.length,`${name} 연속 프레임`).toBeGreaterThanOrEqual(4);
   const dir=path.join(test.info().outputDir,`${viewport.width}-${name}`);fs.mkdirSync(dir,{recursive:true});
   frames.forEach((frame,i)=>fs.writeFileSync(path.join(dir,`${String(i).padStart(2,'0')}.jpg`),frame.data));
   fs.writeFileSync(path.join(dir,'times.json'),JSON.stringify(frames.map(frame=>frame.time)));
  }
  await context.close();
 });
}
test('모션 줄이기에서 발동 전 피해 없음과 명중 결과 표시',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(s=>localStorage.setItem('starlight-demo-v4',JSON.stringify(s)),state);await page.goto('/');
 await page.clock.install({time:new Date('2026-12-01T00:00:00Z')});await page.clock.pauseAt(new Date('2026-12-01T00:00:01Z'));
 for(const [element,spell] of cases){
  await page.evaluate(el=>{if(B){B=null;$('battle').classList.add('hidden');}s.element=el;s.hp=100;s.mp=50;startBattle({id:'boss',name:'연출 연습',boss:true,training:true});B.pg=100;B.eg=0;updateBattleUI();},element);
  await page.locator(`[data-spell="${spell}"]`).click();await page.locator('[data-act="spell"]').click();
  const before=await page.evaluate(()=>B.hp),fx=page.locator('.spell-fx');
  await expect(fx.locator('.spell-ring')).toBeHidden();await expect(fx.locator('.spell-impact')).toBeHidden();
  await expect(page.locator('.spell-stage')).not.toHaveAttribute('data-impact','true');await page.clock.runFor(549);expect(await page.evaluate(()=>B.hp)).toBe(before);
  await page.clock.runFor(1);expect(await page.evaluate(()=>B.hp)).toBeLessThan(before);await expect(page.locator('.spell-stage')).toHaveAttribute('data-impact','true');
  await expect(page.locator('#bl')).toContainText('피해');await page.clock.runFor(500);
 }
});
test('고해상도 40프레임 효과는 네 행을 재생하고 피해 시점은 유지한다',async({page})=>{
 await page.addInitScript(s=>localStorage.setItem('starlight-demo-v4',JSON.stringify(s)),state);await page.goto('/');
 await page.clock.install({time:new Date('2026-12-01T00:00:00Z')});await page.clock.pauseAt(new Date('2026-12-01T00:00:01Z'));
 await page.evaluate(()=>{s.element='fire';startBattle({id:'boss',name:'연출 연습',boss:true,training:true});B.pg=100;B.eg=0;updateBattleUI();});
 await page.locator('[data-spell="basic"]').click();await page.locator('[data-act="spell"]').click();
 const positions=await page.evaluate(()=>{const stage=document.querySelector('.spell-stage');const animations=stage.getAnimations({subtree:true}).filter(a=>a.animationName==='pixelfx40x'||a.animationName==='pixelfx40y');if(animations.length!==2)throw Error('40-frame animations missing');return [125,375,625,875].map(time=>{for(const a of animations){a.pause();a.currentTime=time;}const style=getComputedStyle(stage,'::before');return [style.backgroundPositionX,style.backgroundPositionY,style.backgroundSize];});});
 expect(positions.map(p=>parseFloat(p[1]))).toEqual([0,33.3333,66.6667,100]);expect(positions[0][2]).toBe('1000% 400%');
 const before=await page.evaluate(()=>B.hp);await page.clock.runFor(549);expect(await page.evaluate(()=>B.hp)).toBe(before);await page.clock.runFor(1);expect(await page.evaluate(()=>B.hp)).toBeLessThan(before);
});
