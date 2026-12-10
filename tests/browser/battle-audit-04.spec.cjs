const {test,expect}=require('./fixtures.cjs');
const legacy=require('../fixtures/v16.3.json');
const state={...legacy,zone:'forest',hp:100,mp:50,spells:['basic','advanced','lunar'],lessons:{runeBasics:{phase:'complete',step:3,mistakes:0,bestMistakes:0}}};
test('여섯 외형의 실제 전장과 필드·초상 경로',async({page})=>{
 await page.addInitScript(s=>localStorage.setItem('starlight-demo-v4',JSON.stringify(s)),state);await page.goto('/');
 for(const appearance of ['female','male'])for(const element of ['fire','ice','earth']){
  await page.evaluate(([a,e])=>{if(B){B=null;$('battle').classList.add('hidden');}s.appearance=a;s.element=e;updateUI();startBattle({id:'boss',name:'연습 골렘',boss:true,training:true});},[appearance,element]);
  await expect(page.locator('#pa img')).toHaveAttribute('src',new RegExp(`${element}-${appearance}-battle\\.png`));
  await expect(page.locator('#battle')).toHaveAttribute('data-art-ready','true');await expect(page.locator('.battle-enter')).toHaveCount(0);
  await page.screenshot({path:`test-results/audit-${element}-${appearance}.png`});
 }
});
for(const viewport of [{width:360,height:640},{width:390,height:844}])test(`모바일 터치 문양·긴 이름과 스크롤 ${viewport.width}`,async({browser})=>{
 const context=await browser.newContext({viewport,hasTouch:true,isMobile:true});const page=await context.newPage();
 await page.addInitScript(s=>localStorage.setItem('starlight-demo-v4',JSON.stringify(s)),state);await page.goto('/');
 await page.evaluate(()=>{startBattle({id:'boss',name:'연습 골렘',boss:true,training:true});B.pg=100;B.eg=0;updateBattleUI();});
 await expect(page.locator('.battle-enter')).toHaveCount(0);
 const tap=async locator=>{await locator.scrollIntoViewIfNeeded();const box=await locator.boundingBox();await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);};
 await tap(page.locator('[data-spell="lunar"]'));await expect(page.locator('[data-spell="lunar"]')).toHaveAttribute('aria-pressed','true');
 await page.screenshot({path:`test-results/audit-${viewport.width}-lunar.png`});
 await tap(page.locator('#runeCast'));await expect(page.locator('#combatRunes')).toBeVisible();
 const labels=await page.evaluate(()=>{const ready=$('readyText');return {ready:[ready.scrollWidth,ready.clientWidth],runes:[...document.querySelectorAll('[data-combat-rune]')].map(b=>{const r=document.createRange();r.selectNode(b.childNodes[1]);return [r.getBoundingClientRect().width,b.clientWidth];})};});
 expect(labels.ready[0]).toBeLessThanOrEqual(labels.ready[1]+1);
 for(const [text,width] of labels.runes)expect(text).toBeLessThanOrEqual(width);
 await page.screenshot({path:`test-results/audit-${viewport.width}-runes.png`});
 for(const rune of ['focus','gather','release'])await tap(page.locator(`[data-combat-rune="${rune}"]`));
 await expect(page.locator('.rune-chain')).toBeVisible();
 const overlap=await page.evaluate(()=>{const a=$('actionCaption').getBoundingClientRect();return [...document.querySelectorAll('.fighter-info,.avatar,#windup:not(.hidden),.battle-footer')].some(n=>{const b=n.getBoundingClientRect();return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;});});
 expect(overlap).toBe(false);await page.screenshot({path:`test-results/audit-${viewport.width}-empowered.png`});
 await context.close();
});
test('새 스킬 에셋의 투명 가장자리와 오프라인 내장',async({page})=>{
 await page.goto('/');
 const result=await page.evaluate(async()=>Promise.all(['fire','ice','earth','advanced','lunar'].map(async name=>{
  const im=new Image();im.src=`/assets/effects/${name}-shot-04.png`;await im.decode();
  const canvas=document.createElement('canvas');canvas.width=im.width;canvas.height=im.height;const ctx=canvas.getContext('2d');ctx.drawImage(im,0,0);
  const pixels=ctx.getImageData(0,0,im.width,im.height).data;let edge=0,visible=0;
  for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++){const a=pixels[(y*im.width+x)*4+3];if(x===0||y===0||x===im.width-1||y===im.height-1)edge=Math.max(edge,a);if(a>32)visible++;}
  return {name,edge,visible};
 })));
 for(const entry of result){expect(entry.edge,entry.name).toBeLessThanOrEqual(2);expect(entry.visible,entry.name).toBeGreaterThan(100);}
 const html=await (await page.request.get('/dist/index.html')).text();for(const name of ['fire','ice','earth','advanced','lunar'])expect(html).not.toContain(`../assets/effects/${name}-shot-04.png`);
});
