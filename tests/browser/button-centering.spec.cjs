const {test,expect}=require('./fixtures.cjs');const legacy=require('../fixtures/v16.3.json');
for(const viewport of [{width:360,height:640},{width:390,height:844},{width:1440,height:1000}]){
 test(`HUD와 전투의 텍스트 중심 ${viewport.width}`,async({page})=>{
  await page.setViewportSize(viewport);await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),{...legacy,zone:'school',hp:80,mp:30,spells:['basic','advanced','lunar']});await page.goto('/');
  const center=async selectors=>page.evaluate(selectors=>selectors.flatMap(selector=>[...document.querySelectorAll(selector)].filter(n=>n.getClientRects().length).map(n=>{const range=document.createRange();range.selectNodeContents(n);const t=range.getBoundingClientRect(),b=n.getBoundingClientRect();return {name:n.textContent.trim(),dx:(t.left+t.right-b.left-b.right)/2,dy:(t.top+t.bottom-b.top-b.bottom)/2};})),selectors);
  const hud=await center(viewport.width<=760?['#fieldGuide','#fieldInteract','#guideHud','#hudInteractBtn']:['#guideHud','#hudInteractBtn']);
  for(const item of hud){expect(Math.abs(item.dx),item.name+' 가로').toBeLessThanOrEqual(2);expect(Math.abs(item.dy),item.name+' 세로').toBeLessThanOrEqual(2);}
  await page.evaluate(()=>{startBattle({id:'boss',name:'그림자 골렘',boss:true,training:true});B.pg=100;updateBattleUI();});if(viewport.width<=760)await page.locator('#supportToggle').click();
  const commands=await center(['#supportToggle','.core-actions button:not(.hidden)','.command-guard','#petBattle .pet-battle-actions button','.item-actions button']);
  for(const item of commands){expect(Math.abs(item.dx),item.name+' 가로').toBeLessThanOrEqual(2);expect(Math.abs(item.dy),item.name+' 세로').toBeLessThanOrEqual(2);}
  await page.screenshot({path:`test-results/button-center-${viewport.width}.png`});
 });
}
