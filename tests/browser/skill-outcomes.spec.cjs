const {test,expect}=require('./fixtures.cjs');
const legacy=require('../fixtures/v16.3.json');

test('15개 속성 마법은 선택한 위력·MP와 550ms 명중을 지킨다',async({page})=>{
 test.setTimeout(120000);
 await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),{...legacy,zone:'forest',level:5,hp:100,mp:50,spells:['basic','advanced','lunar']});
 await page.goto('/');await page.clock.install({time:new Date('2026-12-01T00:00:00Z')});await page.clock.pauseAt(new Date('2026-12-01T00:00:01Z'));
 for(const element of ['fire','ice','earth']){
  await page.evaluate(element=>{if(B){B=null;$('battle').classList.add('hidden');}s.element=element;s.mp=50;startBattle({id:'boss',name:'검증 상대',boss:true,training:true});B.hp=9999;B.max=9999;},element);
  for(let tier=1;tier<=5;tier++){
   await page.evaluate(()=>{B.pg=100;B.eg=0;B.enemyStatus={};s.mp=50;updateBattleUI();});
   const choice=page.locator(`[data-spell="${tier===1?'basic':'element'+tier}"]`);await choice.scrollIntoViewIfNeeded();await choice.click();
   const before=await page.evaluate(()=>{const spell=selectedSpell();return {hp:B.hp,cost:spell.cost,damage:CombatRules.damage(spell,s,B.enemy,gearStats().magic),status:spell.status};});
   await page.locator('[data-act="spell"]').click();const stage=page.locator(`.spell-stage[data-kind="${element}"][data-tier="${tier}"]`);await expect(stage).toBeVisible();
   expect(await page.evaluate(()=>s.mp)).toBe(50-before.cost);await page.clock.runFor(549);expect(await page.evaluate(()=>B.hp)).toBe(before.hp);
   await page.clock.runFor(1);expect(await page.evaluate(()=>B.hp)).toBe(before.hp-before.damage);await expect(stage).toHaveAttribute('data-impact','true');
   if(before.status)expect(await page.evaluate(status=>!!B.enemyStatus[status],before.status)).toBe(true);
   await page.clock.runFor(500);expect(await page.evaluate(()=>B.resolving)).toBe(false);
  }
 }
});
