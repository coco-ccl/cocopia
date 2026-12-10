// Capture real-time Chrome frames after actual click/touch; game state and ATB are fixtures.
// Requires img2webp on PATH. Preview mode is explicitly marked and never persisted.
const {chromium}=require('@playwright/test');
const {createServer}=require('../dev.cjs');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const legacy=require('../../tests/fixtures/v16.3.json');
(async()=>{
 const server=createServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=`http://127.0.0.1:${server.address().port}`;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 const out=path.resolve('docs/redesign/battle04/comparison');fs.mkdirSync(out,{recursive:true});
 try{for(const viewport of [{width:1440,height:1000},{width:360,height:640},{width:390,height:844}]){
  const mobile=viewport.width<760;const ctx=await browser.newContext({viewport,hasTouch:mobile,isMobile:mobile});const page=await ctx.newPage();
  await page.addInitScript(s=>localStorage.setItem('starlight-demo-v4',JSON.stringify(s)),{...legacy,zone:'forest',hp:100,mp:50,spells:['basic','advanced','lunar']});
  await page.goto(base);const cdp=await ctx.newCDPSession(page);
  for(const element of ['fire','ice']){
   const frames=[],tmp=fs.mkdtempSync(path.join(os.tmpdir(),'battle-vfx-'));
   for(const mode of ['baseline','original','study']){
    // Reset pending battle callbacks and companion state between variants.
    await page.reload();
    await page.evaluate(({element,mode})=>{if(B){B=null;$('battle').classList.add('hidden');}s.element=element;s.hp=100;s.mp=50;startBattle({id:'boss',name:'연출 연습',boss:true,training:true});$('battle').dataset.vfxPreview=mode==='baseline'?'legacy':mode;}, {element,mode});
    await page.waitForFunction(()=>$('battle').dataset.artReady==='true'&&!document.querySelector('.battle-enter'));
    const select=page.locator('[data-spell="basic"]');await select.scrollIntoViewIfNeeded();if(mobile)await select.tap();else await select.click();
    await page.evaluate(mode=>{B.pg=100;B.eg=0;B.windup={remaining:1.2,intent:{label:'큰 공격',special:true}};updateBattleUI();let n=document.getElementById('comparison-label');if(!n){n=document.createElement('div');n.id='comparison-label';Object.assign(n.style,{position:'fixed',top:'3px',left:'50%',transform:'translateX(-50%)',zIndex:'99999',background:'#211633e8',color:'white',padding:'3px 12px',font:'bold 13px sans-serif',borderRadius:'5px',pointerEvents:'none'});document.body.append(n);}n.textContent=({baseline:'기존 연출',original:'pixelfx 원본',study:'게임 톤 수정안'})[mode];},mode);
    const cast=page.locator('[data-act="spell"]');await cast.scrollIntoViewIfNeeded();let recording=false,last=0,start=0,local=[];
    const onFrame=e=>{const now=Date.now();if(recording&&now-last>=50){last=now;local.push({at:now-start,data:Buffer.from(e.data,'base64')});}void cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});};
    cdp.on('Page.screencastFrame',onFrame);await cdp.send('Page.startScreencast',{format:'jpeg',quality:85,maxWidth:viewport.width,maxHeight:viewport.height,everyNthFrame:1});
    start=Date.now();recording=true;if(mobile)await cast.tap();else await cast.click();await page.waitForTimeout(1150);recording=false;
    await cdp.send('Page.stopScreencast');cdp.off('Page.screencastFrame',onFrame);
    if(local.length<4)throw Error(`${viewport.width} ${element} ${mode}: ${local.length} frames`);
    for(let i=0;i<local.length;i++){const file=path.join(tmp,`${frames.length}.jpg`);fs.writeFileSync(file,local[i].data);frames.push({file,duration:i+1<local.length?Math.max(20,local[i+1].at-local[i].at):400});}
    console.log(viewport.width,element,mode,local.length,local[0].at,local.at(-1).at);
   }
   const args=['-lossy','-q','80'];for(const f of frames)args.push('-d',String(f.duration),f.file);args.push('-loop','0','-o',path.join(out,`${viewport.width}-${element}-comparison.webp`));execFileSync('img2webp',args,{stdio:'ignore'});fs.rmSync(tmp,{recursive:true});
  }
  await ctx.close();
 }}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
