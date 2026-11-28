function startBattle(enemy){
  pending = null; moveTarget = null; moveQueue = []; keys.clear();
  B = { enemy, hp: enemy.id==='archiveBoss'?180:enemy.boss ? 120 : 42, max: enemy.id==='archiveBoss'?180:enemy.boss ? 120 : 42, pg:0, eg:0, guard:false, turns:0, enemyStatus:{}, playerStatus:{} };
  $('battle').classList.remove('hidden');
  $('pn').textContent = s.name;
  $('en').textContent = enemy.name;
  $('pa').innerHTML = `<img src="${sdSprites[s.element].src}" alt="신입 마법사">`;
  $('ea').innerHTML = portraitSvg(enemy.id==='frostSlime'?'frostSlime':enemy.id==='archiveBoss'?'archiveBoss':enemy.boss ? 'golem' : 'slime');
  renderSpellChoices();
  initPetBattle();
  $('bl').textContent = enemy.name + ' 등장!';
  updateBattleUI();
}

function endBattle(win){
  const enemy = B.enemy;
  const previousLevel162=s.level;
  B = null;
  $('battle').classList.add('hidden');
  if(enemy.training){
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
        s.level = 2;
      }
    }
    if(s.level>previousLevel162){s.hp=100;s.mp=50;log('레벨업! 체력과 마나가 모두 회복되었습니다.');}
    else log('전투 승리! 핀과 경험치를 획득했습니다.');
  } else {
    s.hp = 100; s.mp = 50;
    setZone('school', [460,470]);
    log('기절했습니다. 학교에서 회복했어요.');
  }
  updateUI(); save();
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
    btn.disabled = B.resolving || B.pg < 100 || !!B.playerStatus.freeze || (btn.dataset.act==='spell' && (!selectedSpell() || s.mp<selectedSpell().cost)) || (btn.dataset.act==='potion' && (!s.potions || s.hp>=100)) || (btn.dataset.act==='manaPotion' && (!s.manaPotions || s.mp>=50)) || (btn.dataset.act==='capture' && !!PetRules.captureReason(s,B));
  });
}

function motion(el,kind){const im=el.querySelector('img');if(!im)return;im.className='';void im.offsetWidth;im.className='motion-'+kind;}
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
}

function playSpellEffect(spell){
 const battle=$('battle'), rect=battle.getBoundingClientRect(), p=$('pa').getBoundingClientRect(), e=$('ea').getBoundingClientRect();
 const center=r=>[r.left+r.width/2-rect.left,r.top+r.height/2-rect.top];
 const [sx,sy]=center(p),[ex,ey]=center(e);
 const {symbol,color}=spell;
 const layer=document.createElement('div');layer.className='spell-fx';
 for(const [k,v] of Object.entries({'--sx':sx+'px','--sy':sy+'px','--ex':ex+'px','--ey':ey+'px','--glow':color}))layer.style.setProperty(k,v);
 const ring=document.createElement('div');ring.className='spell-ring';ring.style.left=sx+'px';ring.style.top=sy+'px';layer.append(ring);
 const shot=document.createElement('div');shot.className='spell-shot';shot.textContent=symbol;shot.style.color=color;layer.append(shot);
 for(let i=0;i<16;i++){const spark=document.createElement('i');spark.className='spell-spark';const a=i*Math.PI/8,r=40+(i%4)*15;spark.style.setProperty('--dx',Math.cos(a)*r+'px');spark.style.setProperty('--dy',Math.sin(a)*r+'px');layer.append(spark);}
 battle.append(layer);$('pa').classList.add('cast-pulse');setTimeout(()=>{layer.remove();$('pa').classList.remove('cast-pulse');},1000);
}

function selectedSpell(){
  const choices=CombatRules.spells(s);
  return choices.find(spell=>spell.id===s.selectedSpell)||choices[choices.length-1];
}
function renderSpellChoices(){
  const area=$('spellChoices'); area.replaceChildren();
  for(const spell of CombatRules.spells(s)){
    const button=document.createElement('button'); button.dataset.spell=spell.id;
    button.textContent=`${spell.symbol} ${spell.name} · MP ${spell.cost}`;
    button.title=spell.detail;
    button.onclick=()=>{if(!B||B.resolving)return;s.selectedSpell=spell.id;save();updateBattleUI();};
    area.append(button);
  }
}
function updateCombatDetails(){
  const spell=selectedSpell(), profile=CombatRules.profile(B.enemy), intent=CombatRules.intent(B.enemy,B.turns);
  $('enemyIntent').textContent=`${CombatRules.names[profile.element]} 속성 · 다음 행동: ${intent.label}${intent.special?' · 방어를 준비하세요!':''}`;
  const statuses=list=>Object.entries(list).map(([id,e])=>`${CombatRules.statusNames[id]} ${Math.ceil(e.remaining)}초`).join(' · ')||'없음';
  $('combatStatus').textContent=`나: ${B.guard?'방어 · ':''}${statuses(B.playerStatus)} / 상대: ${statuses(B.enemyStatus)}`;
  document.querySelectorAll('[data-spell]').forEach(button=>{
    button.setAttribute('aria-pressed',String(button.dataset.spell===spell?.id));
    button.disabled=!!B.resolving;
  });
  const capture=document.querySelector('[data-act="capture"]');
  capture.textContent=`포획 · 부적 ${s.captureSeals}`;capture.title=PetRules.captureReason(s,B)||`성공 확률 ${Math.round(PetRules.captureChance(B)*100)}%`;
  $('captureHint').classList.toggle('hidden',!PetRules.captureId(B.enemy)||!!B.enemy.training);
  $('captureHint').textContent='포획: '+capture.title;
  const cast=document.querySelector('[data-act="spell"]');
  cast.textContent=spell?`${spell.name} 시전 · MP ${spell.cost}`:'배운 마법 없음';
  $('pa').classList.toggle('is-frozen',!!B.playerStatus.freeze);
  $('ea').classList.toggle('is-frozen',!!B.enemyStatus.freeze);
}
function playerAction(kind){
  if(!B || B.resolving || B.pg<100 || B.playerStatus.freeze) return;
  if(!['attack','spell','potion','manaPotion','guard','flee','capture'].includes(kind))return;
  if(kind==='capture'){attemptCapture();return;}
  if(kind==='flee'){
    B=null; $('battle').classList.add('hidden'); s.px=Math.max(40,s.px-40);
    updateUI(); save(); log('전투에서 도망쳤습니다.'); return;
  }
  let damage=0,label='',spell=null;
  if(kind==='attack'){damage=12+s.level*2+gearStats().attack;label='지팡이 공격';}
  if(kind==='spell'){
    spell=selectedSpell(); if(!spell||s.mp<spell.cost)return;
    s.mp-=spell.cost; damage=CombatRules.damage(spell,s,B.enemy,gearStats().magic); label=spell.name;
    const rate=CombatRules.affinity(spell.element,CombatRules.profile(B.enemy).element);
    if(rate>1)label+=' (효과적!)';else if(rate<1)label+=' (저항)';
  }
  if(kind==='potion'){
    if(!s.potions||s.hp>=100)return;s.potions--;s.hp=Math.min(100,s.hp+45);label='회복 물약 사용';
  }
  if(kind==='manaPotion'){
    if(!s.manaPotions||s.mp>=50)return;s.manaPotions--;s.mp=Math.min(50,s.mp+25);label='마나 물약 사용';
  }
  if(kind==='guard'){B.guard=true;label='방어 태세';}
  B.pg=0; updateUI(); save();
  sound14.effect(spell?(spell.id==='basic'?s.element:spell.id==='lunar'?'advanced':spell.id):kind==='manaPotion'?'potion':kind);
  if(damage){
    const current=B; B.resolving=true;
    motion($('pa'),spell?'cast':'attack');
    if(spell)playSpellEffect(spell);
    $('bl').textContent=label+' 준비 중…';updateBattleUI();
    setTimeout(()=>{
      if(B!==current)return;
      B.hp=Math.max(0,B.hp-damage);
      if(spell?.status)CombatRules.applyStatus(B.enemyStatus,spell.status);
      $('bl').textContent=`${label}! ${damage} 피해`;motion($('ea'),'hurt');hitAt($('ea'),damage);updateBattleUI();
      setTimeout(()=>{if(B!==current)return;B.resolving=false;if(B.hp===0)endBattle(true);else updateBattleUI();},spell?420:350);
    },spell?550:280);
  }else{motion($('pa'),kind==='guard'?'guard':'heal');$('bl').textContent=label;updateBattleUI();}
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
  if(B.eg>=100){
    const current=B, intent=CombatRules.intent(B.enemy,B.turns++);
    B.eg=0;B.resolving=true;
    let damage=Math.max(1,intent.power-gearStats().defense);
    const guarded=B.guard;
    if(guarded){damage=Math.ceil(damage/3);B.guard=false;}
    motion($('ea'),'enemy');updateBattleUI();
    setTimeout(()=>{
      if(B!==current)return;
      s.hp=Math.max(0,s.hp-damage);
      hurtPets(damage,intent.special);
      // Defending also blocks special status and mana drain.
      if(!guarded){CombatRules.applyStatus(B.playerStatus,intent.status);s.mp=Math.max(0,s.mp-intent.drain);}
      $('bl').textContent=`${B.enemy.name}의 ${intent.label}! ${damage} 피해${guarded?' · 방어 성공':''}`;
      motion($('pa'),'hurt');hitAt($('pa'),damage);updateBattleUI();updateUI();save();
      setTimeout(()=>{if(B!==current)return;B.resolving=false;if(s.hp===0)endBattle(false);else updateBattleUI();},380);
    },290);
  }
  updateBattleUI();
}
