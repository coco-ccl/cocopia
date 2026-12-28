const {test,expect}=require('./fixtures.cjs');
const legacy=require('../fixtures/v16.3.json');

test('세 속성의 다섯 단계가 각자 다른 효과를 사용한다',async({page})=>{
 await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),{...legacy,zone:'forest',level:5,hp:100,mp:50,spells:['basic','advanced','lunar']});
 await page.goto('/');
 const rows=await page.evaluate(()=>{
  const result=[];
  for(const element of ['fire','ice','earth']){
   s.element=element;startBattle({id:'boss',name:'단계 확인',boss:true,training:true});
   for(const spell of CombatRules.spells(s).filter(x=>x.tier)){
    const fx=playSpellEffect(spell),stage=fx.visualStage,image=getComputedStyle(stage,'::before').backgroundImage;
    result.push({element,tier:spell.tier,name:spell.name,image,flight:stage.dataset.flight});fx.remove();stage.remove();
   }
   B=null;$('battle').classList.add('hidden');
  }
  return result;
 });
 expect(rows).toHaveLength(15);
 for(const element of ['fire','ice','earth']){
  const group=rows.filter(x=>x.element===element);expect(group.map(x=>x.tier)).toEqual([1,2,3,4,5]);
  expect(new Set(group.map(x=>x.name)).size).toBe(5);
  for(const row of group)expect(row.image).toContain(row.tier===4?`${element}-study.png`:`${element}-tier${row.tier}.png`);
 }
});

test('단계 마법 시전과 선택 저장, 승리 경험치로 4단계 해금',async({page})=>{
 await page.addInitScript(state=>{if(!sessionStorage.getItem('skill-seeded')){localStorage.setItem('starlight-demo-v4',JSON.stringify(state));sessionStorage.setItem('skill-seeded','1');}},{...legacy,zone:'forest',element:'fire',level:3,xp:285,quest:13,hp:100,mp:50,spells:['basic','advanced','lunar']});
 await page.goto('/');await page.evaluate(()=>{startBattle(zones.forest.objects.find(x=>x.id==='slime1'));B.hp=999;B.max=999;B.pg=100;B.eg=0;updateBattleUI();});
 await expect(page.locator('[data-spell="element3"]')).toBeVisible();await page.locator('[data-spell="element3"]').click();
 await page.locator('[data-act="spell"]').click();await expect(page.locator('.spell-stage[data-kind="fire"][data-tier="3"]')).toBeVisible();
 expect(await page.evaluate(()=>s.mp)).toBe(38);await expect.poll(()=>page.evaluate(()=>B&&!B.resolving)).toBe(true);
 await page.evaluate(()=>{B.pg=100;updateBattleUI();});await page.locator('[data-act="flee"]').click();await page.reload();expect(await page.evaluate(()=>s.selectedSpell)).toBe('element3');
 await page.evaluate(()=>{startBattle(zones.forest.objects.find(x=>x.id==='slime1'));B.hp=1;B.pg=100;B.eg=0;updateBattleUI();});
 await page.locator('[data-act="attack"]').click();await expect(page.locator('#battle')).toBeHidden();expect(await page.evaluate(()=>[s.level,s.xp])).toEqual([4,300]);
 await page.evaluate(()=>startBattle(zones.forest.objects.find(x=>x.id==='slime1')));const unlocked=page.locator('[data-spell="element4"]');await unlocked.scrollIntoViewIfNeeded();await expect(unlocked).toBeVisible();
 const bounds=await page.evaluate(()=>{const list=$('spellChoices'),item=list.querySelector('[data-spell="element4"]'),a=list.getBoundingClientRect(),b=item.getBoundingClientRect();return {scrollable:list.scrollHeight>list.clientHeight,inside:b.top>=a.top-1&&b.bottom<=a.bottom+1};});expect(bounds).toEqual({scrollable:true,inside:true});
});

test('360 터치로 5단계 마법을 선택하고 시전한다',async({browser})=>{
 const context=await browser.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true,baseURL:'http://127.0.0.1:8000'}),page=await context.newPage();
 try{
  await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),{...legacy,zone:'forest',element:'ice',level:5,hp:100,mp:50,spells:['basic','advanced','lunar']});
  await page.goto('/');await page.evaluate(()=>{startBattle({id:'boss',name:'연습',boss:true,training:true});B.pg=100;B.eg=0;updateBattleUI();});
  const spell=page.locator('[data-spell="element5"]');await spell.scrollIntoViewIfNeeded();await spell.tap();await expect(spell).toHaveAttribute('aria-pressed','true');
  const cast=page.locator('[data-act="spell"]');await cast.scrollIntoViewIfNeeded();await cast.tap();
  await expect(page.locator('.spell-stage[data-kind="ice"][data-tier="5"]')).toBeVisible();expect(await page.evaluate(()=>s.mp)).toBe(34);
 }finally{await context.close();}
});
