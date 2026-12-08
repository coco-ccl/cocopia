const {test,expect}=require('./fixtures.cjs');
for(const size of [{width:1440,height:1000},{width:360,height:640},{width:390,height:844}]){
 test(`신규 안내와 대화 후 이동 ${size.width}`,async({browser})=>{
  const mobile=size.width<500;
  const context=await browser.newContext({viewport:size,hasTouch:mobile,isMobile:mobile});
  const page=await context.newPage();
  await page.goto('/');
  const activate=async locator=>mobile?locator.tap():locator.click();
  await activate(page.locator('#ma button').first());
  await expect(page.locator('#guideHud')).toBeVisible();
  await expect(page.locator('#hudQuestDesc')).not.toBeEmpty();
  if(mobile) await activate(page.locator('#guideHud'));
  else { await page.keyboard.press('Tab'); await expect(page.locator('#guideHud')).toBeFocused(); await page.keyboard.press('Enter'); }
  await expect(page.locator('#modal')).toBeVisible({timeout:20000});
  await expect(page.locator('#mt')).toContainText('루멘');
  await expect(page.locator('#ma button').first()).toBeFocused();
  await activate(page.locator('#ma button').first());
  await expect(page.locator('#modal')).toBeHidden();
  const before=await page.evaluate(()=>({x:s.px,y:s.py}));
  if(mobile){const box=await page.locator('#field').boundingBox();await page.touchscreen.tap(box.x+box.width*.55,box.y+box.height*.8);}
  else {await page.keyboard.down('ArrowDown');await page.waitForTimeout(500);await page.keyboard.up('ArrowDown');}
  await expect.poll(async()=>page.evaluate(({x,y})=>Math.hypot(s.px-x,s.py-y),before),{timeout:4000}).toBeGreaterThan(2);
  await context.close();
 });
}
test('긴 대사는 스크롤하고 대화 안에서 초점을 순환한다',async({page})=>{
 await page.setViewportSize({width:360,height:640});
 await page.goto('/');
 await page.locator('#ma button').first().click();
 await page.evaluate(()=>showDialog('긴 대사','별빛 이야기 '.repeat(300),[['계속',closeDialog],['닫기',closeDialog]],'principal'));
 const dialog=page.locator('#modal .dialog');
 expect(await dialog.evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true);
 await dialog.hover(); await page.mouse.wheel(0,350);
 await expect.poll(()=>dialog.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
 await page.keyboard.press('Shift+Tab');
 await expect(page.locator('#ma button').last()).toBeFocused();
 await page.keyboard.press('Tab');
 await expect(page.locator('#ma button').first()).toBeFocused();
 await page.locator('#ma button').first().click();
 await expect(page.locator('#field')).toBeFocused();
});
