const { test, expect } = require('./fixtures.cjs');
const legacy = require('../fixtures/v16.3.json');
const KEY = 'starlight-demo-v4';
async function load(page, extra = {}) {
  await page.addInitScript(({ key, state }) => { if (!sessionStorage.getItem('fixture-loaded')) { localStorage.setItem(key, JSON.stringify(state)); sessionStorage.setItem('fixture-loaded', '1'); } }, { key: KEY, state: { ...legacy, ...extra } });
  await page.goto('/');
  await expect(page.locator('#hudName')).toHaveText('별빛');
}
async function talk(page, zone, id) {
  // Fixture positioning isolates quest logic; navigation has a separate real-input test.
  await page.evaluate(({ zone, id }) => { setZone(zone, [480, 490]); interactObject(zones[zone].objects.find(o => o.id === id)); }, { zone, id });
}
async function win(page, zone, id) {
  await talk(page, zone, id);
  for (let i = 0; i < 20 && await page.locator('#battle').isVisible(); i++) {
    await expect(page.locator('[data-act="attack"]')).toBeEnabled({ timeout: 8000 });
    await page.locator('[data-act="attack"]').click();
    await expect.poll(() => page.evaluate(() => !B || !B.resolving)).toBeTruthy();
  }
  await expect(page.locator('#battle')).toBeHidden();
}
test('신규 게임 속성 선택 · 실제 안내 이동 · 저장 후 재접속', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await page.getByRole('button', { name: '🔥 불꽃', exact: true }).click();
  await page.locator('#guideHud').click();
  await expect(page.locator('#mt')).toHaveText('교장 루멘');
  await page.getByRole('button', { name: '입학 시험을 받겠습니다', exact: true }).click();
  await page.locator('#guideHud').click();
  await expect(page.locator('#hudZone')).toHaveText('마법 교실', { timeout: 15000 });
  await page.locator('#guideHud').click();
  await expect(page.locator('#mt')).toHaveText('엘라 선생님', { timeout: 10000 });
  await page.getByRole('button', { name: '기본 마법 배우기 (20점)', exact: true }).click();
  await page.reload();
  await expect(page.locator('#hudQuestTitle')).toHaveText('별빛 숲의 시험');
  expect(errors).toEqual([]);
});
test('V16.3 저장 호환 · 기존 필드 보존', async ({ page }) => {
  await load(page);
  const state = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), KEY);
  for (const key of Object.keys(legacy)) {
    if(key==='pets'){for(const [i,pet]of legacy.pets.entries())expect(state.pets[i]).toMatchObject(pet);}
    else expect(state[key]).toEqual(legacy[key]);
  }
  expect(state.pets[0]).toMatchObject({hp:66,mp:26,evolution:0,bond:0});
  await page.reload();
  await expect(page.locator('#hudZone')).toHaveText('마법 도서관');
});
test('10개 지역 이미지 · Canvas · 출입구 · 미니맵', async ({ page }) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await load(page, { quest: 13 });
  for (const zone of ['school','class','forest','cave','village','shoproom','petroom','library','archive','infirmary']) {
    await page.evaluate(zone => { setZone(zone, [480,490]); drawScene(); }, zone);
    await expect.poll(() => page.evaluate(() => !!art[s.zone]?.naturalWidth)).toBeTruthy();
    const info = await page.evaluate(() => {
      drawScene(); return { width: canvas.width, height: canvas.height, name: zones[s.zone].name,
        doors: zones[s.zone].objects.filter(o => o.type === 'door').every(o => !!zones[o.to]),
        minimap: getComputedStyle(document.querySelector('.mini-map-box')).backgroundImage };
    });
    expect(info.width).toBe(1920); expect(info.height).toBe(1160); expect(info.doors).toBe(true);
    expect(info.minimap).toContain('url('); await expect(page.locator('#hudZone')).toHaveText(info.name);
  }
  expect(errors).toEqual([]);
});
test('잠긴 출입구 · 지도 안내 · WASD와 클릭 좌표', async ({ page }) => {
  await load(page, { quest: 0, zone: 'school', px: 460, py: 470 });
  await page.evaluate(() => handleDoor(zones.school.objects.find(o => o.id === 'forest')));
  await expect(page.locator('#hudZone')).toHaveText('마법학교 중앙 정원');
  await page.keyboard.down('d'); await page.waitForTimeout(250); await page.keyboard.up('d');
  expect(await page.evaluate(() => s.px)).toBeGreaterThan(470);
  await page.locator('#hudMapBtn').click();
  await expect(page.locator('.world-view button', { hasText: '별빛 숲' })).toBeDisabled();
  await page.locator('.world-view button', { hasText: '별빛 마을' }).click();
  await expect(page.locator('#hudZone')).toHaveText('별빛 마을', { timeout: 15000 });
});
test('상점 구매 · 장비 착용과 판매 · 물약 · 펫 동행', async ({ page }) => {
  await load(page, { zone:'shoproom', gear:[], equipped:{}, pets:[], pin:200 });
  await talk(page, 'shoproom', 'shop');
  const wand = page.locator('.gear-card').filter({ hasText:'별빛 지팡이' });
  await wand.getByRole('button', { name:'35핀 구매', exact:true }).click();
  await wand.getByRole('button', { name:'착용', exact:true }).click();
  expect(await page.evaluate(() => gearStats().magic)).toBe(8);
  await wand.getByRole('button', { name:'17핀 판매', exact:true }).click();
  expect(await page.evaluate(() => s.equipped)).toEqual({});
  await page.getByRole('button', { name:'닫기', exact:true }).click();
  await page.locator('#petBtn').click();
  await page.locator('.pet-card').filter({ hasText:'이끼콩' }).getByRole('button',{name:'입양하기',exact:true}).click();
  await page.locator('.pet-card').filter({ hasText:'수정돌이' }).getByRole('button',{name:'입양하기',exact:true}).click();
  expect(await page.evaluate(() => activePets().length)).toBe(2);
  await page.getByRole('button', { name:'닫기', exact:true }).click();
  await talk(page, 'infirmary', 'nurse');
  await page.getByRole('button', { name:'무료 전체 회복', exact:true }).click();
  expect(await page.evaluate(() => [s.hp,s.mp])).toEqual([100,50]);
  await page.evaluate(() => { s.hp=40;s.mp=10; recoveryTick162(5); });
  expect(await page.evaluate(() => [s.hp,s.mp])).toEqual([43,12]);
});
test('에피소드 1 전투 · 성장 · 퀘스트 · 고급 마법', async ({ page }) => {
  test.setTimeout(120000);
  await load(page, { quest:2, zone:'forest', level:1, spells:['basic'], kills:0, defeated:[], boss:false, hp:100, mp:50 });
  for (const id of ['slime1','slime2','slime3']) await win(page, 'forest', id);
  expect(await page.evaluate(() => [s.quest,s.kills,s.level])).toEqual([3,3,2]);
  await talk(page,'forest','guardian');
  await page.getByRole('button',{name:'동굴 조사 임무 받기',exact:true}).click();
  await win(page,'cave','boss');
  await talk(page,'school','principal');
  await page.getByRole('button',{name:'시험 완료!',exact:true}).click();
  await talk(page,'class','teacher');
  await page.getByRole('button',{name:'고급 마법 배우기 (25점)',exact:true}).click();
  expect(await page.evaluate(() => s.quest)).toBe(7);
});
test('숲 시험 완료 시 기존 레벨을 낮추지 않음', async ({ page }) => {
  await load(page, { quest:2, zone:'forest', level:4, xp:0, spells:['basic'], kills:2, defeated:['slime1','slime2'], boss:false, hp:100, mp:50 });
  await win(page, 'forest', 'slime3');
  expect(await page.evaluate(() => [s.quest,s.kills,s.level])).toEqual([3,3,4]);
  await page.reload();
  expect(await page.evaluate(() => s.level)).toBe(4);
});
test('에피소드 2 단서 · 오답과 정답 · 파수꾼 · 달빛 마법', async ({ page }) => {
  test.setTimeout(120000);
  await load(page, { quest:7, zone:'school', hp:100, mp:50 });
  await talk(page,'school','principal'); await page.getByRole('button',{name:'새 임무 수락',exact:true}).click();
  await talk(page,'library','librarian'); await page.getByRole('button',{name:'조사 시작',exact:true}).click();
  for(const id of ['clueStar','clueMoon','clueSun']) {
    await talk(page,'library',id); await page.getByRole('button',{name:'기록하기',exact:true}).click();
  }
  await talk(page,'library','seal'); await page.getByRole('button',{name:'달 → 별 → 태양',exact:true}).click();
  expect(await page.evaluate(() => s.quest)).toBe(10);
  await talk(page,'library','seal'); await page.getByRole('button',{name:'별 → 달 → 태양',exact:true}).click();
  await win(page,'archive','archiveBoss');
  await talk(page,'library','librarian'); await page.getByRole('button',{name:'마법 배우고 완료',exact:true}).click();
  expect(await page.evaluate(() => s.spells)).toEqual(['basic','advanced','lunar']);
  await expect(page.locator('#guideHud')).toBeDisabled();
  await page.reload(); expect(await page.evaluate(() => s.quest)).toBe(13);
});
