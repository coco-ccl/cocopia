document.querySelectorAll('[data-act]').forEach(btn => btn.onclick = ()=> playerAction(btn.dataset.act));

$('bag').onclick = ()=>openGear();
$('magic').onclick = ()=>{
  if(B || modal) return;
  const list=[];
  if(s.spells.includes('basic')) list.push(`${elements[s.element].emoji} ${elements[s.element].spell} · MP 8`);
  if(s.spells.includes('advanced')) list.push('✦ 별빛 폭발 · MP 8');
  if(s.spells.includes('lunar')) list.push('☾ 달빛 심판 · MP 8');
  const actions=[['마법 수업 기록',openLessonRecord],['닫기',closeDialog]];
  if(s.spells.includes('basic')&&safe162.has(s.zone)){
    actions.unshift(['서리 슬라임 연습 (보상 없음)',()=>{closeDialog();startBattle({id:'frostSlime',name:'서리 슬라임',training:true});}]);
    actions.unshift(['타이밍 방어 연습',()=>{closeDialog();startBattle({id:'frostSlime',name:'서리 슬라임',training:true,practiceGuard:true});}]);
  }
  showDialog('마법책', (list.length?list.join('\n'):'아직 배운 마법이 없습니다.')+'\n\n타이밍 연습: 큰 공격의 마지막 빛에 맞춰 방어하면 바로 반격할 수 있어요. 연습도 HP·MP와 아이템을 소모하며 보상은 없어요.\n\n불꽃 → 대지 → 얼음 → 불꽃: 유리하면 피해 +20%, 불리하면 −15%.\n기본 마법: 화상(2×4초), 빙결(1.5초), 중독(1×4초). 방어는 다음 공격 피해를 줄이고 상태 이상을 막습니다.', actions, 'player');
};
$('map').onclick = ()=>{
  if(B || modal) return;
  showDialog('지역 안내', `마법학교 정원 ↔ 마법 교실\n마법학교 정원 ↔ 별빛 숲 ↔ 별빛 동굴\n현재 위치: ${zones[s.zone].name}`, [['닫기', closeDialog]], 'player');
};
$('reset').onclick = ()=>{
  if(confirm('진행 상황을 초기화할까요?')){
    s = freshState();
    B = null; pending = null; moveTarget = null; moveQueue = [];
    $('battle').classList.add('hidden');
    updateUI(); save(); intro();
  }
};

function guideTarget(){
 if(B||modal)return;
 normalizeQuest(); if(s.quest===7){updateUI();log('모든 미션을 완료했습니다.');return;}
 const zone=['school','class','forest','forest','cave','school','class'][s.quest];
 const goal=['principal','teacher','slime1','guardian','boss','principal','teacher'][s.quest];
 let o;
 if(s.zone===zone) o=visibleObjects().find(o=>o.id===goal)||(s.quest===2?visibleObjects().find(o=>o.type==='enemy'):null);
 else {const next=s.zone==='class'?'school':s.zone==='cave'?'forest':s.zone==='forest'?(zone==='cave'?'cave':'school'):(zone==='class'?'class':'forest');o=visibleObjects().find(o=>o.to===next);}
 if(o){log('이동 목표: '+o.name);clickMove(o.x,o.y,o);}
}
$('guide').onclick = guideTarget;
$('interact').onclick = ()=>{ if(B || modal) return; const o = nearestInteractive(); if(o) interactObject(o); };

canvas.addEventListener('pointerdown', e=>{
  if(B || modal) return;
  const rect = canvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * FIELD_W / rect.width;
  const y = (e.clientY - rect.top) * FIELD_H / rect.height;
  const obj = visibleObjects().slice().reverse().find(o => Math.abs(o.x-x)<42 && y>o.y-(o.type==='npc'?90:65) && y<o.y+36);
  clickMove(x, y, obj || null);
});

function clearLine(a,b){const d=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let i=0;i<=Math.max(1,Math.ceil(d/4));i++){const t=i/Math.max(1,Math.ceil(d/4));if(blocked(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t))return false;}return true;}
function route(x,y,obj){
 const step=15, start=[s.px,s.py], goal=[x,y];
 const id=p=>p.join(','), q=[start], prev=new Map([[id(start),null]]);let best=start;
 const dist=p=>Math.hypot(p[0]-x,p[1]-y);
 for(let i=0;i<q.length;i++){const p=q[i];if(dist(p)<dist(best))best=p;if(obj?dist(p)<40:clearLine(p,goal)){best=p;break;}
 const gx=Math.round(p[0]/step)*step,gy=Math.round(p[1]/step)*step;
 for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const n=[gx+dx*step,gy+dy*step];if(prev.has(id(n))||!clearLine(p,n))continue;prev.set(id(n),p);q.push(n);}}
 const end=best, out=[];while(prev.get(id(best))){out.unshift(best);best=prev.get(id(best));}if(!obj&&clearLine(end,goal))out.push(goal);return out;
}
function clickMove(x,y,obj){
 if(B||modal)return;keys.clear();pending=null;moveQueue=[];moveTarget=null;
 if(obj&&Math.hypot(obj.x-s.px,obj.y-s.py)<65){interactObject(obj);return;}
 pending=obj;moveQueue=route(x,y,obj);moveTarget=moveQueue.shift()||null;
 if(!moveTarget){pending=null;log('이동 가능한 위치를 선택하세요.');}
}
window.addEventListener('blur',()=>keys.clear());
window.addEventListener('keydown', e=>{
  if(modal) return;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D','e','E'].includes(e.key)) e.preventDefault();
  if(e.key==='e' || e.key==='E'){ if(!B && !modal){ const o=nearestInteractive(); if(o) interactObject(o); } return; }
  keys.add(e.key.toLowerCase());
});
window.addEventListener('keyup', e=> keys.delete(e.key.toLowerCase()));

