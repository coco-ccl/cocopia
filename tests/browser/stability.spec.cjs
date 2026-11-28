const {test,expect}=require('./fixtures.cjs');
test('저장 공간 접근이 차단돼도 신규 게임 플레이 가능',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage denied','SecurityError');}}));
 await page.goto('/');await page.getByRole('button',{name:'🔥 불꽃',exact:true}).click();
 await expect(page.locator('#hudName')).toHaveText('신입생');
 await expect(page.locator('#saveBadge')).toHaveText('저장 실패');
 await page.locator('#guideHud').click();await expect(page.locator('#mt')).toHaveText('교장 루멘');
});
