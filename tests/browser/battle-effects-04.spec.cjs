const {test,expect}=require('./fixtures.cjs');const legacy=require('../fixtures/v16.3.json');
test('속성별 시전과 명중 프레임',async({page})=>{
 await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),{...legacy,zone:'forest',hp:100,mp:50,spells:['basic','advanced','lunar']});await page.goto('/');
 for(const [element,spell,kind] of [['fire','basic','fire'],['ice','basic','ice'],['earth','basic','earth'],['fire','advanced','advanced'],['fire','lunar','lunar']]){
  await page.evaluate(([el])=>{if(B){B=null;$('battle').classList.add('hidden');}s.element=el;s.mp=50;startBattle({id:'boss',name:'연출 연습',boss:true,training:true});B.pg=100;B.eg=0;updateBattleUI();},[element]);
  await expect(page.locator('#battle')).toHaveAttribute('data-art-ready','true');await expect(page.locator('#battle')).toHaveAttribute('data-book-ready','true');await expect(page.locator('.battle-enter')).toHaveCount(0);
  await page.locator(`[data-spell="${spell}"]`).click();const before=await page.evaluate(()=>B.hp);await page.locator('[data-act="spell"]').click();await expect(page.locator(`.spell-fx[data-kind="${kind}"]`)).toBeVisible();
  await page.waitForTimeout(200);await page.screenshot({path:`test-results/battle04-${kind}-shot.png`});await page.waitForTimeout(350);await expect.poll(()=>page.evaluate(()=>B.hp)).toBeLessThan(before);await page.screenshot({path:`test-results/battle04-${kind}-impact.png`});await page.waitForTimeout(500);
 }
});
