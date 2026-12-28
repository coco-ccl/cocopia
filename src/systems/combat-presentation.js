/* Presentation and optional input buffering. No persistent combat state is added. */
let battleResultTimer;
// Large data URLs exceed browser CSS token limits. Convert embedded assets once
// to short object URLs so the standalone file can display its battle artwork.
const battleArtworkUrls=new Map();
function battleArtworkUrl(source){
  const absolute=new URL(source,document.baseURI).href;
  if(!absolute.startsWith('data:'))return absolute;
  if(battleArtworkUrls.has(absolute))return battleArtworkUrls.get(absolute);
  const comma=absolute.indexOf(','),header=absolute.slice(5,comma),encoded=absolute.slice(comma+1);
  if(comma<0||!header.endsWith(';base64'))return absolute;
  const binary=atob(encoded),bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  const url=URL.createObjectURL(new Blob([bytes],{type:header.slice(0,-7)}));
  battleArtworkUrls.set(absolute,url);return url;
}
function dismissBattleResult(){clearTimeout(battleResultTimer);$('battleResult').classList.add('hidden');}
function setCommandLabel(button,label,key){
  if(button.dataset.label===label)return;button.dataset.label=label;button.replaceChildren();
  if(key){const hint=document.createElement('span');hint.className='key';hint.textContent=key;hint.setAttribute('aria-hidden','true');button.append(hint);}
  button.append(document.createTextNode(label));
}
function setupBattlePresentation(){
  dismissBattleResult();
  $('battle').dataset.supportOpen='false';$('supportToggle').setAttribute('aria-expanded','false');$('supportToggle').textContent='동료 · 아이템 열기';
  const root=$('battle'),profile=CombatRules.profile(B.enemy);
  const terrain=B.enemy.lessonId?'class':B.enemy.training?'forest':s.zone==='cave'?'cave':s.zone==='archive'?'archive':'forest';
  const current=B,scene=new Image();scene.src=battleArtworkUrl(combatArtwork[terrain]);
  root.dataset.artReady='false';root.style.setProperty('--battle-art',`url("${scene.src}")`);
  scene.decode().then(()=>{if(B===current)root.dataset.artReady='true';}).catch(()=>{if(B===current)root.dataset.artReady='error';});
  const book=new Image();book.src=battleArtworkUrl(commandArtwork.book);
  root.dataset.bookReady='false';root.style.setProperty('--command-book',`url("${book.src}")`);
  book.decode().then(()=>{if(B===current)root.dataset.bookReady='true';}).catch(()=>{if(B===current)root.dataset.bookReady='error';});
  root.dataset.enemyKind=B.enemy.boss?'boss':'slime';root.dataset.ready='false';root.classList.remove('is-impacting');
  root.querySelectorAll('.spell-fx,.spell-stage,.strike-fx,.hitnum,.battle-enter,.battle-companions').forEach(n=>n.remove());
  $('battleLocation').textContent=B.enemy.lessonId?'마법 교실 · 기본 마법을 쓰고 승리하세요':B.enemy.training?(B.enemy.practiceGuard?'타이밍 방어 연습 · 보상 없음':'마법 연습 · 보상 없음'):zones[s.zone].name+(B.enemy.boss?' · 봉인된 기운':' · 야생의 기척');
  $('btitle').textContent=B.enemy.name;
  $('playerTrait').textContent=`Lv.${s.level} · ${elements[s.element].label}`;
  $('enemyTrait').textContent=CombatRules.names[profile.element]+' 속성';
  $('actionCaption').textContent='';
  renderBattleCompanions();
  const intro=document.createElement('div');intro.className='battle-enter';intro.textContent=B.enemy.boss?'봉인의 기운':'별빛의 인도';root.querySelector('.arena').append(intro);
  if(B.enemy.practiceGuard)intro.remove();else setTimeout(()=>intro.remove(),950);
  setCommandLabel(document.querySelector('[data-act="attack"]'),'지팡이 공격','1');
  setCommandLabel(document.querySelector('[data-act="guard"]'),'방어','3');
}
function announceBattleAction(label){
  const current=B;$('actionCaption').textContent=label;
  setTimeout(()=>{if(B===current)$('actionCaption').textContent='';},1000);
}
function battleImpact(target,kind='attack'){
  const root=$('battle'),r=target.getBoundingClientRect(),b=root.getBoundingClientRect();
  const fx=document.createElement('div');fx.className='strike-fx';fx.dataset.kind=kind;fx.style.setProperty('--strike-x',(r.left+r.width/2-b.left)+'px');fx.style.setProperty('--strike-y',(r.top+r.height*.45-b.top)+'px');fx.style.setProperty('--strike-size',Math.min(r.height*5,b.width*1.4)+'px');root.append(fx);
  root.classList.remove('is-impacting');void root.offsetWidth;root.classList.add('is-impacting');
  const current=B;setTimeout(()=>{if(B===current)root.classList.remove('is-impacting');},220);setTimeout(()=>fx.remove(),kind==='attack'?450:220);
}
function showBattleTag(target,text){
  const r=target.getBoundingClientRect(),b=$('battle').getBoundingClientRect();
  const n=damagePopup(text,r.left+r.width/2-b.left,r.top-b.top+20);n.classList.add('tag');
}
function setBattleText(id,value){const node=$(id);if(node.textContent!==value)node.textContent=value;}
function updateBattlePresentation(){
  syncBattleCompanions();
  const root=$('battle'),ready=!B.resolving&&B.pg>=100&&!B.playerStatus.freeze;
  if(ready&&!B.readyNotified){sound14.effect('ready');B.readyNotified=true;}
  if(B.pg<100)B.readyNotified=false;
  root.dataset.ready=String(ready);root.dataset.danger=String(s.hp<=25);
  $('readyText').textContent=B.playerStatus.freeze?'얼음에 갇혔어요':B.resolving?'마법이 흐릅니다':ready?'무엇을 할까요?':'마력을 모으는 중';
  const spell=selectedSpell();
  $('spellPreview').textContent=spell?`${spell.name} · 예상 ${CombatRules.damage(spell,s,B.enemy,gearStats().magic)} 피해`:'지팡이로도 싸울 수 있어요';
  const queue=$('queueAction');queue.disabled=!!B.resolving;
  queue.setAttribute('aria-pressed',String(!!B.queued));
  queue.textContent=B.queued?`${B.queued.kind==='spell'?(CombatRules.spells(s).find(x=>x.id===B.queued.spellId)?.name||'마법'):B.queued.kind==='guard'?'방어':'지팡이 공격'} 예약 취소`:'다음 행동 예약';
  updateRuneCombat();
  const windup=$('windup');windup.classList.toggle('hidden',!B.windup);
  if(B.windup){
    const perfect=CombatRules.perfectGuard(B.windup.remaining);
    setBattleText('windupName',B.windup.intent.label+' 준비 중');
    setBattleText('windupHint',B.guard?'방어 중 · 공격을 막아냅니다':perfect?'지금 방어! 반격 기회':'마지막 빛에 맞춰 방어하세요');
    $('windupFill').style.width=(B.windup.remaining/1.2*100)+'%';
    windup.classList.toggle('perfect-window',perfect);
  }
}
function queueBattleAction(kind='spell'){
  if(!B||B.resolving||!['attack','spell','guard'].includes(kind))return;
  const spell=selectedSpell();
  if(kind==='spell'&&(!spell||s.mp<spell.cost)){$('bl').textContent='마나가 부족해요. 지팡이 공격을 사용하세요.';return;}
  cancelRuneInput();B.queued={kind,spellId:spell?.id};updateBattleUI();
}
function executeBattleQueue(){
  if(!B||B.resolving||B.pg<100||B.playerStatus.freeze||!B.queued)return;
  const queued=B.queued;B.queued=null;
  if(queued.kind==='spell'){
    const spell=CombatRules.spells(s).find(x=>x.id===queued.spellId);
    if(!spell||s.mp<spell.cost){$('bl').textContent='마나가 부족해 예약을 해제했어요.';updateBattleUI();return;}
    s.selectedSpell=spell.id;
  }
  playerAction(queued.kind);
}
function presentResult(kicker,title,details){
  dismissBattleResult();$('resultKicker').textContent=kicker;$('resultTitle').textContent=title;$('resultDetails').textContent=details;
  $('battleResult').classList.remove('hidden');battleResultTimer=setTimeout(dismissBattleResult,6000);
}
function presentBattleResult(win,enemy,before){
  if(enemy.training){presentResult('마법 연습',win?'한 걸음 더 능숙해졌어요':'다시 도전할 수 있어요','연습은 보상과 퀘스트 변화가 없어요. 소모한 자원은 회복해 주세요.');return;}
  if(!win){presentResult('학교로 귀환','잠시 쉬어가도 괜찮아요','체력과 마나를 회복했어요. 기절한 동료는 펫 센터에서 치료할 수 있어요.');return;}
  const loot=(s.loot||0)-before.loot;
  presentResult(s.level>before.level?'성장 · Lv.'+s.level:'전투 승리',enemy.name+'을 물리쳤어요',`+${s.pin-before.pin}핀  ·  +${s.xp-before.xp} 경험치${loot?'  ·  마력 결정 +'+loot:''}${s.level>before.level?'  ·  레벨업! HP·MP 회복':s.mp>before.mp?'  ·  MP +'+(s.mp-before.mp):'  ·  MP 최대'}`);
}
$('dismissResult').onclick=dismissBattleResult;
$('queueAction').onclick=()=>{if(!B)return;if(B.queued){B.queued=null;updateBattleUI();}else queueBattleAction(selectedSpell()?'spell':'attack');};
window.addEventListener('keydown',event=>{
  if(!B||event.repeat||event.target.closest?.('input,textarea,select'))return;
  if(event.key==='Tab'){
    const controls=[...$('battle').querySelectorAll('button:not(:disabled)')].filter(n=>n.getClientRects().length);
    if(!controls.length){event.preventDefault();return;}
    const first=controls[0],last=controls[controls.length-1];
    if(event.shiftKey&&(document.activeElement===first||document.activeElement===$('battle'))){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&(document.activeElement===last||document.activeElement===$('battle'))){event.preventDefault();first.focus();}
    return;
  }
  const command={'1':'attack','2':'spell','3':'guard'}[event.key];
  if(command){event.preventDefault();if(B.pg>=100||(command==='guard'&&B.windup))playerAction(command);else queueBattleAction(command);}
  if(event.key.toLowerCase()==='q'){event.preventDefault();$('queueAction').click();}
  if(event.key==='Escape'&&B.queued){B.queued=null;updateBattleUI();}
});

function renderBattleCompanions(){
  const group=document.createElement('div');group.className='battle-companions';group.setAttribute('aria-hidden','true');
  for(const p of activePets()){
    const actor=document.createElement('div');actor.className='companion-actor';actor.id='stage-pet-'+p.id;actor.dataset.petId=p.id;
    actor.style.setProperty('--pet-h',(p.id==='golem'?76:p.evolution?70:60)+'px');actor.dataset.ko=String(p.hp===0);
    const image=document.createElement('img');image.src=petImage(p);image.alt='';actor.append(image);group.append(actor);
  }
  $('battle').querySelector('.arena').append(group);
}
function syncBattleCompanions(){
  for(const p of activePets()){const actor=$('stage-pet-'+p.id);if(actor)actor.dataset.ko=String(p.hp===0);}
}
function animateBattleCompanion(id,kind){const actor=$('stage-pet-'+id);if(actor)motion(actor,kind);}

$('supportToggle').onclick=()=>{const root=$('battle'),open=root.dataset.supportOpen!=='true';root.dataset.supportOpen=String(open);$('supportToggle').setAttribute('aria-expanded',String(open));$('supportToggle').textContent=open?'동료 · 아이템 접기':'동료 · 아이템 열기';};
