function updateUI(){
  normalizeQuest();
  const completed=s.quest===13;
  for(const id of ['guide','guideHud','fieldGuide']) if($(id)) {$(id).disabled=completed; $(id).textContent=completed?'모든 미션 완료':'목표로 이동';}
  if($('hudQuestTitle')) $('hudQuestTitle').textContent=['입학의 첫걸음','첫 마법 수업','별빛 숲의 시험','숲의 수호자','그림자 골렘','시험 결과 보고','고급 마법 수업','사라진 마법서','도서관 조사','세 가지 단서','봉인의 수수께끼','서고의 파수꾼','마법서 반환','에피소드 2 완료'][s.quest];
  const el = elements[s.element];
  const expPct = Math.max(0, Math.min(100, (s.xp % 100)));
  $('name').textContent = `${s.name} · ${el.label}`;
  $('level').textContent = `Lv. ${s.level} / EXP ${s.xp}`;
  $('hp').textContent = `HP ${s.hp}/100`;
  $('mp').textContent = `MP ${s.mp}/50`;
  $('health').style.width = s.hp+'%';
  $('mana').style.width = (s.mp*2)+'%';
  $('money').textContent = `핀 ${s.pin} · 선행 점수 ${s.good} · 물약 ${s.potions}`;
  {const n=$('statusPortrait');if(n.dataset.element!==s.element+':'+s.appearance){n.innerHTML=portraitSvg('player');n.dataset.element=s.element+':'+s.appearance;}}
  $('quest').textContent = missions[s.quest] + (s.quest===2 ? ` (${s.kills}/3)` : '');

  if($('hudPortrait')) {const n=$('hudPortrait');if(n.dataset.element!==s.element+':'+s.appearance){n.innerHTML=portraitSvg('player');n.dataset.element=s.element+':'+s.appearance;}}
  if($('hudName')) { $('hudName').textContent = s.name; $('hudName').title = s.name; }
  if($('hudLevel')) $('hudLevel').textContent = `Lv. ${s.level} · ${el.label} 마법사`;
  if($('hudHealth')) $('hudHealth').style.width = s.hp + '%';
  if($('hudMana')) $('hudMana').style.width = (s.mp*2) + '%';
  if($('hudExp')) $('hudExp').style.width = expPct + '%';
  if($('hudHpText')) $('hudHpText').textContent = `${s.hp}/100`;
  if($('hudMpText')) $('hudMpText').textContent = `${s.mp}/50`;
  if($('hudExpText')) $('hudExpText').textContent = `${expPct}%`;
  if($('hudMoney')) $('hudMoney').textContent = `핀 ${s.pin}`;
  if($('hudGood')) $('hudGood').textContent = `선행 ${s.good}`;
  if($('hudPotion')) $('hudPotion').textContent = `물약 ${s.potions}`;
  if($('hudQuestDesc')) $('hudQuestDesc').textContent = missions[s.quest];
  if($('hudQuestProgress')) $('hudQuestProgress').textContent = s.quest===2 ? `슬라임 처치 진행도: ${s.kills}/3` : `현재 위치: ${zones[s.zone].name}`;
  if($('hudZone')) { $('hudZone').textContent = zones[s.zone].name; $('hudZone').title = zones[s.zone].name; }
  if($('mapDot')){
    const dots = { school:[96,52], class:[54,34], forest:[156,74], cave:[174,95] };
    const pos = dots[s.zone] || [96,52];
    $('mapDot').style.left = pos[0]+'px';
    $('mapDot').style.top = pos[1]+'px';
  }
}

function log(t){
  if($('log')) $('log').textContent = t;
  const node = $('hudLog');
  if(node){
    node.textContent = t;
    node.classList.add('show');
    clearTimeout(log._timer);
    log._timer = setTimeout(()=>node.classList.remove('show'), 2200);
  }
}

let dialogReturnFocus = null;
function showDialog(title, body, actions, portraitKey='player'){
  if(!modal) dialogReturnFocus = document.activeElement;
  dismissBattleResult();
  modal = true;
  $('modal').classList.remove('pet-dialog','lesson-dialog');
  $('lessonBoard')?.remove();
  keys.clear();
  pending = null; moveTarget = null; moveQueue = [];
  $('mt').textContent = title;
  $('md').textContent = body;
  $('mportrait').innerHTML = portraitSvg(portraitKey);
  const area = $('ma');
  area.replaceChildren();
  actions.forEach(([label,fn])=>{
    const b=document.createElement('button');
    b.textContent=label;
    b.onclick=fn;
    area.appendChild(b);
  });
  $('modal').classList.remove('hidden');
  area.querySelector('button')?.focus({preventScroll:true});
}

function closeDialog(){
  modal = false;
  $('modal').classList.add('hidden');
  const target = dialogReturnFocus;
  dialogReturnFocus = null;
  (target && target !== document.body && target.isConnected && target.getClientRects().length ? target : canvas).focus({preventScroll:true});
  keys.clear();
  updateUI();
  save();
}


// Keep keyboard navigation inside ordinary dialogs; lessons provide their own trap.
window.addEventListener('keydown', event=>{
  if(!modal || event.key!=='Tab' || $('modal').classList.contains('lesson-dialog')) return;
  const buttons=[...$('modal').querySelectorAll('button:not(:disabled), input:not(:disabled)')].filter(el=>el.getClientRects().length);
  if(!buttons.length) return;
  const first=buttons[0], last=buttons[buttons.length-1];
  if(event.shiftKey && (document.activeElement===first || !$('modal').contains(document.activeElement))){event.preventDefault();last.focus();}
  else if(!event.shiftKey && (document.activeElement===last || !$('modal').contains(document.activeElement))){event.preventDefault();first.focus();}
});
