const {test,expect}=require('./fixtures.cjs');const legacy=require('../fixtures/v16.3.json');
const completed={runeBasics:{phase:'complete',step:3,mistakes:0,bestMistakes:0}};
async function setup(page,extra={}){
 await page.addInitScript(state=>{if(!sessionStorage.getItem('rune-seeded')){localStorage.setItem('starlight-demo-v4',JSON.stringify(state));sessionStorage.setItem('rune-seeded','1');}},{...legacy,zone:'cave',element:'fire',hp:100,mp:50,level:2,pets:[],gear:[],equipped:{},spells:['basic','advanced','lunar'],lessons:completed,...extra});
 await page.goto('/');await page.evaluate(()=>startBattle({id:'boss',name:'문양 연습 골렘',boss:true,training:true}));
 await expect(page.locator('#battle')).toHaveAttribute('data-art-ready','true');await expect(page.locator('#battle')).toHaveAttribute('data-book-ready','true');await expect(page.locator('.battle-enter')).toHaveCount(0);
 await page.clock.install({time:new Date('2026-11-28T00:00:00Z')});await page.clock.pauseAt(new Date('2026-11-28T00:00:01Z'));
 await page.evaluate(()=>{last=performance.now();B.pg=100;B.eg=0;updateBattleUI();});
}
async function connect(page){for(const id of ['focus','gather','release'])await page.locator(`[data-combat-rune="${id}"]`).click();}
test('미수료는 전투 강화 잠김 · 수료 후 반복 수업 중에도 해금 유지',async({page})=>{
 await setup(page,{lessons:{runeBasics:{phase:'practice',step:3,mistakes:0,bestMistakes:null}}});
 await expect(page.locator('#runeCast')).toBeHidden();await page.keyboard.press('4');await expect(page.locator('#combatRunes')).toBeHidden();
 await page.evaluate(()=>{s.lessons.runeBasics={phase:'runes',step:1,mistakes:0,bestMistakes:0};updateBattleUI();});
 await expect(page.locator('#runeCast')).toBeEnabled();await page.locator('#runeCast').click();await expect(page.locator('#combatRunes')).toBeVisible();
});
test('실제 문양 조합 · 강화 기본 마법 48 피해 · MP8 1회 · 원래 마법과 분리',async({page})=>{
 await setup(page);await page.locator('[data-spell="lunar"]').click();await page.screenshot({path:'test-results/rune-combat-idle.png',fullPage:true});await page.keyboard.press('4');
 await expect(page.locator('#runeStep')).toHaveText('연결 0/3 · 적의 공격에 끊겨요');
 await page.keyboard.press('j');await page.keyboard.press('k');
 await page.screenshot({path:'test-results/rune-combat-desktop.png',fullPage:true});
 await page.keyboard.press('l');await expect(page.locator('.rune-chain')).toBeVisible();
 await page.evaluate(()=>{chooseCombatRune('release');chooseCombatRune('release');});await page.clock.runFor(1000);
 expect(await page.evaluate(()=>[B.hp,s.mp,s.selectedSpell,B.runeInput])).toEqual([72,42,'basic',null]);
 expect(await page.evaluate(()=>!!B.enemyStatus.burn)).toBe(true);
 await page.evaluate(()=>{B.pg=100;updateBattleUI();});await page.locator('[data-act="spell"]').click();await page.clock.runFor(1000);
 // Ordinary basic magic remains 40 direct damage; no powered token survives.
 expect(await page.evaluate(()=>[B.hp,s.mp])).toEqual([32,34]);
});
test('오답·취소·마나 부족·빙결은 MP와 게이지를 추가 소모하지 않음',async({page})=>{
 await setup(page);await page.locator('#runeCast').click();await page.locator('[data-combat-rune="gather"]').click();
 await expect(page.locator('#bl')).toContainText('순서가 흐트러');expect(await page.evaluate(()=>[s.mp,B.pg,B.runeInput])).toEqual([50,100,null]);
 await page.locator('#runeCast').click();await page.keyboard.press('Escape');await expect(page.locator('#runeCast')).toBeFocused();
 await page.locator('#runeCast').click();await page.evaluate(()=>{s.mp=7;updateBattleUI();});await expect(page.locator('#combatRunes')).toBeHidden();await expect(page.locator('#runeCast')).toBeDisabled();
 await page.evaluate(()=>{s.mp=50;B.playerStatus.freeze={remaining:1.5,elapsed:0};updateBattleUI();});await expect(page.locator('#runeCast')).toBeDisabled();
 expect(await page.evaluate(()=>[s.mp,B.pg])).toEqual([50,100]);
});
test('문양 중 적 게이지 진행 · 실제 피격은 연결 중단 · 타이밍 방어로 전환 가능',async({page})=>{
 await setup(page);await page.locator('#runeCast').click();await page.locator('[data-combat-rune="focus"]').click();
 expect(await page.evaluate(()=>{const before=B.eg;advanceBattle(1);return B.eg-before;})).toBe(30);
 await page.evaluate(()=>{B.eg=100;advanceBattle(0);});await expect(page.locator('#combatRunes')).toBeHidden();await expect(page.locator('#battle')).toBeFocused();await page.clock.runFor(700);
 expect(await page.evaluate(()=>[s.mp,s.hp,B.runeInput])).toEqual([50,81,null]);
 await page.evaluate(()=>{B.pg=100;B.eg=100;B.turns=2;advanceBattle(0);});await page.locator('#runeCast').click();await page.evaluate(()=>advanceBattle(.9));
 await page.locator('[data-act="guard"]').click();expect(await page.evaluate(()=>[B.runeInput,B.guardPerfect,s.mp])).toEqual([null,true,50]);
});
test('일반 명령·예약·동료 행동은 문양 입력을 정리하며 기존 자원/위력 유지',async({page})=>{
 await setup(page,{pets:legacy.pets});await page.locator('[data-spell="lunar"]').click();await page.locator('#runeCast').click();
 await page.keyboard.press('2');await page.clock.runFor(1000);expect(await page.evaluate(()=>[B.hp,s.mp,B.runeInput])).toEqual([60,42,null]);
 await page.evaluate(()=>{B.pg=100;updateBattleUI();});await page.locator('#runeCast').click();await page.locator('#queueAction').click();
 expect(await page.evaluate(()=>[B.runeInput,B.queued.kind])).toEqual([null,'spell']);await page.locator('#queueAction').click();
 await page.locator('#runeCast').click();await page.evaluate(()=>{B.petTurns[0].g=100;updateBattleUI();});await page.locator('#petbasic-slime').click();
 expect(await page.evaluate(()=>B.runeInput)).toBe(null);await page.clock.runFor(400);expect(await page.evaluate(()=>s.mp)).toBe(42);
});
test('작은 화면·태블릿·모션 줄이기에서 강화 버튼/문양/취소/방어 조작',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await setup(page);
 for(const viewport of [{width:360,height:640},{width:390,height:844},{width:820,height:900}]){
  await page.setViewportSize(viewport);await page.locator('#runeCast').scrollIntoViewIfNeeded();await expect(page.locator('#runeCast')).toBeInViewport();
  if(viewport.width===390)await page.screenshot({path:'test-results/rune-combat-idle-mobile.png',fullPage:true});
  await page.locator('#runeCast').click();
  for(const id of ['focus','gather','release']){const button=page.locator(`[data-combat-rune="${id}"]`);await expect(button).toBeInViewport();const r=await button.boundingBox();expect(r.width).toBeGreaterThanOrEqual(44);expect(r.height).toBeGreaterThanOrEqual(44);}
  await expect(page.locator('#cancelRunes')).toBeInViewport();await expect(page.locator('[data-act="guard"]')).toBeInViewport();
  if(viewport.width===390)await page.screenshot({path:'test-results/rune-combat-mobile.png',fullPage:true});
  await page.locator('#cancelRunes').click();
 }
 await page.locator('#runeCast').click();await connect(page);await page.clock.runFor(1000);expect(await page.evaluate(()=>s.mp)).toBe(42);
});
test('재접속/새 전투에 입력·강화가 남지 않으며 오프라인 빌드도 실제 발동',async({page})=>{
 await setup(page);await page.locator('#runeCast').click();await page.keyboard.press('j');await page.evaluate(()=>save());
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('starlight-demo-v4')).runeInput)).toBeUndefined();
 await page.reload();expect(await page.evaluate(()=>[B,LessonRules.unlocked(s)])).toEqual([null,true]);
 const external=[];await page.route('**/*',route=>{const url=route.request().url();if(url.startsWith('http')&&!url.endsWith('/dist/index.html')){external.push(url);return route.abort();}return route.continue();});
 await page.goto('/dist/index.html');await page.evaluate(()=>{startBattle({id:'boss',name:'오프라인 골렘',boss:true,training:true});B.pg=100;updateBattleUI();});
 await expect(page.locator('#combatRunes')).toBeHidden();await page.locator('#runeCast').click();await connect(page);await page.clock.runFor(1000);
 expect(await page.evaluate(()=>[s.mp,B.hp])).toEqual([42,72]);expect(external).toEqual([]);
});
