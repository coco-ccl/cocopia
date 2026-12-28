const { test, expect }=require('./fixtures.cjs');
const legacy=require('../fixtures/v16.3.json');
async function setup(page, extra={}){
 await page.addInitScript(state=>{if(!sessionStorage.getItem('seed')){localStorage.setItem('starlight-demo-v4',JSON.stringify(state));sessionStorage.setItem('seed','1');}}, {...legacy,zone:'forest',spells:['basic','advanced','lunar'],hp:100,mp:50,...extra});
 await page.goto('/');await expect(page.locator('#hudName')).toHaveText('별빛');
}
async function battle(page, enemy='boss'){
 await page.evaluate(enemy=>startBattle(enemy==='boss'?zones.cave.objects.find(o=>o.id==='boss'):zones.forest.objects.find(o=>o.id===enemy)),enemy);
}
async function ready(page){await page.evaluate(()=>{B.pg=100;B.eg=0;updateBattleUI();});}
async function settled(page){await expect.poll(()=>page.evaluate(()=>!B||(!B.resolving&&!B.windup))).toBeTruthy();}
test('습득한 마법 모두 선택 · 각각 MP 8 · 고유 효과 · 재접속 선택 유지',async({page})=>{
 await setup(page);await battle(page);
 // Keep a durable target so all three effects can be inspected in one battle.
 await page.evaluate(()=>{B.hp=999;B.max=999;});
 for(const id of ['basic','advanced','lunar']){
  await ready(page);await page.locator(`[data-spell="${id}"]`).click();
  const before=await page.evaluate(()=>s.mp);
  await page.locator('[data-act="spell"]').click();
  await expect(page.locator('.spell-stage')).toBeVisible();
  expect(await page.locator('.spell-stage').evaluate(el=>getComputedStyle(el,'::before').backgroundImage)).toMatch(/-(?:study|tier1)\.png/);
  expect(await page.evaluate(()=>s.mp)).toBe(before-8);
  await settled(page);
 }
 await ready(page);await page.locator('[data-act="flee"]').click();
 await page.reload();expect(await page.evaluate(()=>s.selectedSpell)).toBe('lunar');
});
test('미습득 마법 숨김 · MP 부족 · 중복 클릭 및 잘못된 명령은 자원 미차감',async({page})=>{
 await setup(page,{level:1,spells:['basic'],mp:7});await battle(page);await ready(page);
 await expect(page.locator('[data-spell]')).toHaveCount(1);
 await expect(page.locator('[data-act="spell"]')).toBeDisabled();
 expect(await page.evaluate(()=>{playerAction('spell');playerAction('unknown');return[s.mp,B.pg];})).toEqual([7,100]);
 await page.evaluate(()=>{s.mp=50;playerAction('spell');playerAction('spell');});
 expect(await page.evaluate(()=>s.mp)).toBe(42);await settled(page);
});
for(const [element,status]of[['fire','burn'],['ice','freeze'],['earth','poison']]){
 test(`${element} 기본 마법 상태 이상 적용`,async({page})=>{
  await setup(page,{element,level:1,spells:['basic']});await battle(page);await ready(page);
  await page.locator('[data-act="spell"]').click();await settled(page);
  expect(await page.evaluate(status=>!!B.enemyStatus[status],status)).toBe(true);
  await expect(page.locator('#combatStatus')).not.toContainText('상대: 없음');
 });
}
test('몬스터 패턴 예고 · 방어가 특수 공격과 상태 이상 차단',async({page})=>{
 await setup(page);await battle(page,'slime1');
 await page.evaluate(()=>{B.turns=2;B.pg=100;B.eg=0;updateBattleUI();});
 await expect(page.locator('#enemyIntent')).toContainText('독성 방울');
 await page.locator('[data-act="guard"]').click();
 await page.evaluate(()=>{B.eg=100;advanceBattle(0);});await settled(page);
 expect(await page.evaluate(()=>[s.hp,Object.keys(B.playerStatus).length,B.guard])).toEqual([97,0,false]);
 await page.evaluate(()=>{B.turns=2;B.eg=100;advanceBattle(0);});await settled(page);
 expect(await page.evaluate(()=>!!B.playerStatus.poison)).toBe(true);
});
test('도망 뒤 이전 시전 콜백이 새 전투를 훼손하지 않음 · 패배 회복',async({page})=>{
 await setup(page);await battle(page);await ready(page);
 await page.locator('[data-act="spell"]').click();
 await page.evaluate(()=>{B.resolving=false;B.pg=100;playerAction('flee');startBattle(zones.forest.objects.find(o=>o.id==='slime1'));});
 await page.waitForTimeout(1100);expect(await page.evaluate(()=>B.hp)).toBe(42);
 await page.evaluate(()=>{s.hp=1;B.eg=100;advanceBattle(0);});
 await expect(page.locator('#battle')).toBeHidden();
 expect(await page.evaluate(()=>[s.hp,s.mp,s.zone])).toEqual([100,50,'school']);
});
test('펫 독립 게이지 · 스킬 피해와 경험치',async({page})=>{
 await setup(page);await battle(page,'slime1');
 const xp=await page.evaluate(()=>s.pets[0].xp);
 await page.evaluate(()=>{B.hp=1;B.petTurns[0].g=100;updateBattleUI();});
 await page.locator('#petact-slime').click();await expect(page.locator('#battle')).toBeHidden();
 expect(await page.evaluate(()=>s.pets[0].xp)).toBe(xp+15);
});
test('연습 몬스터 새 에셋 · 퀘스트와 보상 불변',async({page})=>{
 await setup(page,{zone:'school'});await page.locator('#hudMagicBtn').click();
 await page.getByRole('button',{name:'서리 슬라임 연습 (보상 없음)',exact:true}).click();
 await expect(page.locator('#ea img')).toHaveAttribute('src','./assets/monsters/frostSlime.png');
 const before=await page.evaluate(()=>[s.pin,s.xp,s.quest,s.pets[0].xp]);
 await page.evaluate(()=>{B.hp=1;B.pg=100;playerAction('attack');});
 await expect(page.locator('#battle')).toBeHidden();
 expect(await page.evaluate(()=>[s.pin,s.xp,s.quest,s.pets[0].xp])).toEqual(before);
});
test('V17 화면 스크린샷과 생성 에셋 alpha 검증',async({page})=>{
 await setup(page,{zone:'infirmary'});
 await expect.poll(()=>page.evaluate(()=>art.infirmary.complete&&sdSprites.nurse.complete)).toBeTruthy();
 await page.screenshot({path:'test-results/v17-infirmary.png',fullPage:true});
 const assets=await page.evaluate(async()=>{
  const paths=['./assets/sprites/nurse.png','./assets/portraits/nurse.png','./assets/monsters/frostSlime.png','./assets/items/wand.png'];
  const result=[];
  for(const path of paths){
   const im=new Image();im.src=path;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
   const ctx=c.getContext('2d');ctx.drawImage(im,0,0);const pixels=ctx.getImageData(0,0,c.width,c.height).data;
   result.push({path,transparent:pixels[3]===0,visible:pixels.some((v,i)=>i%4===3&&v>0)});
  }return result;
 });
 for(const asset of assets){expect(asset.transparent,asset.path).toBe(true);expect(asset.visible).toBe(true);}
 await page.evaluate(()=>{setZone('school',[480,470]);});await page.screenshot({path:'test-results/v17-school.png',fullPage:true});
 await battle(page);await ready(page);
 await page.screenshot({path:'test-results/v17-combat.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:'test-results/v17-mobile.png',fullPage:true});
 await expect(page.locator('[data-act="attack"]')).toBeInViewport();
 await page.locator('#supportToggle').click();
 await expect(page.locator('[data-act="capture"]')).toBeInViewport();
 await page.locator('[data-act="attack"]').click();await settled(page);
 expect(await page.evaluate(()=>B.hp)).toBeLessThan(120);
});
test('오프라인 배포 HTML은 외부 에셋 요청 없이 실행',async({page})=>{
 const missing=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{const url=route.request().url();if(url.startsWith('http')&&!url.endsWith('/dist/index.html')){missing.push(url);return route.abort();}return route.continue();});
 await page.goto('/dist/index.html');
 await page.getByRole('button',{name:'🔥 불꽃',exact:true}).click();
 await expect(page.locator('#hudName')).toHaveText('신입생');
 const hudImages=await page.evaluate(()=>[getComputedStyle(document.querySelector('.quest-card'),'::before').backgroundImage,getComputedStyle(document.querySelector('#hudQuestBtn .icon')).backgroundImage]);
 expect(hudImages.every(image=>image.startsWith('url("data:image/png;base64,'))).toBe(true);
 await page.evaluate(()=>{setZone('infirmary',[480,490]);});
 await expect.poll(()=>page.evaluate(()=>art.infirmary.naturalWidth)).toBeGreaterThan(0);
 expect(missing).toEqual([]);expect(errors).toEqual([]);
});
