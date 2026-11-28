/* First optional lesson: teacher briefing → runes → real ATB practice → record. */
const lessonRunes={focus:['◇','집중'],gather:['✦','모으기'],release:['↗','풀어내기']};
function runeLesson(){return s.lessons.runeBasics;}
function lessonDialog(title,body,actions){
  showDialog(title,body,actions,'teacher');
  $('modal').classList.add('lesson-dialog');
  $('ma').querySelector('button')?.focus({preventScroll:true});
}
function openLessonRecord(){
  const lesson=runeLesson();
  const status={new:'아직 시작하지 않았어요',runes:`룬 연습 ${lesson.step}/3`,practice:'실습 전투에 도전할 차례',complete:'수료'}[lesson.phase];
  lessonDialog('마법 수업 기록',`첫 수업 · 마력의 세 걸음\n${status}${lesson.bestMistakes!==null?'\n수료 인장 ✦ · 최소 룬 실수 '+lesson.bestMistakes+'회\n전투 문양 강화 사용 가능':''}\n\n기본 마법을 배운 뒤 마법 교실의 엘라 선생님에게 수업을 받을 수 있어요.`,[
    ...(s.zone==='class'&&s.spells.includes('basic')?[['엘라 선생님 수업',openRuneLesson]]:[['교실로 길 안내',()=>{closeDialog();guideTo13('class');}]]),
    ['닫기',closeDialog]
  ]);
}
function openRuneLesson(){
  if(B||!s.spells.includes('basic')||s.zone!=='class')return;
  const lesson=runeLesson();
  const status=lesson.phase==='complete'?'이미 수료한 수업이에요. 다시 연습해도 인장은 유지돼요.':lesson.phase==='new'?'마력을 다루는 세 걸음을 배워 봐요.':`이어서 배울 수 있어요. 현재 단계: ${lesson.phase==='runes'?'룬 연습':'실습 전투'}.`;
  lessonDialog('엘라의 마법 수업',`첫 수업 · 마력의 세 걸음\n${status}\n\n① 집중 → ② 모으기 → ③ 풀어내기\n룬을 순서대로 연결한 뒤, 실습에서 기본 마법을 한 번 이상 사용하고 승리하세요.\n\n실습은 HP·MP와 아이템을 실제로 소모해요. 수료하면 전투에서 문양 강화를 사용할 수 있어요.`,[
    [lesson.phase==='new'?'수업 시작':lesson.phase==='complete'?'다시 연습': '수업 이어하기',()=>{
      if(['new','complete'].includes(lesson.phase)){s.lessons.runeBasics={...lesson,...LessonRules.fresh(),phase:'runes',bestMistakes:lesson.bestMistakes};save();}
      if(runeLesson().phase==='practice')showLessonPractice();else showLessonRunes();
    }],['수업 기록',openLessonRecord],['나중에',closeDialog]
  ]);
}
function showLessonRunes(message='룬을 올바른 순서로 연결하세요.',focusRune){
  const lesson=runeLesson();
  lessonDialog('마력의 세 걸음 · 룬 연습',`집중 → 모으기 → 풀어내기\n마음을 가라앉히고, 별빛을 모아, 지팡이 끝으로 보내세요.`,[['나중에 이어하기',closeDialog]]);
  const board=document.createElement('section');board.id='lessonBoard';board.setAttribute('aria-label','룬 연결 연습');
  const progress=document.createElement('p');progress.className='lesson-progress';progress.setAttribute('role','status');progress.textContent=`${message} · ${lesson.step}/3 · 실수 ${lesson.mistakes}회`;board.append(progress);
  const path=document.createElement('ol');path.className='lesson-path';
  LessonRules.order.forEach((id,i)=>{const n=document.createElement('li');n.classList.toggle('done',i<lesson.step);n.textContent=i<lesson.step?`${lessonRunes[id][0]} ${lessonRunes[id][1]}`:`${i+1} · ?`;path.append(n);});board.append(path);
  const choices=document.createElement('div');choices.className='lesson-runes';
  for(const id of ['release','focus','gather']){
    const button=document.createElement('button');button.dataset.rune=id;button.setAttribute('aria-label',lessonRunes[id][1]);
    const symbol=document.createElement('span');symbol.setAttribute('aria-hidden','true');symbol.textContent=lessonRunes[id][0];button.append(symbol,document.createTextNode(lessonRunes[id][1]));
    button.onclick=()=>{
      const before=runeLesson();s.lessons.runeBasics=LessonRules.choose(before,id);save();
      if(runeLesson().phase==='practice')showLessonPractice();
      else showLessonRunes(LessonRules.order[before.step]!==id?'순서가 흐트러졌어요. 집중부터 다시 해볼까요?':'별빛이 연결됐어요!',id);
    };choices.append(button);
  }
  board.append(choices);$('md').after(board);
  board.querySelector(`[data-rune="${focusRune||'focus'}"]`).focus({preventScroll:true});
}
function showLessonPractice(message='룬 연결 성공! 이제 마법을 직접 펼쳐 봐요.'){
  lessonDialog('마력의 세 걸음 · 실습',`${message}\n\n목표: 기본 마법을 한 번 이상 사용하고 서리 슬라임에게 승리하기.\n지팡이와 동료의 도움을 함께 사용해도 괜찮아요.\n현재 HP ${s.hp}/100 · MP ${s.mp}/50\n\nHP 1 이상·MP 8 이상이 필요해요. 부족하면 양호실에서 회복한 뒤 돌아오세요.`,[
    ['실습 시작',startLessonPractice],['나중에 이어하기',closeDialog]
  ]);
  $('ma').firstElementChild.disabled=s.hp<1||s.mp<8;
  if($('ma').firstElementChild.disabled)$('ma').lastElementChild.focus({preventScroll:true});
}
function startLessonPractice(){
  if(B||s.zone!=='class'||!s.spells.includes('basic')||runeLesson().phase!=='practice'||s.hp<1||s.mp<8)return;
  s.selectedSpell='basic';closeDialog();
  startBattle({id:'frostSlime',name:'실습 서리 슬라임',training:true,lessonId:'runeBasics'});
}
function finishLessonPractice(win,usedBasic){
  s.lessons.runeBasics=LessonRules.complete(runeLesson(),win,usedBasic);save();
  if(runeLesson().phase==='complete'){
    lessonDialog('첫 수업 수료!',`✦ 마력의 세 걸음 · 수료 인장\n\n룬 연결과 기본 마법 실습을 모두 마쳤어요.\n이번 룬 실수 ${runeLesson().mistakes}회 · 최소 실수 ${runeLesson().bestMistakes}회\n\n전투에서 ‘문양 강화’가 열렸어요!\n집중 → 모으기 → 풀어내기를 연결하면 MP 8로 기본 마법의 피해가 20% 증가해요.\n다시 연습해도 해금과 수료 기록은 유지돼요.`,[['교실로 돌아가기',closeDialog],['수업 기록',openLessonRecord]]);
  }else showLessonPractice(win?'승리했어요! 다음에는 기본 마법도 한 번 사용해 보세요.':'괜찮아요. 회복한 뒤 다시 도전할 수 있어요.');
}
window.addEventListener('keydown',event=>{
  if(!modal||!$('modal').classList.contains('lesson-dialog'))return;
  if(event.key==='Escape'){event.preventDefault();closeDialog();return;}
  if(event.key!=='Tab')return;
  const controls=[...$('modal').querySelectorAll('button:not(:disabled)')];
  const first=controls[0],last=controls[controls.length-1];
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
});
