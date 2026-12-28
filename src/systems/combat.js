function startBattle(enemy){
  pending = null; moveTarget = null; moveQueue = []; keys.clear();
  const practice=!!enemy.training&&!!enemy.practiceGuard;
  const max=practice?120:enemy.id==='archiveBoss'?180:enemy.boss?120:42;
  B = {enemy,hp:max,max,pg:0,eg:practice?80:0,guard:false,turns:practice?2:0,enemyStatus:{},playerStatus:{},queued:null,windup:null,guardPerfect:false};
  setupBattlePresentation();
  $('battle').classList.remove('hidden');$('battle').focus({preventScroll:true});
  $('pn').textContent = s.name;
  $('en').textContent = enemy.name;
  $('pa').innerHTML = `<img src="${(s.appearance==='male'?{fire:'./assets/redesign02/fire-male-battle.png',ice:'./assets/redesign02/ice-male-battle.png',earth:'./assets/redesign02/earth-male-battle.png'}:{fire:'./assets/redesign02/fire-female-battle.png',ice:'./assets/redesign02/ice-female-battle.png',earth:'./assets/redesign02/earth-female-battle.png'})[s.element]}" alt="신입 마법사">`;
  $('ea').innerHTML = portraitSvg(enemy.id==='frostSlime'?'frostSlime':enemy.id==='archiveBoss'?'archiveBoss':enemy.boss ? 'golem' : 'slime');
  renderSpellChoices();
  initPetBattle();
  $('bl').textContent = enemy.name + ' 등장!';
  updateBattleUI();
}

function endBattle(win){
  const enemy = B.enemy,lessonBasic=!!B.lessonBasic;
  const before={pin:s.pin,xp:s.xp,mp:s.mp,level:s.level,loot:s.loot||0};
  const previousLevel162=s.level;
  B = null;
  $('battle').classList.add('hidden');
  if(enemy.training){
    if(enemy.lessonId==='runeBasics'){updateUI();finishLessonPractice(win,lessonBasic);return;}
    presentBattleResult(win,enemy,before);
    updateUI(); save(); log(win?'연습 완료! 보상과 퀘스트 변화는 없습니다.':'연습 종료. 양호실에서 회복할 수 있어요.'); return;
  }
  if(win){
    rewardPets(enemy.boss?35:15);
    s.pin += enemy.boss ? 50 : 12;
    if(Math.random() < (enemy.boss?1:0.3)){s.loot=(s.loot||0)+1;log('마력 결정 획득!');}
    s.xp += enemy.boss ? 60 : 15;
    s.mp = Math.min(50, s.mp + 6);
    if(enemy.id==='archiveBoss'){
      s.quest=12; s.good+=25; s.level=Math.max(3,s.level); s.defeated.push(enemy.id);
    } else if(enemy.boss){
      s.boss = true;
      s.quest = 5;
      s.good += 20;
    } else if(s.quest===2){
      s.defeated.push(enemy.id);
      s.kills++;
      if(s.kills >= 3){
        s.quest = 3;
        s.good += 15;
        s.level = Math.max(2, s.level);
      }
    }
    s.level=SkillRules.levelAfterVictory(s.level,s.xp);
    if(s.level>previousLevel162){s.hp=100;s.mp=50;log('레벨업! 체력과 마나가 회복되었습니다.'+(s.spells.includes('basic')&&previousLevel162<5?' 새로운 속성 마법이 열렸어요.':''));}
    else log('전투 승리! 핀과 경험치를 획득했습니다.');
  } else {
    s.hp = 100; s.mp = 50;
    setZone('school', [460,470]);
    log('기절했습니다. 학교에서 회복했어요.');
  }
  updateUI(); save(); presentBattleResult(win,enemy,before);
}

function updateBattleUI(){
  if(!B) return;
  renderPetBattle();
  $('bhp').textContent = `HP ${s.hp}/100`;
  $('bmp').textContent = `MP ${s.mp}/50`;
  $('bhealth').style.width = s.hp+'%';
  $('bmana').style.width = (s.mp*2)+'%';
  $('ehp').textContent = `HP ${B.hp}/${B.max}`;
  $('ehealth').style.width = (B.hp/B.max*100)+'%';
  $('bgauge').style.width = B.pg+'%';
  $('egauge').style.width = B.eg+'%';
  updateCombatDetails();
  document.querySelectorAll('[data-act]').forEach(btn => {
    const reactive=btn.dataset.act==='guard'&&B.windup&&!B.guard;
    btn.disabled = B.resolving || (B.pg < 100&&!reactive) || !!B.playerStatus.freeze || (btn.dataset.act==='guard'&&B.windup&&B.guard) || (btn.dataset.act==='spell' && (!selectedSpell() || s.mp<selectedSpell().cost)) || (btn.dataset.act==='potion' && (!s.potions || s.hp>=100)) || (btn.dataset.act==='manaPotion' && (!s.manaPotions || s.mp>=50)) || (btn.dataset.act==='capture' && !!PetRules.captureReason(s,B));
  });
  updateBattlePresentation();
}

function motion(el,kind){const im=el.querySelector('img');if(!im)return;im.className='';void im.offsetWidth;const animation='motion-'+kind;im.className=animation;setTimeout(()=>{if(im.className===animation)im.className='';},650);}
function hitAt(el,amount){const r=el.getBoundingClientRect(), b=$('battle').getBoundingClientRect();damagePopup('−'+amount,r.left+r.width/2-b.left,r.top+r.height*.3-b.top);}
function flash(el){ el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }

function damagePopup(text, x, y){
  const n = document.createElement('div');
  n.className = 'hitnum';
  n.textContent = text;
  n.style.left = x+'px';
  n.style.top = y+'px';
  $('battle').appendChild(n);
  setTimeout(()=>n.remove(), 800);
  return n;
}

function playSpellEffect(spell,empowered=false){
 const battle=$('battle'), rect=battle.getBoundingClientRect(), p=$('pa').getBoundingClientRect(), e=$('ea').getBoundingClientRect();
 const center=r=>[r.left+r.width/2-rect.left,r.top+r.height/2-rect.top];
 const [sx,sy]=center(p),[ex,ey]=center(e);
 const {symbol,color}=spell;
 const layer=document.createElement('div');layer.className='spell-fx';layer.setAttribute('aria-hidden','true');layer.dataset.kind=spell.tier?spell.element:spell.id;layer.dataset.tier=String(spell.tier||0);
 // The effect stage is clipped to the battle; information panels remain above it.
 // This is presentation only: the combat callback below remains the authority for impact.
 const stage=document.createElement('div');stage.className='spell-stage';stage.dataset.kind=layer.dataset.kind;stage.dataset.tier=layer.dataset.tier;
 const flight=!!spell.tier&&spell.tier<=2&&(spell.element==='fire'||spell.element==='ice')&&!['legacy','original'].includes(battle.dataset.vfxPreview);
 stage.dataset.flight=String(flight);stage.setAttribute('aria-hidden','true');
 // Projectile sheets contain transparent margins; their visible centers differ from
 // the sprite-frame center. Position those centers at the actual actor centers.
 const tierSize=[0,2.1,2.35,2.7,3.2,3.6][spell.tier||0]||3.2;
 const effectHeight=e.height*tierSize*(rect.width>760?1:.703125),stageBottom=e.bottom-rect.top+e.height*.15;
 const stageTop=flight?0:stageBottom-effectHeight,stageHeight=flight?rect.height:effectHeight;
 stage.style.left='50%';stage.style.top=stageTop+'px';stage.style.width=rect.width+'px';stage.style.height=stageHeight+'px';
 if(flight){
  const anchorY=spell.tier===1?(spell.element==='fire'?205:185):280;
  stage.style.setProperty('--projectile-height',effectHeight+'px');
  stage.style.setProperty('--projectile-top',(ey-effectHeight*anchorY/512)+'px');
 }
 stage.style.setProperty('--travel-x',(sx-ex)+'px');stage.style.setProperty('--travel-y',(sy-ey)+'px');
 stage.style.setProperty('--impact-edge-x',(-e.width*.55)+'px');stage.style.setProperty('--impact-edge-y',(-e.height*.12)+'px');
 stage.style.setProperty('--effect-x',ex+'px');stage.style.setProperty('--actor-mask-y',(ey-stageTop)+'px');
 stage.style.setProperty('--actor-mask-w',e.width*.22+'px');stage.style.setProperty('--actor-mask-h',e.height*.30+'px');
 for(let i=0;i<7;i++){const part=document.createElement('i'),a=i*Math.PI*2/7;part.className='stage-part';part.style.setProperty('--part',i);part.style.setProperty('--x',(50+Math.cos(a)*39)+'%');part.style.setProperty('--y',(50+Math.sin(a)*36)+'%');stage.append(part);}
 const flourish=document.createElement('div');flourish.className='stage-flourish';stage.append(flourish);
 battle.querySelector('.arena').append(stage);layer.visualStage=stage;
 for(const [k,v] of Object.entries({'--sx':sx+'px','--sy':sy+'px','--ex':ex+'px','--ey':ey+'px','--glow':color,'--caster-effect-size':Math.min(p.height*4.5,rect.width*1.4)+'px'}))layer.style.setProperty(k,v);
 const ring=document.createElement('div');ring.className='spell-ring';ring.style.left=sx+'px';ring.style.top=sy+'px';layer.append(ring);
 // Short-lived echoes and motes remain visual-only and disappear on impact.
 if(spell.id==='basic'){
  for(let i=0;i<3;i++){const echo=document.createElement('div');echo.className='spell-echo';echo.style.setProperty('--echo-delay',(i+1)*.045+'s');const ghost=document.createElement('div');ghost.className='spell-shot spell-ghost';echo.append(ghost);layer.append(echo);}
  for(let i=0;i<5;i++){const wake=document.createElement('i');wake.className='spell-wake';const t=[.03,.15,.3,.5,.7][i];wake.style.left=(sx+(ex-sx)*t)+'px';wake.style.top=(sy+(ey-sy)*t)+'px';wake.style.setProperty('--wake-delay',(.12+i*.08)+'s');wake.style.setProperty('--wake-y',(i%2?18:-18)+'px');layer.append(wake);}
 }
 const shot=document.createElement('div');shot.className='spell-shot';shot.textContent=symbol;shot.style.color=color;layer.append(shot);
 for(let i=0;i<16;i++){const spark=document.createElement('i');spark.className='spell-spark';const a=i*Math.PI/8,r=40+(i%4)*15;spark.style.setProperty('--dx',Math.cos(a)*r+'px');spark.style.setProperty('--dy',Math.sin(a)*r+'px');layer.append(spark);}
 if(empowered){const chain=document.createElement('div');chain.className='rune-chain';chain.textContent='◇ ✦ ↗';chain.style.left=sx+'px';chain.style.top=sy+'px';layer.append(chain);}
 const impact=document.createElement('div');impact.className='spell-impact';layer.append(impact);
 battle.append(layer);$('pa').classList.add('cast-pulse');setTimeout(()=>{layer.remove();stage.remove();$('pa').classList.remove('cast-pulse');},1000);return layer;
}

function selectedSpell(){
  const choices=CombatRules.spells(s);
  return choices.find(spell=>spell.id===s.selectedSpell)||choices[choices.length-1];
}
function renderSpellChoices(){
  const area=$('spellChoices');area.replaceChildren();
  for(const spell of CombatRules.spells(s)){
    const button=document.createElement('button');button.className='spell-card';button.dataset.spell=spell.id;button.dataset.element=spell.element;
    const rune=document.createElement('i');rune.className='rune';rune.setAttribute('aria-hidden','true');
    const copy=document.createElement('span'),name=document.createElement('strong'),description=document.createElement('small');
    name.textContent=spell.name;description.textContent=`${CombatRules.damage(spell,s,B.enemy,gearStats().magic)} 피해 · ${spell.tier?(spell.tier===1?spell.detail:`${spell.tier}단계${spell.status?'·'+CombatRules.statusNames[spell.status]:''}`):spell.id==='lunar'?'중립':'속성'}`;copy.append(name,description);
    const cost=document.createElement('span');cost.className='spell-cost';cost.textContent='MP '+spell.cost;
    button.append(rune,copy,cost);button.title=spell.detail;
    button.onclick=()=>{if(!B||B.resolving)return;cancelRuneInput();s.selectedSpell=spell.id;if(B.queued?.kind==='spell')B.queued.spellId=spell.id;save();updateBattleUI();};
    area.append(button);
  }
}
function updateCombatDetails(){
  const spell=selectedSpell(), profile=CombatRules.profile(B.enemy), intent=CombatRules.intent(B.enemy,B.turns);
  $('enemyIntent').textContent=`다음: ${B.windup?B.windup.intent.label:intent.label}${intent.special&&!B.windup?' · 방어를 준비하세요!':''}`;
  const statuses=list=>Object.entries(list).map(([id,e])=>`${CombatRules.statusNames[id]} ${Math.ceil(e.remaining)}초`).join(' · ')||'없음';
  setBattleText('combatStatus',[B.guard?'방어 중':'',Object.keys(B.playerStatus).length?'나: '+statuses(B.playerStatus):'',Object.keys(B.enemyStatus).length?'상대: '+statuses(B.enemyStatus):''].filter(Boolean).join(' · '));
  document.querySelectorAll('[data-spell]').forEach(button=>{
    button.setAttribute('aria-pressed',String(button.dataset.spell===spell?.id));
    button.disabled=!!B.resolving;
  });
  const capture=document.querySelector('[data-act="capture"]');
  capture.textContent=`포획 · 부적 ${s.captureSeals}`;capture.title=PetRules.captureReason(s,B)||`성공 확률 ${Math.round(PetRules.captureChance(B)*100)}%`;
  $('captureHint').classList.toggle('hidden',!PetRules.captureId(B.enemy)||!!B.enemy.training||s.quest<7||s.pets.some(p=>p.id===PetRules.captureId(B.enemy)));
  $('captureHint').textContent='포획: '+capture.title;
  const cast=document.querySelector('[data-act="spell"]');
  setCommandLabel(cast,spell?`${spell.name} 시전`:'배운 마법 없음','2');
  setCommandLabel(document.querySelector('[data-act="guard"]'),B.windup?'지금 방어':'방어','3');
  setCommandLabel(document.querySelector('[data-act="potion"]'),`회복 물약 ${s.potions}`);
  setCommandLabel(document.querySelector('[data-act="manaPotion"]'),`마나 물약 ${s.manaPotions}`);
  $('pa').classList.toggle('is-frozen',!!B.playerStatus.freeze);
  $('ea').classList.toggle('is-frozen',!!B.enemyStatus.freeze);
}
function playerAction(kind,runeCast=false){
  if(!B||B.resolving||B.playerStatus.freeze)return;
  const reactive=kind==='guard'&&B.windup&&!B.guard;
  if(B.pg<100&&!reactive)return;
  if(kind==='guard'&&B.windup&&B.guard)return;
  if(!['attack','spell','potion','manaPotion','guard','flee','capture'].includes(kind))return;
  const empowered=kind==='spell'&&runeCast===true&&B.runeInput?.step===3&&runeCombatAvailable();
  cancelRuneInput();
  if(kind==='capture'){attemptCapture();return;}
  B.queued=null;
  if(kind==='flee'){
    const lesson=B.enemy.lessonId;B=null; $('battle').classList.add('hidden'); s.px=Math.max(40,s.px-40);
    updateUI(); save(); log('전투에서 도망쳤습니다.');if(lesson==='runeBasics')showLessonPractice('실습은 이어서 도전할 수 있어요.'); return;
  }
  let damage=0,label='',spell=null;
  if(kind==='attack'){damage=12+s.level*2+gearStats().attack;label='지팡이 공격';}
  if(kind==='spell'){
    spell=empowered?CombatRules.spells(s).find(x=>x.id==='basic'):selectedSpell(); if(!spell||s.mp<spell.cost)return;
    if(empowered)s.selectedSpell='basic';
    s.mp-=spell.cost; damage=CombatRules.damage(spell,s,B.enemy,gearStats().magic,empowered); label=(empowered?'문양 강화 · ':'')+spell.name;
    const rate=CombatRules.affinity(spell.element,CombatRules.profile(B.enemy).element);
    if(rate>1)label+=' (효과적!)';else if(rate<1)label+=' (저항)';
  }
  if(kind==='potion'){
    if(!s.potions||s.hp>=100)return;s.potions--;s.hp=Math.min(100,s.hp+45);label='회복 물약 사용';
  }
  if(kind==='manaPotion'){
    if(!s.manaPotions||s.mp>=50)return;s.manaPotions--;s.mp=Math.min(50,s.mp+25);label='마나 물약 사용';
  }
  if(kind==='guard'){B.guard=true;B.guardPerfect=!!B.windup&&CombatRules.perfectGuard(B.windup.remaining);label=B.guardPerfect?'정확한 방어!':'방어 태세';if(B.guardPerfect){sound14.effect('perfect');showBattleTag($('pa'),'완벽한 방어');}}
  B.pg=0; updateUI(); save();
  sound14.effect(spell?(spell.tier?s.element:spell.id==='lunar'?'advanced':spell.id):kind==='manaPotion'?'potion':kind);
  if(damage){
    const current=B; B.resolving=true;
    motion($('pa'),spell?'cast':'attack');
    const effect=spell?playSpellEffect(spell,empowered):null;
    announceBattleAction(label);
    $('bl').textContent=label+' 준비 중…';updateBattleUI();
    setTimeout(()=>{
      if(B!==current)return;
      if(effect){effect.dataset.impact='true';effect.visualStage.dataset.impact='true';}
      if(B.enemy.lessonId==='runeBasics'&&spell?.id==='basic')B.lessonBasic=true;
      B.hp=Math.max(0,B.hp-damage);
      if(spell?.status)CombatRules.applyStatus(B.enemyStatus,spell.status);
      battleImpact($('ea'),spell?'spell':'attack');
      $('bl').textContent=`${label}! ${damage} 피해`;motion($('ea'),'hurt');hitAt($('ea'),damage);updateBattleUI();
      setTimeout(()=>{if(B!==current)return;B.resolving=false;if(B.hp===0)endBattle(true);else updateBattleUI();},spell?420:350);
    },spell?550:280);
  }else{announceBattleAction(label);motion($('pa'),kind==='guard'?'guard':'heal');$('bl').textContent=label;updateBattleUI();}
}

// All transient status and timing data belongs to this battle instance, never the save.
function advanceBattle(dt){
  if(!B||B.resolving||document.hidden)return;
  const playerFrozen=!!B.playerStatus.freeze, enemyFrozen=!!B.enemyStatus.freeze;
  const enemyDot=CombatRules.tickStatuses(B.enemyStatus,dt);
  const playerDot=CombatRules.tickStatuses(B.playerStatus,dt);
  B.hp=Math.max(0,B.hp-enemyDot);s.hp=Math.max(0,s.hp-playerDot);
  if(enemyDot)hitAt($('ea'),enemyDot);
  if(playerDot){hitAt($('pa'),playerDot);updateUI();}
  if(s.hp===0){endBattle(false);return;}
  if(B.hp===0){endBattle(true);return;}
  for(const turn of B.petTurns||[]){if(s.pets.find(p=>p.id===turn.id)?.hp>0)turn.g=Math.min(100,turn.g+dt*38);}
  if(!playerFrozen)B.pg=Math.min(100,B.pg+dt*48);
  if(!enemyFrozen)B.eg=Math.min(100,B.eg+dt*(B.enemy.boss?30:25));
  if(B.windup){
    if(!enemyFrozen)B.windup.remaining=Math.max(0,B.windup.remaining-dt);
    if(B.windup.remaining===0){const intent=B.windup.intent;B.windup=null;resolveEnemyAttack(intent);}
    if(!B.resolving)executeBattleQueue();
    updateBattleUI();return;
  }
  if(B.eg>=100){
    const intent=CombatRules.intent(B.enemy,B.turns++);B.eg=0;
    if(intent.special){
      B.windup={remaining:1.2,intent};
      $('bl').textContent=B.enemy.name+'이 '+intent.label+'을 준비합니다. 방어할 수 있어요!';
      sound14.effect('guard');
    }else resolveEnemyAttack(intent);
  }
  if(!B.resolving)executeBattleQueue();
  updateBattleUI();
}
function resolveEnemyAttack(intent){
  const current=B,interrupted=!!B.runeInput;cancelRuneInput();B.resolving=true;
  let damage=Math.max(1,intent.power-gearStats().defense);
  const guarded=B.guard,perfect=guarded&&B.guardPerfect;
  if(guarded){damage=Math.ceil(damage/3);B.guard=false;B.guardPerfect=false;}
  motion($('ea'),'enemy');announceBattleAction((interrupted?'문양 연결 끊김 · ':'')+intent.label);updateBattleUI();
  setTimeout(()=>{
    if(B!==current)return;
    s.hp=Math.max(0,s.hp-damage);hurtPets(damage,intent.special);
    if(!guarded){CombatRules.applyStatus(B.playerStatus,intent.status);s.mp=Math.max(0,s.mp-intent.drain);}
    if(perfect){B.pg=100;showBattleTag($('pa'),'반격 기회!');}
    $('bl').textContent=`${B.enemy.name}의 ${intent.label}! ${damage} 피해${interrupted?' · 문양 연결 끊김':''}${perfect?' · 완벽한 방어! 즉시 반격하세요':guarded?' · 방어 성공':''}`;
    battleImpact($('pa'),'enemy');motion($('pa'),guarded?'guard':'hurt');hitAt($('pa'),damage);updateBattleUI();updateUI();save();
    setTimeout(()=>{if(B!==current)return;B.resolving=false;if(s.hp===0)endBattle(false);else updateBattleUI();},380);
  },290);
}
