const {test,expect}=require('./fixtures.cjs');
const legacy=require('../fixtures/v16.3.json');

// Isolated save and ready ATB are fixtures. Spell selection and actions below use
// browser clicks/keyboard; the clock and CSS animation positions are controlled
// so each image captures the same phase rather than depending on screenshot latency.
test('지팡이와 마법의 준비·발사·실제 피해 프레임',async({page})=>{
 test.setTimeout(120000);
 await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),{
  ...legacy,zone:'forest',hp:100,mp:50,spells:['basic','advanced','lunar'],
  lessons:{runeBasics:{phase:'complete',step:3,mistakes:0,bestMistakes:0}}
 });
 await page.goto('/');
 await page.clock.install({time:new Date('2026-12-01T00:00:00Z')});
 await page.clock.pauseAt(new Date('2026-12-01T00:00:01Z'));
 const cases=[
  {name:'attack',element:'fire',attack:true},
  {name:'fire',element:'fire',spell:'basic'},
  {name:'ice',element:'ice',spell:'basic'},
  {name:'earth',element:'earth',spell:'basic'},
  {name:'advanced',element:'fire',spell:'advanced'},
  {name:'lunar',element:'fire',spell:'lunar'},
  {name:'rune-fire',element:'fire',rune:true}
 ];
 // Pausing and seeking visual animations does not change combat timers or HP.
 const seek=async (effectMs,playerMs,enemyMs,stageMs=effectMs)=>page.evaluate(([fx,player,enemy,stage])=>{
  const set=(selector,ms)=>document.querySelectorAll(selector).forEach(node=>node.getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=ms;}));
  set('.spell-fx',fx);set('.spell-stage',stage);set('.strike-fx',enemy);set('#pa',player);set('#ea',enemy);
 },[effectMs,playerMs,enemyMs,stageMs]);
 for(const item of cases){
  await page.evaluate(element=>{
   if(B){B=null;$('battle').classList.add('hidden');}
   s.element=element;s.hp=100;s.mp=50;
   startBattle({id:'boss',name:'연출 연습 골렘',boss:true,training:true});
  },item.element);
  await expect(page.locator('#battle')).toHaveAttribute('data-art-ready','true');
  await expect(page.locator('#battle')).toHaveAttribute('data-book-ready','true');
  await page.clock.runFor(1000);
  await page.evaluate(()=>{last=performance.now();B.pg=100;B.eg=0;updateBattleUI();});
  if(item.spell)await page.locator(`[data-spell="${item.spell}"]`).click();
  if(item.rune){
   await page.keyboard.press('4');await page.keyboard.press('j');await page.keyboard.press('k');await page.keyboard.press('l');
   await expect(page.locator('.rune-chain')).toBeVisible();
  }else await page.locator(`[data-act="${item.attack?'attack':'spell'}"]`).click();
  const before=await page.evaluate(()=>B.hp);
  await page.clock.runFor(60);await seek(60,60,0);
  await page.screenshot({path:`test-results/frame-${item.name}-prepare.png`});
  await page.clock.runFor(item.attack?120:200);await seek(item.attack?180:260,item.attack?180:260,0);
  await page.screenshot({path:`test-results/frame-${item.name}-${item.attack?'swing':'shot'}.png`});
  // Attack applies at 280ms; spells apply at 550ms. Capture 80ms later,
  // while the target hurt pose and newly created impact mark are present.
  await page.clock.runFor(item.attack?180:370);
  await seek(item.attack?360:630,item.attack?360:630,80,80);
  expect(await page.evaluate(()=>B.hp)).toBeLessThan(before);
  await expect(page.locator('#ea img.motion-hurt')).toHaveCount(1);
  await expect(page.locator('.strike-fx')).toHaveCount(1);
  if(!item.attack)await expect(page.locator('.spell-fx')).toHaveAttribute('data-impact','true');
  await page.screenshot({path:`test-results/frame-${item.name}-impact.png`});
 }
});
