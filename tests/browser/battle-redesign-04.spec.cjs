const {test,expect}=require('./fixtures.cjs');
const legacy=require('../fixtures/v16.3.json');
for(const viewport of [{width:360,height:640},{width:390,height:844}]){
 test(`04 모바일 전투 정보와 마법서 터치 영역 ${viewport.width}`,async({page})=>{
  await page.setViewportSize(viewport);
  await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),{...legacy,zone:'forest',hp:100,mp:50,spells:['basic','advanced','lunar']});
  await page.goto('/');await page.evaluate(()=>{startBattle(zones.forest.objects.find(o=>o.id==='slime1'));B.pg=100;updateBattleUI();});
  await expect(page.locator('#battle')).toHaveAttribute('data-book-ready','true');
  await expect(page.locator('.battle-enter')).toHaveCount(0);
  await expect(page.locator('#supportToggle')).toHaveAttribute('aria-expanded','false');
  await page.screenshot({path:`test-results/battle04-${viewport.width}-compact.png`});
  await page.locator('#supportToggle').click();
  for(const selector of ['[data-act="attack"]','[data-act="spell"]','[data-act="guard"]','#queueAction','.spell-card','#petBattle button','.item-actions button']){
   const box=await page.locator(selector).first().boundingBox();expect(box.height).toBeGreaterThanOrEqual(44);
  }
  await expect(page.locator('#enemyIntent')).toBeVisible();
  await expect(page.locator('.battle-enter')).toHaveCount(0);
  await page.screenshot({path:`test-results/battle04-${viewport.width}.png`});
  await page.clock.install({time:new Date('2026-11-28T00:00:00Z')});await page.clock.pauseAt(new Date('2026-11-28T00:00:01Z'));
  await page.evaluate(()=>{B.pg=0;B.eg=0;last=performance.now();updateBattleUI();});
  await page.locator('#queueAction').scrollIntoViewIfNeeded();await page.locator('#queueAction').click();
  await expect(page.locator('#queueAction')).toHaveAttribute('aria-pressed','true');
  await page.locator('#queueAction').click();await expect(page.locator('#queueAction')).toHaveAttribute('aria-pressed','false');
 });
}
test('문양 해금 모바일에서 특수 예고가 상태를 가리지 않고 방어를 즉시 터치',async({browser})=>{
 const context=await browser.newContext({viewport:{width:360,height:640},hasTouch:true,isMobile:true});const page=await context.newPage();
 await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),{...legacy,zone:'forest',hp:100,mp:50,spells:['basic','advanced','lunar'],lessons:{runeBasics:{phase:'complete',step:3,mistakes:0,bestMistakes:0}}});
 await page.goto('/');await page.evaluate(()=>startBattle(zones.forest.objects.find(o=>o.id==='slime1')));
 await page.clock.install({time:new Date('2026-11-28T00:00:00Z')});await page.clock.pauseAt(new Date('2026-11-28T00:00:01Z'));
 await page.evaluate(()=>{last=performance.now();B.pg=0;B.eg=100;B.turns=2;advanceBattle(0);advanceBattle(.9);});
 const data=await page.evaluate(()=>{const rect=s=>document.querySelector(s).getBoundingClientRect();const b=rect('[data-act="guard"]'),p=rect('.command-page'),w=rect('#windup'),a=rect('.player-fighter .fighter-info'),e=rect('.enemy-fighter .fighter-info');const overlap=(x,y)=>x.left<y.right&&x.right>y.left&&x.top<y.bottom&&x.bottom>y.top;return {x:b.x+b.width/2,y:b.y+b.height/2,inside:b.top>=p.top&&b.bottom<=p.bottom,overlap:overlap(w,a)||overlap(w,e),hit:document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('button')?.dataset.act};});
 expect(data.inside).toBe(true);expect(data.overlap).toBe(false);expect(data.hit).toBe('guard');
 await page.screenshot({path:'test-results/battle04-mobile-guard.png'});await page.touchscreen.tap(data.x,data.y);expect(await page.evaluate(()=>B.guardPerfect)).toBe(true);
 await page.evaluate(()=>advanceBattle(.31));await page.clock.runFor(800);expect(await page.evaluate(()=>B.pg)).toBe(100);await context.close();
});
test('속성별 연출과 모션 줄이기 명중은 실제 피해 시점에 맞는다',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),{...legacy,zone:'forest',hp:100,mp:50,spells:['basic','advanced','lunar']});
 await page.goto('/');await page.clock.install({time:new Date('2026-11-28T00:00:00Z')});await page.clock.pauseAt(new Date('2026-11-28T00:00:01Z'));
 for(const [element,spell,kind] of [['fire','basic','fire'],['ice','basic','ice'],['earth','basic','earth'],['fire','advanced','advanced'],['fire','lunar','lunar']]){
  await page.evaluate(([el])=>{if(B){B=null;$('battle').classList.add('hidden');}s.element=el;s.mp=50;startBattle({id:'boss',name:'연출 연습',boss:true,training:true});B.pg=100;B.eg=0;updateBattleUI();},[element]);
  await page.locator(`[data-spell="${spell}"]`).click();await page.locator('[data-act="spell"]').click();
  const fx=page.locator(`.spell-fx[data-kind="${kind}"]`);await expect(fx).toBeVisible();await expect(page.locator('.spell-stage')).not.toHaveAttribute('data-impact','true');
  const before=await page.evaluate(()=>B.hp);await page.clock.runFor(549);expect(await page.evaluate(()=>B.hp)).toBe(before);
  await page.clock.runFor(1);await expect(page.locator('.spell-stage')).toHaveAttribute('data-impact','true');expect(await page.evaluate(()=>B.hp)).toBeLessThan(before);
  await page.clock.runFor(500);
 }
});

test('전투 패널 이미지의 투명 모서리와 오프라인 내장',async({page})=>{
 await page.goto('/');
 const result=await page.evaluate(async()=>{
  return Promise.all(['status','support','warning'].map(async name=>{const im=new Image();im.src=`/assets/ui/battle-${name}-04.png`;await im.decode();const canvas=document.createElement('canvas');canvas.width=im.width;canvas.height=im.height;const c=canvas.getContext('2d');c.drawImage(im,0,0);return [c.getImageData(0,0,1,1).data[3],c.getImageData(im.width-1,im.height-1,1,1).data[3],c.getImageData(Math.floor(im.width/2),Math.floor(im.height/2),1,1).data[3]];}));
 });
 for(const [a,b,center] of result){expect(a).toBe(0);expect(b).toBe(0);expect(center).toBeGreaterThan(200);}
 const html=await (await page.request.get('/dist/index.html')).text();expect(html).not.toContain('../assets/ui/battle-status-04.png');expect(html).not.toContain('../assets/ui/battle-support-04.png');expect(html).not.toContain('../assets/ui/battle-warning-04.png');
});
test('명조 전투 글자와 마법 목록은 겹치지 않고 스크롤된다',async({page})=>{
 await page.setViewportSize({width:360,height:640});
 await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),{...legacy,zone:'forest',hp:100,mp:50,spells:['basic','advanced','lunar']});
 await page.goto('/');await page.evaluate(()=>{startBattle({id:'boss',name:'그림자 골렘',boss:true,training:true});B.pg=100;updateBattleUI();});
 const metrics=await page.evaluate(()=>{const list=$('spellChoices'),cards=[...list.querySelectorAll('.spell-card')];return {font:getComputedStyle($('battle')).fontFamily,scroll:list.scrollHeight,client:list.clientHeight,positions:cards.map(n=>n.offsetTop),names:cards.map(n=>{const el=n.querySelector('strong');return [el.scrollWidth,el.clientWidth];}),enemy:$('en').textContent};});
 expect(metrics.font).toContain('AppleMyungjo');expect(metrics.positions[1]).toBeGreaterThan(metrics.positions[0]);expect(metrics.positions[2]).toBeGreaterThan(metrics.positions[1]);expect(metrics.scroll).toBeGreaterThan(metrics.client);expect(metrics.enemy).toBe('그림자 골렘');
 for(const [full,visible] of metrics.names)expect(full).toBeLessThanOrEqual(visible+1);
 await page.locator('[data-spell="lunar"]').scrollIntoViewIfNeeded();await page.locator('[data-spell="lunar"]').click();await expect(page.locator('[data-spell="lunar"]')).toHaveAttribute('aria-pressed','true');
});
for(const viewport of [{width:360,height:640},{width:390,height:844},{width:1440,height:1000}]){
 test(`HUD와 전투 글꼴 및 동료·아이템 글자 여백 ${viewport.width}`,async({page})=>{
  await page.setViewportSize(viewport);await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),{...legacy,zone:'forest',hp:80,mp:30,spells:['basic','advanced','lunar']});
  await page.goto('/');await page.evaluate(()=>{startBattle({id:'boss',name:'그림자 골렘',boss:true,training:true});B.pg=100;updateBattleUI();});
  if(viewport.width<760)await page.locator('#supportToggle').click();
  const m=await page.evaluate(()=>{const style=s=>getComputedStyle(document.querySelector(s)).fontFamily;const nodes=[...document.querySelectorAll('#petBattle button,.item-actions button')].filter(e=>e.getClientRects().length);return {hud:style('.hud-name'),battle:style('#battle .fighter b'),command:style('#battle [data-act="attack"]'),bounds:nodes.map(n=>({name:n.textContent,w:n.scrollWidth,cw:n.clientWidth,h:n.scrollHeight,ch:n.clientHeight}))};});
  expect(m.battle).toBe(m.hud);expect(m.command).toBe(m.hud);
  for(const v of m.bounds){expect(v.w,`${v.name} 가로`).toBeLessThanOrEqual(v.cw+1);expect(v.h,`${v.name} 세로`).toBeLessThanOrEqual(v.ch+1);}
  await page.screenshot({path:`test-results/battle04-text-${viewport.width}.png`});
 });
}
for(const viewport of [{width:360,height:640},{width:390,height:844},{width:1440,height:1000}]){
 test(`전투 버튼의 실제 글자와 가장자리 여백 ${viewport.width}`,async({page})=>{
  await page.setViewportSize(viewport);await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),{...legacy,zone:'forest',hp:80,mp:30,spells:['basic','advanced','lunar']});
  await page.goto('/');await page.evaluate(()=>{startBattle({id:'boss',name:'그림자 골렘',boss:true,training:true});B.pg=100;updateBattleUI();});
  if(viewport.width<760)await page.locator('#supportToggle').click();
  const entries=await page.evaluate(()=>[...document.querySelectorAll('.core-actions button,.command-guard,#petBattle .pet-battle-actions button,.item-actions button')].filter(n=>n.getClientRects().length).map(n=>{const r=document.createRange();r.selectNodeContents(n);const t=r.getBoundingClientRect(),b=n.getBoundingClientRect();return {name:n.textContent,left:t.left-b.left,right:b.right-t.right,top:t.top-b.top,bottom:b.bottom-t.bottom};}));
  for(const e of entries){expect(e.left,e.name+' 왼쪽').toBeGreaterThanOrEqual(4);expect(e.right,e.name+' 오른쪽').toBeGreaterThanOrEqual(4);expect(e.top,e.name+' 위').toBeGreaterThanOrEqual(3);expect(e.bottom,e.name+' 아래').toBeGreaterThanOrEqual(3);}
 });
}
for(const viewport of [{width:360,height:640},{width:390,height:844},{width:1440,height:1000}]){
 test(`상태판과 특수 예고의 글자 안전 여백 ${viewport.width}`,async({page})=>{
  await page.setViewportSize(viewport);await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),{...legacy,zone:'forest',hp:80,mp:30,spells:['basic','advanced','lunar']});
  await page.goto('/');await page.evaluate(()=>{startBattle({id:'boss',name:'그림자 골렘',boss:true,training:true});B.pg=0;B.eg=100;B.turns=2;advanceBattle(0);});
  const rows=await page.evaluate(()=>[...document.querySelectorAll('.fighter-info b,.fighter-info small,.fighter-info .vital-row p,.fighter-info .intent-label,#windup b,#windup p')].map(n=>{const parent=n.closest('.fighter-info,#windup'),r=document.createRange();r.selectNodeContents(n);const t=r.getBoundingClientRect(),b=parent.getBoundingClientRect();return {name:n.textContent,left:t.left-b.left,right:b.right-t.right,top:t.top-b.top,bottom:b.bottom-t.bottom};}));
  for(const e of rows){expect(e.left,e.name+' 왼쪽').toBeGreaterThanOrEqual(4);expect(e.right,e.name+' 오른쪽').toBeGreaterThanOrEqual(4);expect(e.top,e.name+' 위').toBeGreaterThanOrEqual(2);expect(e.bottom,e.name+' 아래').toBeGreaterThanOrEqual(2);}
 });
}
