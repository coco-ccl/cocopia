const {test,expect}=require('./fixtures.cjs');const legacy=require('../fixtures/v16.3.json');
async function setup(page,extra={},roll){
 await page.addInitScript(({state,roll})=>{
  if(!sessionStorage.getItem('v18-seed')){localStorage.setItem('starlight-demo-v4',JSON.stringify(state));sessionStorage.setItem('v18-seed','1');}
  if(roll!==undefined)Math.random=()=>roll;
 },{state:{...legacy,quest:7,zone:'petroom',hp:100,mp:50,...extra},roll});
 await page.goto('/');await expect(page.locator('#hudName')).toHaveText('별빛');
}
async function begin(page,id='frostSlime'){
 await page.evaluate(id=>{setZone('forest',[650,450]);startBattle(zones.forest.objects.find(o=>o.id===id));},id);
}
async function ready(page){await page.evaluate(()=>{B.pg=100;B.eg=0;updateBattleUI();});}
async function settled(page){await expect.poll(()=>page.evaluate(()=>!B||(!B.resolving&&!B.windup))).toBeTruthy();}
const card=(page,id)=>page.locator(`.pet-card[data-pet-id="${id}"]`);
test('구 저장의 펫 기본값 · 새 저장의 기절/MP/진화 유지',async({page})=>{
 await setup(page);expect(await page.evaluate(()=>s.pets[0])).toMatchObject({id:'slime',xp:45,active:true,hp:66,mp:26,bond:0,evolution:0});
 await page.evaluate(()=>{Object.assign(s.pets[0],{hp:0,mp:0,bond:3,evolution:1});save();});
 await page.reload();expect(await page.evaluate(()=>s.pets[0])).toMatchObject({id:'slime',xp:45,active:true,hp:0,mp:0,bond:3,evolution:1});
});
test('먹이·친밀도·무료 치료·구매 · 중복 진화 차감 방지',async({page})=>{
 await setup(page,{pets:[{id:'slime',xp:60,active:true,hp:0,mp:0}],pin:100,petFood:3,captureSeals:0});
 await page.locator('#petBtn').click();
 await card(page,'slime').getByRole('button',{name:'먹이 주기',exact:true}).click();
 expect(await page.evaluate(()=>[s.petFood,s.pets[0].hp,s.pets[0].mp,s.pets[0].bond])).toEqual([2,20,8,1]);
 await page.getByRole('button',{name:'동료 전체 무료 치료',exact:true}).click();
 expect(await page.evaluate(()=>[s.pets[0].hp,s.pets[0].mp])).toEqual([72,28]);
 for(let i=0;i<2;i++)await card(page,'slime').getByRole('button',{name:'먹이 주기',exact:true}).click();
 await expect(card(page,'slime').getByRole('button',{name:'먹이 주기',exact:true})).toBeDisabled();
 await card(page,'slime').getByRole('button',{name:'진화 · 30핀',exact:true}).click();
 await expect(card(page,'slime')).toContainText('꽃빛콩');
 expect(await page.evaluate(()=>[s.pin,s.pets[0].evolution,s.pets[0].xp])).toEqual([70,1,60]);
 await page.evaluate(()=>petCareAction('evolve','slime'));expect(await page.evaluate(()=>s.pin)).toBe(70);
 await page.getByRole('button',{name:'먹이 구매 · 4핀',exact:true}).click();
 await page.getByRole('button',{name:'포획 부적 구매 · 6핀',exact:true}).click();
 expect(await page.evaluate(()=>[s.pin,s.petFood,s.captureSeals])).toEqual([60,1,1]);
 await page.reload();expect(await page.evaluate(()=>[s.pets[0].evolution,s.pets[0].bond,s.pets[0].xp])).toEqual([1,3,60]);
});
test('동행 2마리 제한 · 비동행 펫 전투 제외 · 센터 밖 치료/진화 차단',async({page})=>{
 await setup(page,{zone:'school',pets:[{id:'slime',xp:60,bond:3,active:true},{id:'golem',xp:0,active:true},{id:'frostSlime',xp:0,active:false}]});
 await page.locator('#petBtn').click();await expect(card(page,'frostSlime').getByRole('button',{name:'동행하기',exact:true})).toBeDisabled();
 await expect(card(page,'slime').getByRole('button',{name:'진화 · 30핀',exact:true})).toBeDisabled();
 await page.evaluate(()=>petCareAction('evolve','slime'));expect(await page.evaluate(()=>s.pets[0].evolution)).toBe(0);
 await card(page,'golem').getByRole('button',{name:'동행 해제',exact:true}).click();
 await card(page,'frostSlime').getByRole('button',{name:'동행하기',exact:true}).click();
 await page.getByRole('button',{name:'닫기',exact:true}).click();await begin(page);
 expect(await page.evaluate(()=>B.petTurns.map(p=>p.id))).toEqual(['slime','frostSlime']);
});
test('펫 HP 피해·기절 · MP 소모와 부족시 작은 공격',async({page})=>{
 await setup(page,{pets:[{id:'slime',xp:0,active:true,hp:1,mp:3},{id:'golem',xp:0,active:true,hp:80,mp:4}]});await begin(page);
 await page.evaluate(()=>{B.petTurns[1].g=100;updateBattleUI();});await page.locator('#petact-golem').click();await settled(page);
 expect(await page.evaluate(()=>s.pets[1].mp)).toBe(0);
 await page.evaluate(()=>{B.petTurns[1].g=100;updateBattleUI();});await expect(page.locator('#petact-golem')).toBeDisabled();
 await page.locator('#petbasic-golem').click();await settled(page);
 expect(await page.evaluate(()=>s.pets[1].mp)).toBe(0);
 await page.evaluate(()=>{B.eg=100;advanceBattle(0);});await settled(page);
 expect(await page.evaluate(()=>s.pets[0].hp)).toBe(0);await expect(page.locator('#petact-slime')).toBeDisabled();
 await expect(page.locator('#petstats-slime')).toContainText('기절');
 const xp=await page.evaluate(()=>s.pets[0].xp);
 await page.evaluate(()=>{B.hp=1;B.pg=100;playerAction('attack');});await expect(page.locator('#battle')).toBeHidden();
 expect(await page.evaluate(()=>s.pets[0].xp)).toBe(xp);
 await page.reload();expect(await page.evaluate(()=>s.pets[0].hp)).toBe(0);
});
test('야생 포획 성공 · 부적 1개 · 보상/퀘스트 불변 · 포획 상태 저장',async({page})=>{
 await setup(page,{pets:[],captureSeals:2},0);await begin(page);await ready(page);
 await expect(page.locator('[data-act="capture"]')).toBeDisabled();
 await page.evaluate(()=>{B.hp=10;updateBattleUI();});
 const before=await page.evaluate(()=>[s.quest,s.kills,s.pin,s.xp,s.loot]);
 await page.locator('[data-act="capture"]').click();await expect(page.locator('#battle')).toBeHidden();
 expect(await page.evaluate(()=>[s.quest,s.kills,s.pin,s.xp,s.loot])).toEqual(before);
 expect(await page.evaluate(()=>[s.captureSeals,s.pets[0].id,s.pets[0].active])).toEqual([1,'frostSlime',true]);
 expect(await page.evaluate(()=>visibleObjects().some(o=>o.id==='frostSlime'))).toBe(false);
 await page.reload();expect(await page.evaluate(()=>s.pets[0].id)).toBe('frostSlime');
});
test('포획 실패·중복 시도 방지 · 보스/연습/미해금 차단',async({page})=>{
 await setup(page,{pets:[],captureSeals:2},.99);
 await page.clock.install({time:new Date('2026-11-28T00:00:00Z')});await page.clock.pauseAt(new Date('2026-11-28T00:00:01Z'));
 await begin(page);await page.evaluate(()=>{last=performance.now();B.hp=10;B.pg=100;updateBattleUI();});
 // Queue and manual capture in one task: no battle frame can consume the queue first.
 await page.evaluate(()=>{B.queued={kind:'spell',spellId:'basic'};document.querySelector('[data-act="capture"]').click();attemptCapture();});await page.clock.runFor(800);await settled(page);
 expect(await page.evaluate(()=>[s.captureSeals,s.pets.length])).toEqual([1,0]);expect(await page.evaluate(()=>B.queued)).toBe(null);
 await expect(page.locator('#bl')).toContainText('포획 실패');
 for(const enemy of [{id:'boss',name:'골렘',boss:true},{id:'frostSlime',name:'연습',training:true}]){
  await page.evaluate(enemy=>{startBattle(enemy);B.hp=1;B.pg=100;updateBattleUI();},enemy);
  await expect(page.locator('[data-act="capture"]')).toBeDisabled();
 }
 await page.evaluate(()=>{s.quest=6;startBattle({id:'slime1',name:'이끼 슬라임'});B.hp=1;B.pg=100;updateBattleUI();});
 await expect(page.locator('[data-act="capture"]')).toBeDisabled();
});
test('신규 야생 몬스터 해금 · 그림/작은 필드 · 모바일 펫 메뉴와 진화',async({page})=>{
 await setup(page,{quest:6,spells:['basic'],zone:'forest',pets:[{id:'slime',xp:60,bond:3,active:true},{id:'golem',xp:60,bond:3,active:false},{id:'frostSlime',xp:60,bond:3,active:true}]});
 expect(await page.evaluate(()=>visibleObjects().some(o=>o.id==='frostSlime'))).toBe(false);
 await page.evaluate(()=>{s.quest=7;});expect(await page.evaluate(()=>visibleObjects().some(o=>o.id==='frostSlime'))).toBe(true);
 await page.evaluate(()=>{setZone('petroom',[480,490]);openPets();});
 for(const id of ['slime','golem','frostSlime'])await card(page,id).getByRole('button',{name:'진화 · 30핀',exact:true}).click();
 await expect(card(page,'golem')).toContainText('별수정돌이');
 await expect(card(page,'golem')).toContainText('HP 116/116');
 await expect(card(page,'golem').locator('img')).toHaveAttribute('src','./assets/pets/golem-evolved.png');
 await expect(card(page,'frostSlime').locator('img')).toHaveAttribute('src','./assets/pets/frostSlime-evolved.png');
 await page.screenshot({path:'test-results/v18-pets.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});
 await card(page,'frostSlime').scrollIntoViewIfNeeded();
 await page.screenshot({path:'test-results/v18-pets-mobile.png',fullPage:true});
 await card(page,'frostSlime').getByRole('button',{name:'동행 해제',exact:true}).click();
 expect(await page.evaluate(()=>s.pets.find(p=>p.id==='frostSlime').active)).toBe(false);
 await page.getByRole('button',{name:'닫기',exact:true}).click();await page.setViewportSize({width:1440,height:1000});
 await page.evaluate(()=>{setZone('forest',[400,460]);});
 await expect.poll(()=>page.evaluate(()=>petImages.slimeEvolved.complete)).toBeTruthy();
 await page.screenshot({path:'test-results/v18-field.png',fullPage:true});
 await begin(page);await page.screenshot({path:'test-results/v18-battle.png',fullPage:true});
 const alpha=await page.evaluate(async()=>{const out=[];for(const path of Object.values(petArt)){const im=new Image();im.src=path;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);const data=ctx.getImageData(0,0,c.width,c.height).data;out.push(data[3]===0&&data.some((v,i)=>i%4===3&&v>0));}return out;});
 expect(alpha).toEqual([true,true,true,true]);
});
