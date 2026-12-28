// Isolated save/ATB fixture; actual browser clicks, paused visual animation for comparable phase images.
const {chromium}=require('@playwright/test');
const {createServer}=require('../dev.cjs');
const fs=require('node:fs'),path=require('node:path');
const legacy=require('../../tests/fixtures/v16.3.json');
(async()=>{
 const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 const output=path.resolve('docs/redesign/battle04/tiers');fs.mkdirSync(output,{recursive:true});
 try{
  for(const viewport of [{width:1440,height:1000},{width:360,height:640}]){
   const mobile=viewport.width<760;
   for(const element of ['fire','ice','earth'])for(const tier of (process.env.TIER_CAPTURE==='1'?[1]:[1,5])){
    const context=await browser.newContext({viewport,hasTouch:mobile,isMobile:mobile});
    const page=await context.newPage();
    await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),{...legacy,zone:'forest',level:5,hp:100,mp:50,spells:['basic','advanced','lunar']});
    await page.goto(`http://127.0.0.1:${server.address().port}`);
    await page.evaluate(element=>{s.element=element;startBattle({id:'boss',name:'연출 연습 골렘',boss:true,training:true});},element);
    await page.waitForFunction(()=>$('battle').dataset.artReady==='true'&&!document.querySelector('.battle-enter'));
    await page.clock.install({time:new Date('2026-12-01T00:00:00Z')});await page.clock.pauseAt(new Date('2026-12-01T00:00:01Z'));
    await page.evaluate(()=>{B.pg=100;B.eg=0;updateBattleUI();});
    const button=page.locator(`[data-spell="${tier===1?'basic':'element5'}"]`);await button.scrollIntoViewIfNeeded();if(mobile)await button.tap();else await button.click();
    const cast=page.locator('[data-act="spell"]');await cast.scrollIntoViewIfNeeded();if(mobile)await cast.tap();else await cast.click();
    await page.clock.runFor(550);
    await page.evaluate(tier=>document.querySelector('.spell-stage').getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=tier===1?550:700;}),tier);
    await page.screenshot({path:path.join(output,`${viewport.width}-${element}-${tier}.jpg`),type:'jpeg',quality:82});await context.close();
   }
  }
 }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
