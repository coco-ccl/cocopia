const {test,expect}=require('./fixtures.cjs');
const legacy=require('../fixtures/v16.3.json');
test('기존 저장에서 남학생 선택 · 방향별 이동 · 전투 · 재접속',async({page})=>{
 await page.addInitScript(state=>{if(!sessionStorage.fixture){localStorage.setItem('starlight-demo-v4',JSON.stringify(state));sessionStorage.fixture='1';}},legacy);
 await page.goto('/');
 await page.locator('#hudResetBtn').click();
 await page.getByRole('button',{name:'외형 선택'}).click();
 await page.getByRole('button',{name:'남학생'}).click();
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('starlight-demo-v4')).appearance)).toBe('male');
 await expect(page.locator('#hudPortrait img')).toHaveAttribute('src',/student-male/);
 for(const key of ['ArrowLeft','ArrowUp','ArrowDown','ArrowRight']){await page.keyboard.down(key);await page.waitForTimeout(250);await page.keyboard.up(key);}
 await page.screenshot({path:'test-results/male-field.png'});
 await page.evaluate(()=>{startBattle({id:'slime',name:'슬라임'});});
 await expect(page.locator('#pa img')).toHaveAttribute('src',/student-male/);
 await page.screenshot({path:'test-results/male-battle.png'});
 await page.reload();
 await expect(page.locator('#hudPortrait img')).toHaveAttribute('src',/student-male/);
});
