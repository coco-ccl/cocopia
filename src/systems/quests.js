function intro(){
  showDialog(
    '입학식',
    '오늘은 당신이 별빛 마법학교에 입학하는 날입니다.\n원하는 속성을 선택하고 교장 루멘을 찾아가세요.',
    Object.entries(elements).map(([id, e]) => [ `${e.emoji} ${e.label}`, ()=>{ s.element=id; s.started=true; closeDialog(); log('교장 루멘을 찾아가 입학 인사를 해보세요.'); }]),
    'player'
  );
}

function visibleObjects(){
  return zones[s.zone].objects.filter(o => {
    if(o.id==='boss' && s.boss) return false;
    if(s.defeated.includes(o.id) && !(s.quest>=3 && o.id.startsWith('slime'))) return false;
    return true;
  });
}

function blocked(x,y){
  if(x < 26 || x > FIELD_W-26 || y < 44 || y > FIELD_H-22) return true;
  return zones[s.zone].blocks.some(([bx,by,bw,bh]) => x>bx && x<bx+bw && y>by && y<by+bh);
}

function nearestInteractive(){
  let best = null, dist = 9999;
  for(const o of visibleObjects()){
    const d = Math.hypot(o.x-s.px, o.y-s.py);
    if(d < 72 && d < dist){ best=o; dist=d; }
  }
  return best;
}

function setZone(id, spawn){
  s.zone = id;
  [s.px, s.py] = spawn;
  moveTarget = null; moveQueue = []; pending = null;
  updateUI(); save();
  log(`${zones[id].name}에 도착했습니다.`);
}

function handleDoor(o){
  if(o.id==='forest' && s.zone==='school' && s.quest < 2){ log('먼저 교실에서 기본 마법을 배우세요.'); return; }
  if(o.id==='cave' && s.quest < 4){ log('숲의 수호자와 먼저 대화하세요.'); return; }
  setZone(o.to, o.spawn);
}

function interactObject(o){
  if(!o) return;
  if(o.id==='shop'){openShop();return;}
  if(o.type==='door'){ handleDoor(o); return; }
  if(o.type==='enemy'){ startBattle(o); return; }

  if(o.id==='principal'){
    if(s.quest===0){
      showDialog('교장 루멘', '어서 오렴, 신입생. 오늘은 네가 처음으로 마법을 배우는 날이란다.\n왼쪽의 마법 교실에서 엘라 선생님께 기본 마법을 배워 오너라.', [
        ['입학 시험을 받겠습니다', ()=>{ s.quest=1; s.good+=20; closeDialog(); log('교실로 가서 마법을 배우세요.'); }],
        ['닫기', closeDialog]
      ], 'principal');
      return;
    }
    if(s.quest===5){
      showDialog('교장 루멘', '훌륭하구나! 숲과 동굴의 시험을 모두 통과했구나.\n이제 너는 정식으로 별빛 마법학교의 학생이다.', [
        ['시험 완료!', ()=>{ s.quest=6; s.good+=30; s.pin+=40; closeDialog(); log('입학 시험을 마쳤어요! 교실에서 새 마법을 배울 수 있습니다.'); }]
      ], 'principal');
      return;
    }
    showDialog('교장 루멘', '별빛은 늘 네 안에 있단다. 지금 해야 할 일을 먼저 해보렴.', [['닫기', closeDialog]], 'principal');
    return;
  }

  if(o.id==='teacher'){
    if(s.quest===1 && !s.spells.includes('basic')){
      showDialog('엘라 선생님', `좋아요. ${elements[s.element].label} 속성의 기본 마법을 가르쳐 줄게요.\n선행 점수 20점을 사용해 배울 수 있어요.`, [
        ['기본 마법 배우기 (20점)', ()=>{
          if(s.good < 20){ log('선행 점수가 부족합니다.'); closeDialog(); return; }
          s.good -= 20; s.spells.push('basic'); s.quest = 2; closeDialog(); log(`기본 마법 ${elements[s.element].spell}을 배웠습니다! 이제 숲으로 가세요.`);
        }],
        ['닫기', closeDialog]
      ], 'teacher');
      return;
    }
    if(s.quest===6 && !s.spells.includes('advanced')){
      showDialog('엘라 선생님', '입학 시험을 통과했으니 고급 마법을 익힐 자격이 생겼어요.\n선행 점수 25점으로 “별빛 폭발”을 배우겠어요?', [
        ['고급 마법 배우기 (25점)', ()=>{
          if(s.good < 25){ log('선행 점수가 부족합니다.'); closeDialog(); return; }
          s.good -= 25; s.spells.push('advanced'); s.quest=7; closeDialog(); log('고급 마법 습득! 에피소드 1의 모든 미션을 완료했습니다.');
        }],
        ['닫기', closeDialog]
      ], 'teacher');
      return;
    }
    if(s.spells.includes('basic')){openRuneLesson();return;}
    showDialog('엘라 선생님', '집중해요. 마법은 재능보다 마음가짐이 중요하답니다.', [['닫기', closeDialog]], 'teacher');
    return;
  }

  if(o.id==='guardian'){
    if(s.quest===3){
      showDialog('숲의 수호자', '동굴 깊은 곳에서 불길한 마력이 느껴진다.\n봉인된 동굴로 들어가 그림자 골렘을 막아다오.', [
        ['동굴 조사 임무 받기', ()=>{ s.quest=4; closeDialog(); log('동굴로 이동해 그림자 골렘을 처치하세요.'); }]
      ], 'guardian');
      return;
    }
    showDialog('숲의 수호자', '별빛은 숲을 지키고, 숲은 별빛을 지킨다.', [['닫기', closeDialog]], 'guardian');
  }
}



