const {test,expect}=require('./fixtures.cjs');const legacy=require('../fixtures/v16.3.json');
async function setup(page,extra={}){
 await page.addInitScript(state=>{if(!sessionStorage.getItem('lesson-seeded')){localStorage.setItem('starlight-demo-v4',JSON.stringify(state));sessionStorage.setItem('lesson-seeded','1');}},{...legacy,zone:'class',px:480,py:390,quest:2,hp:100,mp:50,pets:[],gear:[],equipped:{},spells:['basic'],selectedSpell:'basic',...extra});
 await page.goto('/');
}
async function teacher(page){await page.evaluate(()=>interactObject(zones.class.objects.find(o=>o.id==='teacher')));}
async function runes(page){for(const id of ['focus','gather','release'])await page.locator(`[data-rune="${id}"]`).click();}
async function begin(page){await teacher(page);await page.getByRole('button',{name:'수업 시작',exact:true}).click();await runes(page);}
async function settled(page){await expect.poll(()=>page.evaluate(()=>!B||(!B.resolving&&!B.windup))).toBeTruthy();}
async function fight(page,spellFirst=false){
 let first=true;
 for(let i=0;i<8&&await page.locator('#battle').isVisible();i++){
  const command=first&&spellFirst?'spell':'attack';first=false;
  await expect(page.locator(`[data-act="${command}"]`)).toBeEnabled({timeout:8000});
  await page.locator(`[data-act="${command}"]`).click();await settled(page);
 }
 await expect(page.locator('#battle')).toBeHidden();
}
test('기존 기본/고급 마법 수업 우선 · 선택 수업 잠금과 기록',async({page})=>{
 await setup(page,{quest:1,spells:[],good:50});await teacher(page);
 await expect(page.getByRole('button',{name:'기본 마법 배우기 (20점)',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'기본 마법 배우기 (20점)',exact:true}).click();
 await teacher(page);await expect(page.locator('#mt')).toHaveText('엘라의 마법 수업');await page.getByRole('button',{name:'나중에',exact:true}).click();
 await page.evaluate(()=>{s.quest=6;save();});await teacher(page);
 await page.getByRole('button',{name:'고급 마법 배우기 (25점)',exact:true}).click();
 expect(await page.evaluate(()=>[s.quest,s.good,s.spells])).toEqual([7,5,['basic','advanced']]);
 await page.locator('#hudMagicBtn').click();await page.getByRole('button',{name:'마법 수업 기록',exact:true}).click();
 await expect(page.locator('#md')).toContainText('아직 시작하지 않았어요');
});
test('룬 오답·부분 진행 재접속 · 실제 기본 마법 실습 · 수료 저장과 보상 불변',async({page})=>{
 await setup(page);const before=await page.evaluate(()=>[s.quest,s.pin,s.xp,s.good,s.potions,s.pets]);
 await teacher(page);await page.getByRole('button',{name:'수업 시작',exact:true}).click();
 await page.locator('[data-rune="gather"]').click();await expect(page.locator('.lesson-progress')).toContainText('실수 1회');
 await page.locator('[data-rune="focus"]').click();await page.reload();await teacher(page);
 await page.getByRole('button',{name:'수업 이어하기',exact:true}).click();await expect(page.locator('.lesson-progress')).toContainText('1/3');
 await page.screenshot({path:'test-results/lesson-runes-desktop.png',fullPage:true});
 await page.locator('[data-rune="gather"]').click();await page.locator('[data-rune="release"]').click();
 await page.getByRole('button',{name:'실습 시작',exact:true}).click();
 await expect(page.locator('#battleLocation')).toContainText('마법 교실');await expect(page.locator('#battle')).toHaveAttribute('data-art-ready','true');
 await expect.poll(()=>page.locator('#battle').evaluate(n=>getComputedStyle(n,'::before').backgroundImage)).toContain('/class.webp');
 await page.screenshot({path:'test-results/lesson-practice-desktop.png',fullPage:true});
 await fight(page,true);await expect(page.locator('#mt')).toHaveText('첫 수업 수료!');
 expect(await page.evaluate(()=>[s.quest,s.pin,s.xp,s.good,s.potions,s.pets])).toEqual(before);
 expect(await page.evaluate(()=>runeLesson())).toMatchObject({phase:'complete',bestMistakes:1,mistakes:1});
 expect(await page.evaluate(()=>s.mp)).toBe(42);
 await page.getByRole('button',{name:'교실로 돌아가기',exact:true}).click();await page.reload();
 await page.locator('#hudMagicBtn').click();await page.getByRole('button',{name:'마법 수업 기록',exact:true}).click();
 await expect(page.locator('#md')).toContainText('수료 인장');await expect(page.locator('#md')).toContainText('최소 룬 실수 1회');
 await page.evaluate(()=>{runeLesson().future=42;save();});
 await page.getByRole('button',{name:'엘라 선생님 수업',exact:true}).click();await page.getByRole('button',{name:'다시 연습',exact:true}).click();
 expect(await page.evaluate(()=>runeLesson())).toMatchObject({phase:'runes',step:0,mistakes:0,bestMistakes:1,future:42});
 await runes(page);await page.getByRole('button',{name:'실습 시작',exact:true}).click();await expect(page.locator('#runeCast')).toBeVisible();
});
test('지팡이만 승리하면 미수료 · 실습 도망/패배 후 재시도 · MP 부족 시작 차단',async({page})=>{
 await setup(page);await begin(page);await page.getByRole('button',{name:'실습 시작',exact:true}).click();
 await fight(page,false);await expect(page.locator('#md')).toContainText('기본 마법도 한 번');expect(await page.evaluate(()=>runeLesson().phase)).toBe('practice');
 await page.getByRole('button',{name:'실습 시작',exact:true}).click();await expect(page.locator('[data-act="flee"]')).toBeEnabled();await page.locator('[data-act="flee"]').click();
 await expect(page.locator('#md')).toContainText('이어서 도전');await page.getByRole('button',{name:'실습 시작',exact:true}).click();
 // Boundary fixture makes the next real enemy hit lethal; completion still uses normal combat flow.
 await page.evaluate(()=>{s.hp=1;B.eg=100;updateBattleUI();});await expect(page.locator('#battle')).toBeHidden({timeout:8000});
 await expect(page.locator('#md')).toContainText('회복한 뒤');expect(await page.evaluate(()=>[s.hp,runeLesson().phase])).toEqual([0,'practice']);
 await expect(page.getByRole('button',{name:'실습 시작',exact:true})).toBeDisabled();
 await page.getByRole('button',{name:'나중에 이어하기',exact:true}).click();await page.evaluate(()=>{s.hp=100;s.mp=7;save();});await page.reload();await teacher(page);
 await page.getByRole('button',{name:'수업 이어하기',exact:true}).click();await expect(page.getByRole('button',{name:'실습 시작',exact:true})).toBeDisabled();
});
test('모바일 룬/실습 안내 · 키보드 초점·나가기 · 다른 메뉴에 수업 UI가 남지 않음',async({page})=>{
 await page.setViewportSize({width:360,height:640});await setup(page);await teacher(page);await page.getByRole('button',{name:'수업 시작',exact:true}).click();
 for(const id of ['focus','gather','release'])await expect(page.locator(`[data-rune="${id}"]`)).toBeInViewport();
 const rect=await page.locator('#modal .dialog').boundingBox();expect(rect.x).toBeGreaterThanOrEqual(0);expect(rect.y).toBeGreaterThanOrEqual(0);expect(rect.y+rect.height).toBeLessThanOrEqual(640);
 await page.screenshot({path:'test-results/lesson-runes-mobile.png',fullPage:true});
 await page.locator('[data-rune="focus"]').focus();await page.keyboard.press('Enter');await expect(page.locator('.lesson-progress')).toContainText('1/3');
 await page.locator('#ma button').focus();await page.keyboard.press('Tab');await expect(page.locator('[data-rune="release"]')).toBeFocused();
 await page.keyboard.press('Escape');await expect(page.locator('#modal')).toBeHidden();
 await page.locator('#hudMagicBtn').click();await expect(page.locator('#lessonBoard')).toHaveCount(0);await expect(page.locator('#modal')).not.toHaveClass(/lesson-dialog/);
 await page.getByRole('button',{name:'닫기',exact:true}).click();await teacher(page);await page.getByRole('button',{name:'수업 이어하기',exact:true}).click();
 await page.locator('[data-rune="gather"]').click();await page.locator('[data-rune="release"]').click();await expect(page.getByRole('button',{name:'실습 시작',exact:true})).toBeInViewport();
});
test('실습 도중 재접속은 자원과 준비 단계를 유지하고 새 전투에서 다시 판정',async({page})=>{
 await setup(page);await begin(page);await page.getByRole('button',{name:'실습 시작',exact:true}).click();
 await expect(page.locator('[data-act="spell"]')).toBeEnabled();await page.locator('[data-act="spell"]').click();await settled(page);
 expect(await page.evaluate(()=>[s.mp,!!B.lessonBasic,runeLesson().phase])).toEqual([42,true,'practice']);
 await page.reload();expect(await page.evaluate(()=>[s.mp,B,runeLesson().phase])).toEqual([42,null,'practice']);
 await teacher(page);await page.getByRole('button',{name:'수업 이어하기',exact:true}).click();await page.getByRole('button',{name:'실습 시작',exact:true}).click();
 expect(await page.evaluate(()=>[B.hp,!!B.lessonBasic])).toEqual([42,false]);
 await fight(page,true);expect(await page.evaluate(()=>[s.mp,runeLesson().phase,runeLesson().bestMistakes])).toEqual([34,'complete',0]);
});
