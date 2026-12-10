const {test,expect}=require('./fixtures.cjs');const legacy=require('../fixtures/v16.3.json');
async function setup(page){
 await page.addInitScript(state=>{if(!sessionStorage.getItem('feel-seeded')){localStorage.setItem('starlight-demo-v4',JSON.stringify(state));sessionStorage.setItem('feel-seeded','1');}}, {...legacy,zone:'forest',hp:100,mp:50,spells:['basic','advanced','lunar']});
 await page.goto('/');await page.evaluate(()=>startBattle(zones.forest.objects.find(o=>o.id==='slime1')));
 await expect(page.locator('#battle')).toHaveAttribute('data-art-ready','true');
 await expect(page.locator('#battle')).toHaveAttribute('data-book-ready','true');
}
async function freezeClock(page){
 await page.clock.install({time:new Date('2026-11-28T00:00:00Z')});
 await page.clock.pauseAt(new Date('2026-11-28T00:00:01Z'));
 await page.evaluate(()=>{last=performance.now();});
}
async function settled(page){await expect.poll(()=>page.evaluate(()=>!B||(!B.resolving&&!B.windup))).toBeTruthy();}
test('전투 무대 · 마법 예상 피해 · 데스크톱과 모바일 조작',async({page})=>{
 await setup(page);
 await page.evaluate(()=>{B.pg=100;updateBattleUI();});
 await expect(page.locator('#spellPreview')).toContainText('달빛 심판');
 await expect.poll(()=>page.locator('#battle').evaluate(n=>getComputedStyle(n,'::before').backgroundImage)).toContain('forest-battle.png');
 await expect(page.locator('.battle-enter')).toHaveCount(0);
 await page.screenshot({path:'test-results/battle-redesign-desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});
 await page.locator('#supportToggle').click();
 for(const command of ['attack','spell','guard','capture'])await expect(page.locator(`[data-act="${command}"]`)).toBeInViewport();
 await page.screenshot({path:'test-results/battle-redesign-mobile.png',fullPage:true});
 await page.locator('[data-act="attack"]').click();await settled(page);
 expect(await page.evaluate(()=>B.hp)).toBeLessThan(42);
});
test('대기 중 행동 예약 · 준비되면 한 번만 자동 시전',async({page})=>{
 await setup(page);await page.locator('[data-spell="basic"]').click();
 await page.locator('#queueAction').click();await expect(page.locator('#queueAction')).toHaveAttribute('aria-pressed','true');
 await expect.poll(()=>page.evaluate(()=>s.mp)).toBe(42);await settled(page);
 expect(await page.evaluate(()=>B?.queued||null)).toBe(null);
});
test('큰 공격을 보고 마지막 순간 방어하면 즉시 반격 기회',async({page})=>{
 await setup(page);await freezeClock(page);
 await page.evaluate(()=>{B.turns=2;B.eg=100;B.pg=0;advanceBattle(0);});
 await expect(page.locator('#windup')).toBeVisible();
 await expect(page.locator('[data-act="guard"]')).toBeEnabled();
 await page.evaluate(()=>{advanceBattle(.9);});
 await page.clock.runFor(50);
 await page.screenshot({path:'test-results/battle-redesign-guard.png',fullPage:true});
 await page.locator('[data-act="guard"]').click();
 expect(await page.evaluate(()=>B.guardPerfect)).toBe(true);
 await page.evaluate(()=>advanceBattle(.31));await page.clock.runFor(800);
 expect(await page.evaluate(()=>[s.hp,B.pg,B.guard])).toEqual([97,100,false]);
 await expect(page.locator('#bl')).toContainText('완벽한 방어');
});
test('승리 요약은 실제 보상을 표시하고 대화/다음 전투에 남지 않음',async({page})=>{
 await setup(page);const before=await page.evaluate(()=>[s.pin,s.xp]);
 await page.evaluate(()=>{B.hp=1;B.pg=100;playerAction('attack');});await expect(page.locator('#battle')).toBeHidden();
 await expect(page.locator('#battleResult')).toBeVisible();await expect(page.locator('#resultDetails')).toContainText('+12핀');
 expect(await page.evaluate(()=>[s.pin,s.xp])).toEqual([before[0]+12,before[1]+15]);
 await page.locator('#dismissResult').click();await expect(page.locator('#battleResult')).toBeHidden();
 await page.evaluate(()=>startBattle(zones.cave.objects.find(o=>o.id==='boss')));await expect(page.locator('#battleResult')).toBeHidden();
});
test('키보드 예약/취소와 마나 부족 재검증은 자원을 낭비하지 않음',async({page})=>{
 await setup(page);await freezeClock(page);
 await page.evaluate(()=>{B.pg=0;B.eg=0;updateBattleUI();});
 await page.keyboard.press('Shift+Tab');expect(await page.locator('#battle').evaluate(n=>n.contains(document.activeElement))).toBe(true);
 await page.keyboard.press('1');expect(await page.evaluate(()=>B.queued.kind)).toBe('attack');
 await page.keyboard.press('Escape');expect(await page.evaluate(()=>B.queued)).toBe(null);
 await page.locator('#queueAction').click();
 await page.evaluate(()=>{s.mp=7;B.pg=99;advanceBattle(.1);});
 expect(await page.evaluate(()=>[s.mp,B.pg,B.queued,B.hp])).toEqual([7,100,null,42]);
 await expect(page.locator('#bl')).toContainText('마나');
 await page.keyboard.press('1');await page.clock.runFor(800);expect(await page.evaluate(()=>B.hp)).toBe(21);
});
test('작은 화면·태블릿과 모션 줄이기에서도 명령과 시전 가능',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await setup(page);
 for(const viewport of [{width:360,height:640},{width:820,height:900}]){
  await page.setViewportSize(viewport);
  if(viewport.width===360)await page.locator('#supportToggle').click();
  for(const command of ['attack','spell','guard','capture'])await expect(page.locator(`[data-act="${command}"]`)).toBeInViewport();
 }
 await page.evaluate(()=>{B.hp=120;B.max=120;B.pg=100;B.eg=0;updateBattleUI();});
 await page.locator('[data-act="spell"]').click();await settled(page);
 expect(await page.evaluate(()=>[s.mp,B.hp])).toEqual([42,52]);
});
test('마법 무대와 타격 피드백이 실제 전투 프레임에 표시됨',async({page})=>{
 await setup(page);await page.evaluate(()=>{B.hp=120;B.max=120;B.pg=100;B.eg=0;updateBattleUI();});
 await page.locator('[data-spell="basic"]').click();await page.locator('[data-act="spell"]').click();
 await expect(page.locator('.spell-stage[data-kind="ice"]')).toBeVisible();
 expect(await page.locator('.spell-stage[data-kind="ice"]').evaluate(el=>getComputedStyle(el,'::before').backgroundImage)).toContain('ice-study.png');
 await page.waitForTimeout(300);
 await page.screenshot({path:'test-results/battle-redesign-magic.png',fullPage:true});
 await expect(page.locator('.hitnum')).toBeVisible();
 await page.screenshot({path:'test-results/battle-redesign-impact.png',fullPage:true});
 await settled(page);expect(await page.evaluate(()=>[s.mp,B.hp])).toEqual([42,85]);
});
test('마법책의 타이밍 연습에서 곧바로 큰 공격 대응 · 보상 없음',async({page})=>{
 await setup(page);await page.evaluate(()=>{B.pg=100;playerAction('flee');setZone('school',[480,470]);});
 const before=await page.evaluate(()=>[s.pin,s.xp,s.quest,s.pets[0].xp]);
 await page.locator('#hudMagicBtn').click();await page.getByRole('button',{name:'타이밍 방어 연습',exact:true}).click();
 await expect(page.locator('#ehp')).toHaveText('HP 120/120');
 await expect(page.locator('#windup')).toBeVisible();await expect(page.locator('[data-act="guard"]')).toBeEnabled();
 await page.locator('[data-act="guard"]').click();await settled(page);
 await page.evaluate(()=>{B.hp=1;B.pg=100;playerAction('attack');});await expect(page.locator('#battle')).toBeHidden();
 expect(await page.evaluate(()=>[s.pin,s.xp,s.quest,s.pets[0].xp])).toEqual(before);
 await expect(page.locator('#resultKicker')).toHaveText('마법 연습');
});
test('마법서의 세로 커맨드와 실제 동료 배치 · 기절/스킬 표현',async({page})=>{
 await setup(page);
 await expect(page.locator('.companion-actor')).toHaveCount(2);
 const layout=await page.evaluate(()=>{
  const battle=$('battle').getBoundingClientRect(),book=document.querySelector('.command-grimoire').getBoundingClientRect();
  const card=document.querySelector('.spell-card');
  return {height:book.height/battle.height,width:book.width/battle.width,direction:getComputedStyle($('spellChoices')).flexDirection,radius:getComputedStyle(card).borderRadius};
 });
 expect(layout.height).toBeLessThan(.35);expect(layout.width).toBeLessThan(.6);expect(layout.direction).toBe('column');expect(layout.radius).toBe('0px');
 const alpha=await page.evaluate(async()=>{
  const im=new Image();im.src=commandArtwork.book;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
  const ctx=c.getContext('2d');ctx.drawImage(im,0,0);const data=ctx.getImageData(0,0,c.width,c.height).data;
  return data[3]===0&&data.some((v,i)=>i%4===3&&v>0);
 });
 expect(alpha).toBe(true);
 await page.evaluate(()=>{s.pets[0].hp=0;B.hp=120;B.max=120;B.petTurns[1].g=100;updateBattleUI();});
 await expect(page.locator('#stage-pet-slime')).toHaveAttribute('data-ko','true');
 await expect(page.locator('#petact-slime')).toBeDisabled();
 await page.locator('#petact-golem').click();await expect(page.locator('#stage-pet-golem img')).toHaveClass('motion-cast');await settled(page);
 expect(await page.evaluate(()=>[s.pets[1].mp,B.hp])).toEqual([16,107]);
});
