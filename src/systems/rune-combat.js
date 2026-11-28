/* Optional, transient combat input unlocked by the first lesson's completion stamp. */
function runeCombatAvailable(){return LessonRules.unlocked(s);}
function canConnectRunes(){return !!B&&!B.resolving&&!B.playerStatus.freeze&&B.pg>=100&&s.hp>0&&s.mp>=8&&runeCombatAvailable();}
function cancelRuneInput(message='',restoreFocus=false){
  if(!B?.runeInput)return;
  const focused=$('combatRunes').contains(document.activeElement);
  B.runeInput=null;updateRuneCombat();
  if(focused&&!restoreFocus)$('battle').focus({preventScroll:true});
  if(message)$('bl').textContent=message;
  if(restoreFocus){const target=$('runeCast');(target.disabled?$('battle'):target).focus({preventScroll:true});}
}
function startRuneInput(){
  if(!canConnectRunes()||B.runeInput)return;
  B.queued=null;B.runeInput={step:0};updateBattleUI();
  $('bl').textContent='집중 → 모으기 → 풀어내기! 적에게 공격받기 전에 연결하세요.';
  document.querySelector('[data-combat-rune="focus"]').focus({preventScroll:true});
}
function chooseCombatRune(id){
  if(!B?.runeInput||!LessonRules.order.includes(id))return;
  if(!canConnectRunes()){cancelRuneInput('지금은 문양을 연결할 수 없어요.',true);return;}
  if(LessonRules.order[B.runeInput.step]!==id){cancelRuneInput('순서가 흐트러졌어요. MP와 행동 게이지는 소모하지 않았어요.',true);return;}
  B.runeInput.step++;
  if(B.runeInput.step===3){playerAction('spell',true);$('battle').focus({preventScroll:true});}
  else {sound14.effect('ready');updateRuneCombat();}
}
function updateRuneCombat(){
  if(!B)return;
  const unlocked=runeCombatAvailable(),button=$('runeCast'),panel=$('combatRunes');
  if(B.runeInput&&!canConnectRunes()){
    B.runeInput=null;if(panel.contains(document.activeElement))$('battle').focus({preventScroll:true});
  }
  const active=!!B.runeInput;
  $('battle').dataset.runeInput=String(active);
  $('battle').dataset.runeUnlocked=String(unlocked);
  button.classList.toggle('hidden',!unlocked);button.disabled=!canConnectRunes()||active;
  const spell=CombatRules.spells(s).find(x=>x.id==='basic');
  button.title=spell?`${spell.name} · 문양 연결 시 ${CombatRules.damage(spell,s,B.enemy,gearStats().magic,true)} 피해 · MP 8`:'';
  panel.classList.toggle('hidden',!active);$('spellChoices').classList.toggle('hidden',active);
  document.querySelector('#battle .section-label').classList.toggle('hidden',active);
  if(active){
    const progress=`연결 ${B.runeInput.step}/3 · 적의 공격에 끊겨요`;
    if($('runeStep').textContent!==progress)$('runeStep').textContent=progress;
    panel.querySelectorAll('[data-combat-rune]').forEach(n=>n.classList.toggle('connected',LessonRules.order.indexOf(n.dataset.combatRune)<B.runeInput.step));
  }
}
$('runeCast').onclick=startRuneInput;
$('cancelRunes').onclick=()=>cancelRuneInput('문양 강화를 취소했어요.',true);
document.querySelectorAll('[data-combat-rune]').forEach(n=>n.onclick=()=>chooseCombatRune(n.dataset.combatRune));
window.addEventListener('keydown',event=>{
  if(!B||event.repeat||event.target.closest?.('input,textarea,select'))return;
  const key=event.key.toLowerCase();
  if(key==='4'){event.preventDefault();startRuneInput();}
  else if(B.runeInput){
    const id={j:'focus',k:'gather',l:'release'}[key];
    if(id){event.preventDefault();chooseCombatRune(id);}
    else if(key==='escape'){event.preventDefault();cancelRuneInput('문양 강화를 취소했어요.',true);}
  }
});
