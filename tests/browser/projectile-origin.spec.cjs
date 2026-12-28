const {test,expect}=require('./fixtures.cjs');
const legacy=require('../fixtures/v16.3.json');

// The generated sheets have transparent margins; these are the measured
// centers of the visible projectile, in each 528 x 512 frame.
const anchors={fire:{1:205,2:280},ice:{1:185,2:280}};
for(const viewport of [{width:1440,height:1000},{width:360,height:640}]){
 test(`불꽃·얼음 투사체 출발점과 명중점 ${viewport.width}`,async({browser})=>{
  const mobile=viewport.width<760,context=await browser.newContext({viewport,hasTouch:mobile,isMobile:mobile,baseURL:'http://127.0.0.1:8000'}),page=await context.newPage();
  try{
   await page.addInitScript(state=>localStorage.setItem('starlight-demo-v4',JSON.stringify(state)),{...legacy,zone:'forest',level:2,hp:100,mp:50,spells:['basic']});
   await page.goto('/');await page.clock.install({time:new Date('2026-12-01T00:00:00Z')});await page.clock.pauseAt(new Date('2026-12-01T00:00:01Z'));
   for(const element of ['fire','ice'])for(const tier of [1,2]){
    await page.evaluate(({element,mobile})=>{
     if(B){B=null;$('battle').classList.add('hidden');}s.element=element;s.mp=50;
     startBattle(mobile?{id:'frostSlime',name:'작은 상대',training:true}:{id:'boss',name:'큰 상대',boss:true,training:true});
     B.pg=100;B.eg=0;updateBattleUI();
    },{element,mobile});
    const choice=page.locator(`[data-spell="${tier===1?'basic':'element2'}"]`);await choice.scrollIntoViewIfNeeded();if(mobile)await choice.tap();else await choice.click();
    const cast=page.locator('[data-act="spell"]');await cast.scrollIntoViewIfNeeded();if(mobile)await cast.tap();else await cast.click();
    const stage=page.locator('.spell-stage[data-flight="true"]');await expect(stage).toBeVisible();
    const points=await page.evaluate(anchor=>{
     const stage=document.querySelector('.spell-stage[data-flight="true"]'),animation=stage.getAnimations({subtree:true}).find(a=>a.animationName==='elementalFlight');
     if(!animation)throw Error('projectile flight animation missing');animation.pause();
     const target=$('ea').getBoundingClientRect(),player=$('pa').getBoundingClientRect(),box=stage.getBoundingClientRect();
     const at=time=>{animation.currentTime=time;const s=getComputedStyle(stage,'::before'),[dx,dy]=s.translate.split(' ').map(parseFloat);return {x:box.left+parseFloat(s.left)+dx,y:box.top+parseFloat(s.top)+parseFloat(s.height)*anchor/512+dy};};
     return {start:at(0),impact:at(550),player:{x:player.left+player.width/2,y:player.top+player.height/2},target:{x:target.left+target.width/2-target.width*.55,y:target.top+target.height/2-target.height*.12}};
    },anchors[element][tier]);
    for(const axis of ['x','y']){expect(Math.abs(points.start[axis]-points.player[axis]),`${element} ${tier} 출발 ${axis}`).toBeLessThan(6);expect(Math.abs(points.impact[axis]-points.target[axis]),`${element} ${tier} 명중 ${axis}`).toBeLessThan(6);}
    if(element==='fire'&&tier===1){await page.evaluate(()=>document.querySelector('.spell-stage[data-flight="true"]').getAnimations({subtree:true}).forEach(a=>{a.pause();a.currentTime=60;}));await page.screenshot({path:`test-results/projectile-origin-${viewport.width}.jpg`,type:'jpeg',quality:80});}
   }
  }finally{await context.close();}
 });
}
