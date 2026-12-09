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
  if(mobile) await activate(page.locator('#fieldGuide'));
  else { await page.keyboard.press('Tab'); await expect(page.locator('#guideHud')).toBeFocused(); await page.keyboard.press('Enter'); }
  await expect(page.locator('#modal')).toBeVisible({timeout:20000});
  await expect(page.locator('#mt')).toContainText('루멘');
  await expect(page.locator('#ma button').first()).toBeFocused();
  await activate(page.locator('#ma button').first());
  await expect(page.locator('#modal')).toBeHidden();
  const before=await page.evaluate(()=>({x:s.px,y:s.py}));
  if(mobile){const box=await page.locator('#fieldViewport').boundingBox();await page.touchscreen.tap(box.x+box.width*.7,box.y+box.height*.65);}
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
for(const size of [{width:360,height:640},{width:390,height:844}]){
 test(`모바일 필드 크기와 HUD 글자 여백 ${size.width}`,async({browser})=>{
  const context=await browser.newContext({viewport:size,hasTouch:true,isMobile:true});
  const page=await context.newPage();await page.goto('/');await page.locator('#ma button').first().tap();
  const layout=await page.evaluate(()=>{
   const rect=selector=>document.querySelector(selector).getBoundingClientRect();
   const field=rect('#fieldViewport'),quest=rect('#questCard'),status=rect('.hud-status');
   const buttons=[...document.querySelectorAll('header .hud-menu button, #questCard button')].map(button=>{
    const label=button.querySelector('.label')||button;const range=document.createRange();range.selectNodeContents(label);
    const text=range.getBoundingClientRect(),box=button.getBoundingClientRect();
    return {left:text.left-box.left,right:box.right-text.right,top:text.top-box.top,bottom:box.bottom-text.bottom,height:box.height};
   });
   const quick=[rect('#fieldGuide'),rect('#fieldInteract')].map(b=>({top:b.top,bottom:b.bottom,height:b.height}));
   return {fieldWidth:field.width,fieldHeight:field.height,fieldTop:field.top,fieldBottom:field.bottom,questHeight:quest.height,questTop:quest.top,statusHeight:status.height,statusTop:status.top,quick,buttons};
  });
  expect(layout.fieldWidth).toBeGreaterThanOrEqual(size.width-4);
  expect(layout.questHeight).toBeLessThan(layout.fieldHeight);
  expect(layout.statusHeight).toBeLessThan(layout.fieldHeight*.6);
  expect(layout.questTop).toBeGreaterThanOrEqual(layout.fieldBottom);expect(layout.statusTop).toBeGreaterThan(layout.questTop);
  for(const button of layout.quick){expect(button.height).toBeGreaterThanOrEqual(44);expect(button.top).toBeGreaterThanOrEqual(layout.fieldTop);expect(button.bottom).toBeLessThanOrEqual(Math.min(layout.fieldBottom,size.height));}
  for(const button of layout.buttons){expect(button.height).toBeGreaterThanOrEqual(44);for(const edge of ['left','right','top','bottom'])expect(button[edge]).toBeGreaterThanOrEqual(2);}
  await context.close();
 });
}
for(const size of [{width:1440,height:1000},{width:360,height:640},{width:390,height:844}]){
 test(`제목·메뉴·지도 그림과 글자 배치 ${size.width}`,async({browser})=>{
  const mobile=size.width<500;
  const context=await browser.newContext({viewport:size,hasTouch:mobile,isMobile:mobile});
  const page=await context.newPage();await page.goto('/');await page.locator('#ma button').first().click();
  const result=await page.evaluate(()=>{
   const rect=e=>{const b=e.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width,height:b.height}};
   const text=e=>{const range=document.createRange();range.selectNodeContents(e);return rect({getBoundingClientRect:()=>range.getBoundingClientRect()})};
   const titleFrame=rect(document.querySelector('header>div:first-child'));
   const title=text(document.querySelector('header h1')),subtitle=rect(document.querySelector('header small'));
   const menus=[...document.querySelectorAll('header .hud-menu button')].map(b=>({button:rect(b),icon:rect(b.querySelector('.icon')),label:rect(b.querySelector('.label'))}));
   const map=document.querySelector('.minimap-card');
   return {titleFrame,title,subtitle,menus,mapVisible:getComputedStyle(map).display!=='none',mapTitle:rect(map.querySelector('h3')),mapImage:rect(map.querySelector('.mini-map-box')),mapLabel:rect(map.querySelector('.map-label')),field:rect(document.querySelector('#fieldViewport')),log:rect(document.querySelector('#hudLog'))};
  });
  expect(result.title.left).toBeGreaterThan(result.titleFrame.left+result.titleFrame.width*.2);
  expect(result.title.right).toBeLessThan(result.titleFrame.right-result.titleFrame.width*.2);
  expect(result.title.bottom).toBeLessThanOrEqual(result.subtitle.top);
  const relativeCenter=((result.title.top+result.title.bottom)/2-result.titleFrame.top)/result.titleFrame.height;
  expect(relativeCenter).toBeGreaterThan(.36);expect(relativeCenter).toBeLessThan(.58);
  for(const {button,icon,label} of result.menus){
   expect(label.top-icon.bottom).toBeGreaterThanOrEqual(mobile?1:2);expect(label.left).toBeGreaterThan(button.left);expect(label.right).toBeLessThan(button.right);
   // The paper nameplate is in the lower part of the illustrated button.
   const center=((label.top+label.bottom)/2-button.top)/button.height;
   expect(center).toBeGreaterThan(.68);expect(center).toBeLessThan(.74);
  }
  if(result.mapVisible){expect(result.mapTitle.bottom).toBeLessThanOrEqual(result.mapLabel.top);expect(result.mapImage.top).toBeLessThan(result.mapLabel.top);}
  if(mobile){expect(result.log.top).toBeGreaterThan(result.field.top);expect(result.log.bottom).toBeLessThanOrEqual(result.field.bottom);}
  await context.close();
 });
}
for(const width of [800,1024,1281,1440]){
 test(`별빛 숲 출입구가 HUD에 가려지지 않음 ${width}`,async({page})=>{
  await page.setViewportSize({width,height:1000});await page.goto('/');await page.locator('#ma button').first().click();
  const exposed=await page.evaluate(()=>{
   const canvas=document.querySelector('#field'),box=canvas.getBoundingClientRect(),door=zones.school.objects.find(o=>o.id==='forest');
   return [-18,0,18].map(offset=>{const x=box.left+door.x/960*box.width,y=box.top+(door.y+offset)/580*box.height;return document.elementFromPoint(x,y)===canvas});
  });
  expect(exposed).toEqual([true,true,true]);
 });
}

test('큰 화면에서 상태·지도·목표판은 필드 너비에 비례한다',async({page})=>{
 const samples=[];
 for(const width of [1281,1440]){
  await page.setViewportSize({width,height:1000});await page.goto('/');
  if(await page.locator('#modal').isVisible()) await page.locator('#ma button').first().click();
  samples.push(await page.evaluate(()=>{const width=s=>document.querySelector(s).getBoundingClientRect().width;return {field:width('#field'),status:width('.hud-status'),map:width('.minimap-card'),quest:width('.quest-card')}}));
 }
 for(const key of ['status','map','quest']){expect(samples[1][key]).toBeGreaterThan(samples[0][key]);expect(Math.abs(samples[0][key]/samples[0].field-samples[1][key]/samples[1].field)).toBeLessThan(.015);}
});
for(const width of [800,1024,1280]){
 test(`태블릿 HUD는 필드 밖에 놓이고 버튼이 늘어나지 않음 ${width}`,async({page})=>{
  await page.setViewportSize({width,height:1000});await page.goto('/');await page.locator('#ma button').first().click();
  const layout=await page.evaluate(()=>{const r=s=>document.querySelector(s).getBoundingClientRect();return {field:r('#field').toJSON(),quest:r('.quest-card').toJSON(),status:r('.hud-status').toJSON(),button:r('#guideHud').toJSON(),bar:r('.hud-status .bar').toJSON()}});
  expect(layout.quest.top).toBeGreaterThanOrEqual(layout.field.bottom);expect(layout.status.top).toBeGreaterThanOrEqual(layout.field.bottom);
  expect(layout.quest.right).toBeLessThanOrEqual(layout.status.left+1);expect(layout.button.width).toBeLessThanOrEqual(150);expect(layout.button.height).toBeGreaterThanOrEqual(44);expect(layout.bar.width).toBeLessThanOrEqual(120);
 });
}
for(const width of [360,1281,1440]){
 test(`긴 이름·자원 0·상세 정보의 상태판 배치 ${width}`,async({page})=>{
  await page.setViewportSize({width,height:1000});await page.goto('/');await page.locator('#ma button').first().click();
  await page.evaluate(()=>{s.name='별빛마법학교에서온아주긴이름';s.hp=0;s.mp=0;updateUI()});
  const name=page.locator('#hudName');await expect(name).toHaveAttribute('title','별빛마법학교에서온아주긴이름');
  await expect(page.locator('#hudHpText')).toHaveText('0/100');await expect(page.locator('#hudMpText')).toHaveText('0/50');
  const before=await page.locator('.hud-status').boundingBox();await page.locator('.hud-details summary').click();
  await expect(page.locator('#hudExpText')).toBeVisible();await expect(page.locator('#hudMoney')).toBeVisible();
  const after=await page.locator('.hud-status').boundingBox();
  if(width>=1281) expect(after.height).toBeCloseTo(before.height,0);
  const result=await page.evaluate(()=>{let box=document.querySelector('.hud-status-main').getBoundingClientRect();let name=document.querySelector('#hudName').getBoundingClientRect();let hp=document.querySelector('#hudHpText').getBoundingClientRect();let mp=document.querySelector('#hudMpText').getBoundingClientRect();return {inside:name.right<=box.right+1&&hp.right<=box.right+1&&mp.right<=box.right+1}});
  expect(result.inside).toBe(true);
 });
}
for(const width of [360,390,800,1281,1440]){
 test(`모든 목표 단계의 텍스트와 버튼 안전 영역 ${width}`,async({page})=>{
  await page.setViewportSize({width,height:1000});await page.goto('/');await page.locator('#ma button').first().click();
  const rows=await page.evaluate(()=>Array.from({length:14},(_,phase)=>{
   s.quest=phase;s.spells=[];updateUI();
   const card=document.querySelector('.quest-card'),box=card.getBoundingClientRect();
   const inside=element=>{const range=document.createRange();range.selectNodeContents(element);const r=range.getBoundingClientRect();return {left:r.left-box.left,right:box.right-r.right,top:r.top-box.top,bottom:box.bottom-r.bottom}};
   const buttons=[...card.querySelectorAll('button')].map(button=>{const range=document.createRange();range.selectNodeContents(button);const r=range.getBoundingClientRect(),b=button.getBoundingClientRect();return {left:r.left-b.left,right:b.right-r.right,top:r.top-b.top,bottom:b.bottom-r.bottom,width:b.width,height:b.height}});
   return {phase,overflow:card.scrollHeight-card.clientHeight,text:inside(document.querySelector('#hudQuestDesc')),buttons};
  }));
  for(const row of rows){expect(row.overflow,`단계 ${row.phase}`).toBeLessThanOrEqual(1);for(const edge of ['left','right','top','bottom'])expect(row.text[edge],`단계 ${row.phase} ${edge}`).toBeGreaterThanOrEqual(4);for(const button of row.buttons){for(const edge of ['left','right'])expect(button[edge],`단계 ${row.phase} 버튼 ${edge}`).toBeGreaterThanOrEqual(Math.max(8,button.width*.1));for(const edge of ['top','bottom'])expect(button[edge],`단계 ${row.phase} 버튼 ${edge}`).toBeGreaterThanOrEqual(Math.max(8,button.height*.18));}}
 });
}
for(const width of [360,800,1281,1440]){
 test(`에피소드 부제가 제목표를 벗어나지 않음 ${width}`,async({page})=>{
  await page.setViewportSize({width,height:1000});await page.goto('/');await page.locator('#ma button').first().click();
  for(const phase of [0,7]){
   const space=await page.evaluate(phase=>{s.quest=phase;s.spells=[];updateUI();const e=document.querySelector('header small'),range=document.createRange();range.selectNodeContents(e);const text=range.getBoundingClientRect(),box=e.getBoundingClientRect();return {left:text.left-box.left,right:box.right-text.right}},phase);
   expect(space.left).toBeGreaterThanOrEqual(2);expect(space.right).toBeGreaterThanOrEqual(2);
  }
 });
}
test('열 개 지역의 지도 이름표는 지도 안에 남고 전체 이름을 보존한다',async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await page.goto('/');await page.locator('#ma button').first().click();
 const rows=await page.evaluate(()=>Object.keys(zones).map(zone=>{s.zone=zone;updateUI();const label=document.querySelector('#hudZone'),map=document.querySelector('.mini-map-box'),a=label.getBoundingClientRect(),b=map.getBoundingClientRect();return {zone,name:zones[zone].name,title:label.title,left:a.left-b.left,right:b.right-a.right}}));
 expect(rows).toHaveLength(10);for(const row of rows){expect(row.title).toBe(row.name);expect(row.left).toBeGreaterThanOrEqual(0);expect(row.right).toBeGreaterThanOrEqual(0);}
});
for(const width of [1281,1440]){
 test(`지도 그림이 프레임의 투명 창을 덮는다 ${width}`,async({page})=>{
  await page.setViewportSize({width,height:1000});await page.goto('/');await page.locator('#ma button').first().click();
  const edges=await page.evaluate(()=>{
   const frame=document.querySelector('.minimap-card').getBoundingClientRect(),map=document.querySelector('.mini-map-box').getBoundingClientRect();
   return {left:(map.left-frame.left)/frame.width,right:(map.right-frame.left)/frame.width,top:(map.top-frame.top)/frame.height,bottom:(map.bottom-frame.top)/frame.height};
  });
  // The source artwork's central transparent opening reaches approximately 10.1–88.9% horizontally and 15–85% vertically.
  expect(edges.left).toBeLessThan(.101);expect(edges.right).toBeGreaterThan(.889);
  expect(edges.top).toBeLessThanOrEqual(.15);expect(edges.bottom).toBeGreaterThanOrEqual(.85);
 });
}
for(const size of [{width:360,height:640},{width:390,height:844}]){
 test(`세로 카메라가 실제 터치 이동을 따라가고 좌표를 유지한다 ${size.width}`,async({browser})=>{
  const context=await browser.newContext({viewport:size,hasTouch:true,isMobile:true});const page=await context.newPage();
  await page.goto('/');await page.locator('#ma button').first().tap();
  const start=await page.evaluate(()=>{const v=document.querySelector('#fieldViewport').getBoundingClientRect(),c=canvas.getBoundingClientRect();return {px:s.px,py:s.py,view:v.toJSON(),canvas:c.toJSON(),backing:[canvas.width,canvas.height]}});
  expect(start.backing).toEqual([1920,1160]);expect(start.canvas.width).toBeGreaterThan(start.view.width);expect(start.canvas.height).toBeGreaterThan(start.view.height);
  const x=start.canvas.left+(start.px+60)/960*start.canvas.width,y=start.canvas.top+start.py/580*start.canvas.height;
  expect(x).toBeGreaterThan(start.view.left);expect(x).toBeLessThan(start.view.right);expect(y).toBeGreaterThan(start.view.top);expect(y).toBeLessThan(start.view.bottom-44);
  await page.touchscreen.tap(x,y);await expect.poll(()=>page.evaluate(()=>s.px),{timeout:4000}).toBeGreaterThan(start.px+15);
  const after=await page.evaluate(()=>({px:s.px,left:canvas.getBoundingClientRect().left}));expect(after.left).toBeLessThan(start.canvas.left-5);
  // A controlled safe position isolates vertical follow; the subsequent movement uses a real touch.
  await page.evaluate(()=>setZone('school',[350,330]));await expect.poll(()=>page.evaluate(()=>Math.abs(s.px-350))).toBeLessThan(1);
  await page.waitForTimeout(100);
  const vertical=await page.evaluate(()=>({px:s.px,py:s.py,view:document.querySelector('#fieldViewport').getBoundingClientRect().toJSON(),canvas:canvas.getBoundingClientRect().toJSON()}));
  const vx=vertical.canvas.left+vertical.px/960*vertical.canvas.width,vy=vertical.canvas.top+(vertical.py+60)/580*vertical.canvas.height;
  expect(vy).toBeLessThan(vertical.view.bottom-44);await page.touchscreen.tap(vx,vy);
  await expect.poll(()=>page.evaluate(()=>s.py),{timeout:4000}).toBeGreaterThan(vertical.py+15);
  await expect.poll(()=>page.evaluate(()=>canvas.getBoundingClientRect().top),{timeout:4000}).toBeLessThan(vertical.canvas.top-2);
  await context.close();
 });
}
test('모바일 카드의 상하 여백과 HUD 명조 계열을 유지한다',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');await page.locator('#ma button').first().click();
 const result=await page.evaluate(()=>{
  const selectors=['header h1','header .menu-btn .label','.hud-name','.quest-title','.quest-card button','.field-touch-actions button','#modal .dialog h2'];
  return {fonts:selectors.map(selector=>getComputedStyle(document.querySelector(selector)).fontFamily),padding:['.quest-card','.hud-status'].map(selector=>{const style=getComputedStyle(document.querySelector(selector));return [parseFloat(style.paddingTop),parseFloat(style.paddingBottom)]})};
 });
 for(const font of result.fonts)expect(font).toBe(result.fonts[0]);
 for(const [top,bottom] of result.padding){expect(top).toBe(bottom);expect(top).toBeGreaterThanOrEqual(12);}
});
test('세로 카메라는 필드 가장자리를 벗어나지 않고 가로 회전에서 원래 배치로 돌아간다',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');await page.locator('#ma button').first().click();
 for(const [x,y] of [[0,0],[960,580]]){
  await page.evaluate(([x,y])=>{s.px=x;s.py=y;updateFieldCamera()},[x,y]);
  const boxes=await page.evaluate(()=>({view:document.querySelector('#fieldViewport').getBoundingClientRect().toJSON(),field:canvas.getBoundingClientRect().toJSON()}));
  expect(boxes.field.left).toBeLessThanOrEqual(boxes.view.left+1);expect(boxes.field.right).toBeGreaterThanOrEqual(boxes.view.right-1);
  expect(boxes.field.top).toBeLessThanOrEqual(boxes.view.top+1);expect(boxes.field.bottom).toBeGreaterThanOrEqual(boxes.view.bottom-1);
 }
 await page.setViewportSize({width:640,height:360});
 await expect.poll(()=>page.locator('#field').evaluate(el=>getComputedStyle(el).transform)).toBe('none');
});
