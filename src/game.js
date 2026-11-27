
const $ = id => document.getElementById(id);
const canvas = $('field');
const ctx = canvas.getContext('2d');
const FIELD_W=960, FIELD_H=580;
canvas.width=FIELD_W*2; canvas.height=FIELD_H*2;
ctx.setTransform(2,0,0,2,0,0);
ctx.imageSmoothingEnabled=true; ctx.imageSmoothingQuality='high';
const STORAGE_KEY = 'starlight-demo-v4';

const elements = {
  fire: { label:'불꽃', spell:'화염구', color:'#d76543', emoji:'🔥' },
  ice: { label:'얼음', spell:'얼음 화살', color:'#5fa9dc', emoji:'❄️' },
  earth: { label:'대지', spell:'바위 탄환', color:'#7ea056', emoji:'🌿' }
};

const missions = [
  '교장 루멘에게 입학 인사를 하세요.',
  '마법 교실에서 엘라 선생님에게 기본 마법을 배우세요.',
  '별빛 숲에서 이끼 슬라임 3마리를 물리치세요.',
  '숲의 수호자에게 말을 걸어 동굴을 조사하세요.',
  '별빛 동굴의 그림자 골렘을 물리치세요.',
  '교장 루멘에게 돌아가 임무를 보고하세요.',
  '입학 시험 완료! 교실에서 고급 마법을 배울 수 있어요.',
  '입학 시험 완료! 교장 루멘에게 새 임무를 받으세요.'
];

function freshState(){
  return {
    name:'신입생', element:'fire', started:false,
    zone:'school', px:460, py:470,
    hp:100, mp:50, level:1, xp:0,
    pin:20, good:0, potions:3, manaPotions:0,
    quest:0, kills:0, spells:[], boss:false, defeated:[], pets:[], gear:[], equipped:{}
  };
}

let s = freshState();
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if(saved && saved.started) s = {...freshState(), ...saved};
} catch(e){}
function normalizeQuest(){ if(s.quest===6 && s.spells.includes('advanced')) s.quest=7; if(s.quest===1 && s.spells.includes('basic')) s.quest=2; }
normalizeQuest();

let modal = false;
let B = null;
let pending = null;
let moveTarget = null;
let moveQueue = [];
let keys = new Set();
let last = performance.now();
let walkTick = 0;

const zones = {
  school: {
    name:'마법학교 중앙 정원',
    ground:'#93b687',
    objects:[
      {id:'shop', type:'npc', name:'마법 도구점', x:320, y:410, color:'#b18a55', icon:'◆'},
      {id:'principal', type:'npc', name:'교장 루멘', x:480, y:410, color:'#a48dd1', icon:'✦'},
      {id:'class', type:'door', name:'마법 교실', x:170, y:278, to:'class', spawn:[480,480]},
      {id:'forest', type:'door', name:'별빛 숲', x:865, y:270, to:'forest', spawn:[95,455]}
    ],
    blocks:[
      [0,0,960,225], [410,225,225,145], [0,470,270,110], [700,470,260,110]
    ]
  },
  class: {
    name:'마법 교실',
    ground:'#d0bc9a',
    objects:[
      {id:'teacher', type:'npc', name:'엘라 선생님', x:475, y:302, color:'#6a98c4', icon:'✧'},
      {id:'school', type:'door', name:'학교 정원', x:480, y:520, to:'school', spawn:[175,310]}
    ],
    blocks:[
      [0,0,960,250], [0,250,255,330], [740,250,220,330]
    ]
  },
  forest: {
    name:'별빛 숲',
    ground:'#73966f',
    objects:[
      {id:'school', type:'door', name:'학교로', x:85, y:470, to:'school', spawn:[845,300]},
      {id:'guardian', type:'npc', name:'숲의 수호자', x:710, y:310, color:'#8ab86c', icon:'♣'},
      {id:'cave', type:'door', name:'봉인된 동굴', x:850, y:245, to:'cave', spawn:[100,470]},
      {id:'slime1', type:'enemy', name:'이끼 슬라임', x:265, y:340},
      {id:'slime2', type:'enemy', name:'이끼 슬라임', x:495, y:350},
      {id:'slime3', type:'enemy', name:'이끼 슬라임', x:590, y:325}
    ],
    blocks:[
      [0,0,960,215], [0,215,100,205], [890,215,70,365]
    ]
  },
  cave: {
    name:'별빛 동굴',
    ground:'#6e7181',
    objects:[
      {id:'forest', type:'door', name:'숲으로', x:90, y:470, to:'forest', spawn:[810,290]},
      {id:'boss', type:'enemy', name:'그림자 골렘', x:670, y:315, boss:true}
    ],
    blocks:[
      [0,0,960,210], [0,210,95,200], [865,210,95,370]
    ]
  }
};

function save(){
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    if($('saveinfo')) $('saveinfo').textContent = '✓ 로컬 자동 저장';
    if($('saveBadge')) $('saveBadge').textContent = '✓ 자동 저장 완료';
  } catch(e) {
    if($('saveinfo')) $('saveinfo').textContent = '저장 불가';
    if($('saveBadge')) $('saveBadge').textContent = '저장 실패';
  }
}

function updateUI(){
  normalizeQuest();
  const completed=s.quest===13;
  for(const id of ['guide','guideHud']) if($(id)) {$(id).disabled=completed; $(id).textContent=completed?'모든 미션 완료':'목표로 이동';}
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
  {const n=$('statusPortrait');if(n.dataset.element!==s.element){n.innerHTML=portraitSvg('player');n.dataset.element=s.element;}}
  $('quest').textContent = missions[s.quest] + (s.quest===2 ? ` (${s.kills}/3)` : '');

  if($('hudPortrait')) {const n=$('hudPortrait');if(n.dataset.element!==s.element){n.innerHTML=portraitSvg('player');n.dataset.element=s.element;}}
  if($('hudName')) $('hudName').textContent = s.name;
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
  if($('hudZone')) $('hudZone').textContent = zones[s.zone].name;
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

function showDialog(title, body, actions, portraitKey='player'){
  modal = true;
  $('modal').classList.remove('pet-dialog');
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
}

function closeDialog(){
  modal = false;
  $('modal').classList.add('hidden');
  updateUI();
  save();
}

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



const PORTRAITS = {
  player_fire: `./assets/portraits/player_fire.webp`,
  player_ice: `./assets/portraits/player_ice.webp`,
  player_earth: `./assets/portraits/player_earth.webp`,
  principal: `./assets/portraits/principal.webp`,
  teacher: `./assets/portraits/teacher.webp`,
  guardian: `./assets/portraits/guardian.webp`
};

function portraitAsset(kind='player'){
  if(kind==='player'){
    if(s.element==='ice') return PORTRAITS.player_ice;
    if(s.element==='earth') return PORTRAITS.player_earth;
    return PORTRAITS.player_fire;
  }
  return PORTRAITS[kind] || PORTRAITS.player_fire;
}

function portraitSvg(kind='player'){
  if(kind==='slime'||kind==='golem'||kind==='archiveBoss') return `<img src="${monsterArt[kind]}" alt="${kind==='slime'?'이끼 슬라임':'그림자 골렘'}">`;
  return `<img src="${portraitAsset(kind)}" alt="portrait">`;
}

function battlePortrait(kind, color){
  if(kind==='slime'){
    return `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="gs" cx="50%" cy="30%"><stop offset="0" stop-color="#dff3a8"/><stop offset="1" stop-color="#7db85b"/></radialGradient></defs><ellipse cx="90" cy="156" rx="48" ry="10" fill="#1c2d2766"/><path d="M42 118 Q28 82 50 58 Q63 28 90 28 Q121 26 134 58 Q154 83 138 118 Q90 146 42 118Z" fill="url(#gs)" stroke="#44684a" stroke-width="4"/><ellipse cx="71" cy="84" rx="6" ry="9" fill="#394d43"/><ellipse cx="108" cy="84" rx="6" ry="9" fill="#394d43"/><path d="M78 102 Q90 114 102 102" fill="none" stroke="#394d43" stroke-width="4" stroke-linecap="round"/><ellipse cx="63" cy="63" rx="12" ry="6" fill="#f0f7c7" opacity=".8"/></svg>`;
  }
  if(kind==='golem'){
    return `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg"><ellipse cx="90" cy="158" rx="55" ry="12" fill="#1d203566"/><path d="M42 144 L34 106 L58 78 L70 46 L112 46 L124 77 L148 106 L140 144 L111 138 L102 100 L78 100 L69 138Z" fill="#78738a" stroke="#403b50" stroke-width="5"/><path d="M64 42 L72 18 L108 18 L118 42 L108 68 L70 68Z" fill="#9e97aa" stroke="#403b50" stroke-width="4"/><path d="M74 44 L83 48 M97 48 L106 44" stroke="#ff9cad" stroke-width="6" stroke-linecap="round"/><path d="M82 80 L98 96 L82 112 L66 96Z" fill="#c490ea"/></svg>`;
  }
  return wizardSvg(color);
}

function wizardSvg(color){
  return `<svg viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg"><ellipse cx="90" cy="158" rx="42" ry="10" fill="#1d203066"/><path d="M78 84 L102 84 L112 146 L96 146 L90 112 L84 146 L68 146Z" fill="#59495c"/><path d="M56 86 Q90 50 124 86 L112 144 L68 144Z" fill="${color}" stroke="#4b3d52" stroke-width="4"/><circle cx="90" cy="60" r="20" fill="#efd1aa" stroke="#4b3d52" stroke-width="3"/><path d="M67 58 Q90 10 113 58" fill="#5d4c3f"/><path d="M62 46 L90 8 L118 46 Z" fill="${color}" stroke="#4b3d52" stroke-width="4"/><path d="M78 60 H84 M96 60 H102" stroke="#4a403b" stroke-width="4" stroke-linecap="round"/><path d="M84 72 Q90 76 96 72" fill="none" stroke="#b86c6c" stroke-width="3"/><path d="M48 96 L70 106 M132 96 L110 106" stroke="#4b3d52" stroke-width="6" stroke-linecap="round"/></svg>`;
}

function startBattle(enemy){
  pending = null; moveTarget = null; moveQueue = [];
  B = { enemy, hp: enemy.id==='archiveBoss'?180:enemy.boss ? 120 : 42, max: enemy.id==='archiveBoss'?180:enemy.boss ? 120 : 42, pg:0, eg:0, guard:false };
  $('battle').classList.remove('hidden');
  $('pn').textContent = s.name;
  $('en').textContent = enemy.name;
  $('pa').innerHTML = `<img src="${sdSprites[s.element].src}" alt="신입 마법사">`;
  $('ea').innerHTML = portraitSvg(enemy.id==='archiveBoss'?'archiveBoss':enemy.boss ? 'golem' : 'slime');
  initPetBattle();
  $('bl').textContent = enemy.name + ' 등장!';
  updateBattleUI();
}

function endBattle(win){
  const enemy = B.enemy;
  const previousLevel162=s.level;
  B = null;
  $('battle').classList.add('hidden');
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
  document.querySelectorAll('[data-act]').forEach(btn => {
    btn.disabled = B.resolving || B.pg < 100 || (btn.dataset.act==='spell' && (!s.spells.length || s.mp<8)) || (btn.dataset.act==='potion' && !s.potions) || (btn.dataset.act==='manaPotion' && (!s.manaPotions || s.mp>=50));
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

function playSpellEffect(){
 const battle=$('battle'), rect=battle.getBoundingClientRect(), p=$('pa').getBoundingClientRect(), e=$('ea').getBoundingClientRect();
 const center=r=>[r.left+r.width/2-rect.left,r.top+r.height/2-rect.top];
 const [sx,sy]=center(p),[ex,ey]=center(e);
 const advanced=s.spells.includes('advanced');
 const [symbol,color]=advanced?['✦','#ffe9aa']:({fire:['🔥','#ffad52'],ice:['❄','#9eeaff'],earth:['◆','#b0d887']}[s.element]);
 const layer=document.createElement('div');layer.className='spell-fx';
 for(const [k,v] of Object.entries({'--sx':sx+'px','--sy':sy+'px','--ex':ex+'px','--ey':ey+'px','--glow':color}))layer.style.setProperty(k,v);
 const ring=document.createElement('div');ring.className='spell-ring';ring.style.left=sx+'px';ring.style.top=sy+'px';layer.append(ring);
 const shot=document.createElement('div');shot.className='spell-shot';shot.textContent=symbol;shot.style.color=color;layer.append(shot);
 for(let i=0;i<16;i++){const spark=document.createElement('i');spark.className='spell-spark';const a=i*Math.PI/8,r=40+(i%4)*15;spark.style.setProperty('--dx',Math.cos(a)*r+'px');spark.style.setProperty('--dy',Math.sin(a)*r+'px');layer.append(spark);}
 battle.append(layer);$('pa').classList.add('cast-pulse');setTimeout(()=>{layer.remove();$('pa').classList.remove('cast-pulse');},1000);
}

function playerAction(kind){
  if(!B || B.resolving || B.pg < 100) return;
  let damage = 0;
  let label = '';
  if(kind==='flee'){
    $('battle').classList.add('hidden');
    B = null;
    s.px = Math.max(40, s.px-40);
    log('전투에서 도망쳤습니다.');
    save();
    return;
  }
  if(kind==='attack'){ damage = 12 + s.level*2 + gearStats().attack; label='지팡이 공격'; }
  if(kind==='spell'){
    if(!s.spells.length || s.mp < 8) return;
    s.mp -= 8;
    damage = (s.spells.includes('lunar') ? 60 : s.spells.includes('advanced') ? 45 : 29 + s.level*2) + gearStats().magic;
    label = s.spells.includes('lunar') ? '달빛 심판' : s.spells.includes('advanced') ? '별빛 폭발' : elements[s.element].spell;
  }
  if(kind==='potion'){
    if(!s.potions) return;
    s.potions--;
    s.hp = Math.min(100, s.hp+45);
    label='회복 물약 사용';
  }
  if(kind==='manaPotion'){
    if(!s.manaPotions || s.mp>=50) return;
    s.manaPotions--; s.mp=Math.min(50,s.mp+25); label='마나 물약 사용'; save(); updateUI();
  }
  if(kind==='guard'){
    B.guard = true;
    label='방어 태세';
  }

  B.pg = 0;
  if(kind==='spell'){
    const current=B; B.resolving=true; playSpellEffect(); motion($('pa'),'cast'); $('bl').textContent=label+' 시전 중…'; updateBattleUI();
    setTimeout(()=>{if(B!==current)return; B.hp=Math.max(0,B.hp-damage); $('bl').textContent=label+'! '+damage+' 피해'; motion($('ea'),'hurt'); hitAt($('ea'),damage); updateBattleUI(); setTimeout(()=>{if(B!==current)return; B.resolving=false; if(B.hp===0)endBattle(true);else updateBattleUI();},420);},550);return;
  }
  if(damage){
    const current=B; B.resolving=true; motion($('pa'),'attack'); updateBattleUI();
    setTimeout(()=>{if(B!==current)return; B.hp=Math.max(0,B.hp-damage); $('bl').textContent=`${label}! ${damage} 피해`; motion($('ea'),'hurt');hitAt($('ea'),damage);updateBattleUI();
      setTimeout(()=>{if(B!==current)return;B.resolving=false;if(B.hp===0)endBattle(true);else updateBattleUI();},350);},280);return;
  }
  motion($('pa'),kind==='guard'?'guard':'heal');$('bl').textContent=label;updateBattleUI();

}

document.querySelectorAll('[data-act]').forEach(btn => btn.onclick = ()=> playerAction(btn.dataset.act));

$('bag').onclick = ()=>openGear();
$('magic').onclick = ()=>{
  if(B || modal) return;
  const list=[];
  if(s.spells.includes('basic')) list.push(`${elements[s.element].emoji} ${elements[s.element].spell} · MP 8`);
  if(s.spells.includes('advanced')) list.push('✦ 별빛 폭발 · MP 8');
  if(s.spells.includes('lunar')) list.push('☾ 달빛 심판 · MP 8');
  showDialog('마법책', list.length ? list.join('\n') : '아직 배운 마법이 없습니다.', [['닫기', closeDialog]], 'player');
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
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D','e','E'].includes(e.key)) e.preventDefault();
  if(e.key==='e' || e.key==='E'){ if(!B && !modal){ const o=nearestInteractive(); if(o) interactObject(o); } return; }
  keys.add(e.key.toLowerCase());
});
window.addEventListener('keyup', e=> keys.delete(e.key.toLowerCase()));

function bgSky(){
  const g = ctx.createLinearGradient(0,0,0,300);
  g.addColorStop(0, '#b7d6f3');
  g.addColorStop(1, '#eef5ff');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,FIELD_W,300);
}

function drawSchoolBackground(){
  bgSky();
  const g = ctx.createLinearGradient(0,250,0,580);
  g.addColorStop(0, '#9bc282');
  g.addColorStop(1, '#638357');
  ctx.fillStyle = g;
  ctx.fillRect(0,250,FIELD_W,330);

  // main castle illustration
  drawBuilding(60,65,320,150,true);
  drawBuilding(580,65,320,150,true);
  drawTower(408,58,144,170);
  ctx.fillStyle = '#d1bf9a'; ctx.fillRect(390,220,180,360);
  ctx.fillRect(0,205,FIELD_W,48);
  ctx.fillRect(420,205,120,360);
  ctx.fillRect(420,418,540,70);

  // fountain
  ctx.fillStyle='#9b8c70'; ellipse(480,212,60,16);
  ctx.fillStyle='#8ac6da'; ellipse(480,206,46,12);
  ctx.strokeStyle='#daf5ff'; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(480,204); ctx.lineTo(480,176); ctx.stroke();
  ctx.beginPath(); ctx.arc(480,172,4,0,Math.PI*2); ctx.fillStyle='#effbff'; ctx.fill();

  // flowers
  for(let i=0;i<55;i++){
    const x = (i*117+37)%FIELD_W;
    const y = 286 + (i*71)%250;
    if(x>390 && x<570 && y>230) continue;
    ellipse(x,y,3,2,['#f7d1e7','#eed0a3','#d8ceef'][i%3]);
  }
}

function drawBuilding(x,y,w,h,entrance=false){
  ctx.fillStyle='#d9c6a1'; ctx.fillRect(x,y,w,h);
  ctx.fillStyle='#756684';
  ctx.beginPath(); ctx.moveTo(x-18,y); ctx.lineTo(x+w/2,y-56); ctx.lineTo(x+w+18,y); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#8d7a96';
  ctx.beginPath(); ctx.moveTo(x-18,y); ctx.lineTo(x+w/2,y-56); ctx.lineTo(x+w/2,y-8); ctx.lineTo(x+8,y+10); ctx.closePath(); ctx.fill();
  for(let wx=x+24; wx<x+w-10; wx+=58){
    ctx.fillStyle='#f1e6c9'; ctx.fillRect(wx,y+36,26,46);
    ctx.fillStyle='#7394a6'; ctx.fillRect(wx+3,y+39,20,40);
    ctx.fillStyle='#ddcfb1'; ctx.fillRect(wx+12,y+39,2,40);
    ctx.fillRect(wx+3,y+58,20,2);
  }
  if(entrance){
    ctx.fillStyle='#8e6f58'; ctx.fillRect(x+w/2-36,y+h-75,72,75);
    ctx.fillStyle='#694d3d'; ctx.fillRect(x+w/2-30,y+h-69,60,69);
    ctx.fillStyle='#d8b47d'; ctx.beginPath(); ctx.arc(x+w/2+18,y+h-35,3,0,Math.PI*2); ctx.fill();
  }
}
function drawTower(x,y,w,h){
  ctx.fillStyle='#d9c6a1'; ctx.fillRect(x,y,w,h);
  ctx.fillStyle='#695d7e'; ctx.beginPath(); ctx.moveTo(x-10,y); ctx.lineTo(x+w/2,y-68); ctx.lineTo(x+w+10,y); ctx.closePath(); ctx.fill();
  for(let i=0;i<3;i++){
    ctx.fillStyle='#efe2c7'; ctx.fillRect(x+24+i*34,y+55,22,48);
    ctx.fillStyle='#7295a6'; ctx.fillRect(x+27+i*34,y+58,16,42);
  }
}

function drawClassBackground(){
  const g = ctx.createLinearGradient(0,0,0,580); g.addColorStop(0,'#b9afc7'); g.addColorStop(1,'#e8d7b1');
  ctx.fillStyle = g; ctx.fillRect(0,0,FIELD_W,580);
  ctx.fillStyle='#6e627f'; ctx.fillRect(0,0,FIELD_W,72);
  ctx.fillStyle='#415e56'; ctx.fillRect(320,85,320,72);
  outlinedText('✦ 마 법 학 ✦', 480, 132, 28, '#f2e3b8');
  for(let x=0;x<FIELD_W;x+=44){ ctx.fillStyle='#8c786e55'; ctx.fillRect(x,0,1,580); }
  for(let [bx,by,bw,bh] of zones.class.blocks){
    ctx.fillStyle='#78593f'; ctx.fillRect(bx,by,bw,bh);
    ctx.fillStyle='#b88f63'; ctx.fillRect(bx+4,by+4,bw-8,bh-12);
    for(let i=0;i<4;i++){
      ctx.fillStyle=['#8b6272','#b39d6a','#648b84'][i%3]; ctx.fillRect(bx+18+i*32,by+12,18,24);
    }
  }
  // bookshelves
  drawShelf(30,92); drawShelf(828,92); drawShelf(30,278); drawShelf(828,278);
}
function drawShelf(x,y){
  ctx.fillStyle='#725038'; ctx.fillRect(x,y,70,108);
  for(let i=0;i<4;i++) ctx.fillRect(x+6,y+20+i*22,58,3);
  for(let i=0;i<10;i++){
    ctx.fillStyle=['#b87171','#7a95b6','#d3b06f','#7fa07a'][i%4];
    ctx.fillRect(x+10+(i%5)*10, y+2+Math.floor(i/5)*50, 7, 18+((i*7)%8));
  }
}

function drawForestBackground(){
  bgSky();
  const g = ctx.createLinearGradient(0,220,0,580); g.addColorStop(0,'#7eaf77'); g.addColorStop(1,'#53704e');
  ctx.fillStyle = g; ctx.fillRect(0,220,FIELD_W,360);
  for(let i=0;i<7;i++) drawTree(40+i*150,120+(i%2)*10, 1.2);
  for(let i=0;i<7;i++) drawTree(90+i*145,210+(i%3)*10, 1.45);
  ctx.fillStyle='#a29c76'; ctx.fillRect(0,420,FIELD_W,75);
  for(let i=0;i<65;i++){
    const x=(i*113+27)%FIELD_W, y=100+(i*83)%360;
    if(!blocked(x,y) && y<400) ellipse(x,y,3,2,i%2?'#d7d8a2':'#b6c99b');
  }
}

function drawCaveBackground(){
  const g = ctx.createLinearGradient(0,0,0,580); g.addColorStop(0,'#4d5875'); g.addColorStop(1,'#242737');
  ctx.fillStyle = g; ctx.fillRect(0,0,FIELD_W,580);
  for(let i=0;i<18;i++){
    const x=(i*119+40)%FIELD_W, y=36+(i*69)%120;
    ctx.fillStyle='#9cc9de';
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+10,y-34); ctx.lineTo(x+22,y); ctx.fill();
  }
  for(const [bx,by,bw,bh] of zones.cave.blocks){
    ellipse(bx+bw/2, by+bh/2, bw/2, bh/2, '#47495d');
    ellipse(bx+bw/2-10, by+bh/2-12, bw/3, bh/3, '#8a89a0');
  }
  ctx.fillStyle='#59646f'; ctx.fillRect(0,440,FIELD_W,140);
}

function drawTree(x,y,scale=1){
  ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale);
  ellipse(0, 55, 35, 10, '#21322655');
  ctx.fillStyle='#7c573d'; ctx.fillRect(-8,0,16,55);
  ellipse(0,-18,34,35,'#365d42');
  ellipse(-16,-28,24,26,'#4e7d4f');
  ellipse(14,-36,25,24,'#638f58');
  ctx.restore();
}

function ellipse(x,y,rx,ry,fill){
  ctx.fillStyle=fill||ctx.fillStyle; ctx.beginPath(); ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2); ctx.fill();
}
function outlinedText(t,x,y,size,color='#fff2d2'){
  ctx.font=`bold ${size}px Georgia, sans-serif`; ctx.textAlign='center'; ctx.lineWidth=4; ctx.strokeStyle='#314037'; ctx.strokeText(t,x,y); ctx.fillStyle=color; ctx.fillText(t,x,y);
}

const sdSprites = Object.fromEntries(Object.entries({"fire": "./assets/sprites/fire.webp", "ice": "./assets/sprites/ice.webp", "earth": "./assets/sprites/earth.webp", "principal": "./assets/sprites/principal.webp", "teacher": "./assets/sprites/teacher.webp", "guardian": "./assets/sprites/guardian.webp"}).map(([k,v])=>{const img=new Image();img.src=v;return [k,img]}));
const walkAtlases={};
walkAtlases.fire=new Image();walkAtlases.fire.src="./assets/sprites/fire_walk.webp";
walkAtlases.ice=new Image();walkAtlases.ice.src="./assets/sprites/ice_walk.webp";
walkAtlases.earth=new Image();walkAtlases.earth.src="./assets/sprites/earth_walk.webp";

let sdPrevX=null,sdPrevY=null,sdPrevZone=null,sdFacing='down',sdStep=0;
function drawSD(o){
 const player=o.type==='player';
 const img=o.id==='librarian'&&fieldSprites163.librarian.naturalWidth?fieldSprites163.librarian:sdSprites[player?s.element:o.id];
 if(player){
  let dx=0,dy=0;
  if(sdPrevZone===s.zone && sdPrevX!==null){dx=o.x-sdPrevX;dy=o.y-sdPrevY;}
  sdPrevX=o.x;sdPrevY=o.y;sdPrevZone=s.zone;
  const distance=Math.hypot(dx,dy), moving=distance>.05&&distance<35;
  if(moving){sdFacing=Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down');sdStep+=distance;}else sdStep=0;
  const atlas=walkAtlases[s.element];
  if(atlas?.complete&&atlas.naturalWidth){
   const row=sdFacing==='up'?2:sdFacing==='down'?0:1;
   const col=moving?[1,0,2,0][Math.floor(sdStep/13)%4]:0;
   const h=88; ellipse(o.x,o.y+2,22,5,'#23302855');
   ctx.save();ctx.translate(o.x,o.y);if(sdFacing==='right')ctx.scale(-1,1);
   ctx.drawImage(atlas,col*160,row*160,160,160,-h/2,-h,h,h);ctx.restore();return true;
  }
 }
 if(!img||!img.complete||!img.naturalWidth)return false;
 const h=player?78:82,w=h*img.naturalWidth/img.naturalHeight;
 ellipse(o.x,o.y+2,w*.31,5,'#23302855');ctx.drawImage(img,o.x-w/2,o.y-h,w,h);return true;
}
function drawCharacter(x,y,color,icon,isPlayer=false){
  const bob = isPlayer && moveTarget ? Math.sin(walkTick*14)*2 : 0;
  ctx.save(); ctx.translate(x, y+bob);
  ellipse(0,6,18,6,'#23302866');
  ctx.fillStyle='#55495a'; ctx.fillRect(-10,-14,7,17); ctx.fillRect(3,-14,7,17);
  ctx.fillStyle=color; ctx.beginPath(); ctx.moveTo(-20,-48); ctx.lineTo(0,-74); ctx.lineTo(18,-48); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-16,-39); ctx.lineTo(16,-39); ctx.lineTo(22,-10); ctx.lineTo(-22,-10); ctx.closePath(); ctx.fill();
  ellipse(0,-42,13,13,'#efd3ab');
  ctx.fillStyle='#5e4e41'; ctx.beginPath(); ctx.moveTo(-13,-49); ctx.quadraticCurveTo(0,-67,13,-49); ctx.fill();
  ctx.fillStyle='#433937'; ctx.beginPath(); ctx.arc(-4,-42,2,0,Math.PI*2); ctx.arc(4,-42,2,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#b76b70'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(0,-35,4,0,Math.PI); ctx.stroke();
  outlinedText(icon,0,-24,13,'#fff4cf');
  ctx.restore();
}

function drawEnemy(o){
 const img=o.id==='archiveBoss'&&fieldSprites163.archiveBoss.naturalWidth?fieldSprites163.archiveBoss:monsterImages[o.id==='archiveBoss'?'archiveBoss':o.boss?'golem':'slime'];
 if(img?.complete&&img.naturalWidth){const h=o.id==='archiveBoss'?140:o.boss?112:53,w=h*img.naturalWidth/img.naturalHeight,bob=Math.sin(walkTick*2.8+o.x)*2;ellipse(o.x,o.y,w*.32,6,'#1d2e2855');ctx.drawImage(img,o.x-w/2,o.y-h+bob,w,h);outlinedText(o.name,o.x,o.y+24,13,'#fff0ca');return;}

  ellipse(o.x,o.y,25,8,'#1d2e2860');
  if(o.boss){
    ctx.fillStyle='#4e4861'; ctx.fillRect(o.x-28,o.y-56,56,50);
    ellipse(o.x,o.y-60,22,20,'#655d77');
    ellipse(o.x-9,o.y-62,4,4,'#f1a1b2');
    ellipse(o.x+9,o.y-62,4,4,'#f1a1b2');
    ctx.fillStyle='#d28ef3'; ctx.beginPath(); ctx.moveTo(o.x,o.y-36); ctx.lineTo(o.x+14,o.y-20); ctx.lineTo(o.x,o.y-4); ctx.lineTo(o.x-14,o.y-20); ctx.closePath(); ctx.fill();
  } else {
    ellipse(o.x,o.y-16,24,20,'#95c06b');
    ellipse(o.x-8,o.y-20,3,4,'#384b3a'); ellipse(o.x+8,o.y-20,3,4,'#384b3a');
    ctx.strokeStyle='#384b3a'; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(o.x,o.y-12,8,0,Math.PI); ctx.stroke();
    ellipse(o.x-10,o.y-27,7,3,'#e2f3bf');
  }
  outlinedText(o.name,o.x,o.y+24,13,'#fff0ca');
}

function drawDoor(o){
  ellipse(o.x,o.y,38,18,'#31453a88');
  ellipse(o.x,o.y,31,12,'#ecd38d');
  outlinedText('➜', o.x, o.y+5, 22, '#fffef1');
  outlinedText(o.name, o.x, o.y+34, 13, '#fff0ca');
}

const art = {}; for(const [k,v] of Object.entries({"school": "./assets/backgrounds/school.webp", "class": "./assets/backgrounds/class.webp", "forest": "./assets/backgrounds/forest.webp", "cave": "./assets/backgrounds/cave.webp"})){const img=new Image();img.src=v;art[k]=img;}
function drawScene(){
  if(art[s.zone]?.complete && art[s.zone].naturalWidth) ctx.drawImage(art[s.zone],0,0,FIELD_W,FIELD_H);
  else if(s.zone==='school') drawSchoolBackground();
  else if(s.zone==='class') drawClassBackground();
  else if(s.zone==='forest') drawForestBackground();
  else drawCaveBackground();

  ctx.fillStyle='#102030bb'; ctx.fillRect(0,0,FIELD_W,34);
  outlinedText(zones[s.zone].name, FIELD_W/2, 24, 16, '#f8e2ba');

  const list = [...visibleObjects(), ...petTrail.map((p,i)=>({type:'pet',x:p.x,y:p.y,pet:activePets()[i]})).filter(o=>o.pet), {type:'player', x:s.px, y:s.py, name:s.name}].sort((a,b)=>a.y-b.y);
  for(const o of list){
    if(o.type==='player'){
      if(!drawSD(o)) drawCharacter(o.x,o.y,elements[s.element].color,'★',true);
      outlinedText(s.name,o.x,o.y+24,12,'#fff0ca');
    } else if(o.type==='npc'){
      if(!drawSD(o)) drawCharacter(o.x,o.y,o.color,o.icon,false);
      outlinedText(o.name,o.x,o.y+26,13,'#fff0ca');
      if((o.id==='principal'&&[0,5].includes(s.quest)) || (o.id==='teacher'&&s.quest===1) || (o.id==='guardian'&&s.quest===3)){
        outlinedText('!',o.x,o.y-88,24,'#ffe48e');
      }
    } else if(o.type==='pet') drawFieldPet(o);
    else if(o.type==='door') drawDoor(o);
    else drawEnemy(o);
  }
  if(moveTarget){ ellipse(moveTarget[0], moveTarget[1], 6, 3, '#fff3b1'); }
}

function tick(now){
  const dt = Math.min(0.05, (now-last)/1000);
  last = now;
  walkTick += dt;
  recoveryTick162(dt);

  if(B && !B.resolving){
    for(const p of B.petTurns||[]) p.g=Math.min(100,p.g+dt*38);
    B.pg = Math.min(100, B.pg + dt*48);
    B.eg = Math.min(100, B.eg + dt*(B.enemy.boss ? 30 : 25));
    if(B.eg >= 100){
      B.eg = 0;
      let dmg = Math.max(1,(B.enemy.boss ? 19 : 9)-gearStats().defense);
      if(B.guard){ dmg = Math.ceil(dmg/3); B.guard = false; }
      const current=B; B.resolving=true;motion($('ea'),'enemy');updateBattleUI();
      setTimeout(()=>{if(B!==current)return;s.hp=Math.max(0,s.hp-dmg);$('bl').textContent=`${B.enemy.name}의 공격! ${dmg} 피해`;motion($('pa'),'hurt');hitAt($('pa'),dmg);updateBattleUI();updateUI();
      setTimeout(()=>{if(B!==current)return;B.resolving=false;if(s.hp===0)endBattle(false);else updateBattleUI();},380);},290);
    }
    updateBattleUI();
  } else if(!B && !modal && s.started){
    const dx = (keys.has('arrowright')||keys.has('d')?1:0) - (keys.has('arrowleft')||keys.has('a')?1:0);
    const dy = (keys.has('arrowdown')||keys.has('s')?1:0) - (keys.has('arrowup')||keys.has('w')?1:0);

    if(dx || dy){
      moveTarget = null; moveQueue = []; pending = null;
      const l = Math.hypot(dx,dy);
      const nx = s.px + (dx/l)*190*dt;
      const ny = s.py + (dy/l)*190*dt;
      if(!blocked(nx,s.py)) s.px = nx;
      if(!blocked(s.px,ny)) s.py = ny;
    } else if(moveTarget){
      const vx = moveTarget[0]-s.px;
      const vy = moveTarget[1]-s.py;
      const d = Math.hypot(vx,vy);
      const step = 200*dt;
      if(d <= step){
        [s.px, s.py] = moveTarget;
        moveTarget = moveQueue.shift() || null;
        if(!moveTarget && pending){
          const obj = pending; pending = null;
          if(Math.hypot(obj.x-s.px, obj.y-s.py) < 72) interactObject(obj);
        }
      } else {
        const nx = s.px + (vx/d)*step;
        const ny = s.py + (vy/d)*step;
        if(!blocked(nx,s.py)) s.px = nx;
        if(!blocked(s.px,ny)) s.py = ny;
      }
    }
  }

  updatePetTrail(dt);
  drawScene();
  requestAnimationFrame(tick);
}

const monsterArt={"slime": "./assets/monsters/slime.webp", "golem": "./assets/monsters/golem.webp"};
const monsterImages={};for(const [k,v] of Object.entries(monsterArt)){const img=new Image();img.src=v;monsterImages[k]=img;}
if(zones[s.zone] && blocked(s.px,s.py)){const safe={school:[460,470],class:[480,480],forest:[95,455],cave:[100,470]};[s.px,s.py]=safe[s.zone]||[480,470];}
function hookHudButtons(){
 const mirror=(from,to)=>{const a=$(from),b=$(to);if(a&&b)b.onclick=()=>a.click();};
 for(const [a,b] of [['guide','guideHud'],['interact','hudInteractBtn'],['interact','quickInteract'],['bag','hudBagBtn'],['bag','quickBag'],['magic','hudMagicBtn'],['magic','quickMagic'],['map','hudMapBtn'],['map','quickMap']]) mirror(a,b);
 $('hudResetBtn').onclick=()=>{if(B||modal)return;showDialog('설정','게임 진행 상황을 저장하거나 초기화할 수 있습니다.',[['저장',()=>{closeDialog();log('저장했습니다.')}],['새 게임',()=>{closeDialog();$('reset').click();}],['닫기',closeDialog]]);};
 $('hudQuestBtn').onclick=()=>document.querySelector('.quest-card').classList.toggle('hidden');
}

const petDefs={slime:{name:'이끼콩',skill:'잎새 탄환',power:9,cost:0},golem:{name:'수정돌이',skill:'수정 강타',power:13,cost:35}};
let petTrail=[],trailZone='';
function activePets(){return (s.pets||[]).filter(p=>p.active).slice(0,2);}
function petLevel(p){return 1+Math.floor(p.xp/30);}
function openPets(){
 if(B||modal)return;
 showDialog('펫 센터 · 동료 관리',s.quest<2?'기본 마법을 먼저 배우면 펫을 입양할 수 있어요.':`보유 핀 ${s.pin} · 최대 두 마리 동행 · 전투 승리로 성장합니다.`,[['닫기',closeDialog]]);
 $('modal').classList.add('pet-dialog');
 const roster=document.createElement('div');roster.className='pet-roster';
 for(const [id,d] of Object.entries(petDefs)){
  const p=s.pets.find(p=>p.id===id),card=document.createElement('div');card.className='pet-card';
  const im=document.createElement('img');im.src=monsterArt[id];im.alt=d.name;card.append(im);
  const info=document.createElement('div');const title=document.createElement('b');title.textContent=d.name;info.append(title);
  const desc=document.createElement('p');desc.textContent=p?`Lv.${petLevel(p)} · EXP ${p.xp%30}/30 · ${d.skill}`:`${d.skill} · ${d.cost?d.cost+'핀':'무료 입양'}`;info.append(desc);
  const btn=document.createElement('button');btn.textContent=p?(p.active?'동행 해제':'동행하기'):'입양하기';btn.disabled=!p&&(s.quest<2||s.pin<d.cost);
  btn.onclick=()=>{if(p){p.active=!p.active;}else{if(s.quest<2||s.pin<d.cost)return;s.pin-=d.cost;s.pets.push({id,xp:0,active:true});}petTrail=[];closeDialog();openPets();};info.append(btn);card.append(info);roster.append(card);
 }
 $('md').after(roster);$('ma').querySelector('button').onclick=()=>{roster.remove();closeDialog();};
}
// Remove transient pet roster whenever another dialog opens.
const originalShowDialog=showDialog;showDialog=function(...args){document.querySelectorAll('.pet-roster').forEach(n=>n.remove());return originalShowDialog(...args);};
$('petBtn').onclick=openPets;
function updatePetTrail(dt){const a=activePets();if(trailZone!==s.zone||petTrail.length!==a.length){trailZone=s.zone;petTrail=a.map((_,i)=>({x:s.px+22*(i+1),y:s.py+18}));}let prev={x:s.px,y:s.py};for(const p of petTrail){let dx=prev.x-p.x,dy=prev.y-p.y,d=Math.hypot(dx,dy);if(d>44){let step=Math.min(d-44,dt*230);p.x+=dx/d*step;p.y+=dy/d*step;}if(d>200){p.x=prev.x+25;p.y=prev.y+18;}prev=p;}}
function drawFieldPet(o){const im=monsterImages[o.pet.id];if(!im?.naturalWidth)return;const h=o.pet.id==='golem'?46:35,w=h*im.naturalWidth/im.naturalHeight;ellipse(o.x,o.y,17,5,'#20302055');ctx.drawImage(im,o.x-w/2,o.y-h+Math.sin(walkTick*5)*1.5,w,h);}
function initPetBattle(){B.petTurns=activePets().map(p=>({id:p.id,g:0}));const root=$('petBattle');root.replaceChildren();for(const turn of B.petTurns){const d=petDefs[turn.id],p=s.pets.find(p=>p.id===turn.id),n=document.createElement('div');n.className='pet-unit';n.innerHTML=`<img src="${monsterArt[turn.id]}" alt=""><div><b>${d.name} Lv.${petLevel(p)}</b><div class="bar gauge"><i id="petg-${turn.id}"></i></div></div><button id="petact-${turn.id}">${d.skill}</button>`;root.append(n);$('petact-'+turn.id).onclick=()=>petAttack(turn.id);}}
function renderPetBattle(){for(const p of B.petTurns||[]){$('petg-'+p.id).style.width=p.g+'%';$('petact-'+p.id).disabled=B.resolving||p.g<100;}}
function petAttack(id){if(!B||B.resolving)return;const turn=B.petTurns.find(p=>p.id===id);if(!turn||turn.g<100)return;turn.g=0;const p=s.pets.find(p=>p.id===id),d=petDefs[id],damage=d.power+3*(petLevel(p)-1);const current=B;B.resolving=true;$('bl').textContent=d.name+'의 '+d.skill+'!';updateBattleUI();setTimeout(()=>{if(B!==current)return;B.hp=Math.max(0,B.hp-damage);motion($('ea'),'hurt');hitAt($('ea'),damage);$('bl').textContent=d.skill+'! '+damage+' 피해';B.resolving=false;if(B.hp===0)endBattle(true);else updateBattleUI();},350);}
function rewardPets(xp){for(const p of activePets())p.xp+=xp;}

const gearDefs={wand:{name:'별빛 지팡이',slot:'weapon',cost:35,attack:5,magic:8,icon:'✦'},hat:{name:'수습 마법 모자',slot:'head',cost:25,magic:4,defense:1,icon:'♠'},robe:{name:'수호의 로브',slot:'body',cost:40,defense:5,icon:'♜'},boots:{name:'여행자의 장화',slot:'feet',cost:20,defense:2,icon:'♟'}};
function gearStats(){const a={attack:0,magic:0,defense:0};for(const [slot,id] of Object.entries(s.equipped||{})){const d=gearDefs[id];if(!d||d.slot!==slot||!s.gear.includes(id))continue;for(const k of Object.keys(a))a[k]+=d[k]||0;}return a;}
function gearText(d){return [['attack','공격'],['magic','마법'],['defense','방어']].filter(([k])=>d[k]).map(([k,n])=>n+' +'+d[k]).join(' · ');}
function shopPanel(shop){
 if(B||modal)return;
 if(shop&&s.zone!=='shoproom'){log('별빛 마을의 마법 도구점을 찾아가세요.');return;}
 const a=gearStats();showDialog(shop?'별빛 마법 도구점':'가방 · 장비',`보유 ${s.pin}핀 · 물약 ${s.potions}개 · 마력 결정 ${s.loot||0}개\n장비 보너스: 공격 +${a.attack} / 마법 +${a.magic} / 방어 +${a.defense}`,[['닫기',closeDialog]]);
 $('modal').classList.add('shop-dialog');const grid=document.createElement('div');grid.className='gear-grid';
 function refresh(){closeDialog();shopPanel(shop);}
 function card(name,icon,desc,actions){const n=document.createElement('div');n.className='gear-card';const sym=document.createElement('div');sym.className='gear-symbol';sym.textContent=icon;const info=document.createElement('div');const title=document.createElement('b');title.textContent=name;const p=document.createElement('p');p.textContent=desc;info.append(title,p);for(const [label,fn,disabled] of actions){const b=document.createElement('button');b.textContent=label;b.disabled=!!disabled;b.onclick=fn;info.append(b);}n.append(sym,info);grid.append(n);}
 for(const [id,d] of Object.entries(gearDefs)){const own=s.gear.includes(id),eq=s.equipped[d.slot]===id;if(!shop&&!own)continue;const actions=[];if(shop){if(!own)actions.push([d.cost+'핀 구매',()=>{if(s.pin<d.cost||s.gear.includes(id))return;s.pin-=d.cost;s.gear.push(id);refresh();},s.pin<d.cost]);else actions.push([Math.floor(d.cost/2)+'핀 판매',()=>{if(!s.gear.includes(id))return;if(eq)delete s.equipped[d.slot];s.gear=s.gear.filter(x=>x!==id);s.pin+=Math.floor(d.cost/2);refresh();}]);}if(own)actions.push([eq?'착용 해제':'착용',()=>{if(eq)delete s.equipped[d.slot];else s.equipped[d.slot]=id;refresh();}]);card(d.name,d.icon,gearText(d)+(eq?' · 착용 중':''),actions);}
 card('회복 물약','♥','HP 45 회복 · '+s.potions+'개',shop?[['8핀 구매',()=>{if(s.pin<8)return;s.pin-=8;s.potions++;refresh();},s.pin<8],['4핀 판매',()=>{if(!s.potions)return;s.potions--;s.pin+=4;refresh();},!s.potions]]:[['사용',()=>{if(s.potions&&s.hp<100){s.potions--;s.hp=Math.min(100,s.hp+45);refresh();}},!s.potions||s.hp>=100]]);
 card('마나 물약','✦','MP 25 회복 · '+s.manaPotions+'개',shop?[['10핀 구매',()=>{if(s.pin<10)return;s.pin-=10;s.manaPotions++;refresh();},s.pin<10],['5핀 판매',()=>{if(!s.manaPotions)return;s.manaPotions--;s.pin+=5;refresh();},!s.manaPotions]]:[['사용',()=>{if(s.manaPotions&&s.mp<50){s.manaPotions--;s.mp=Math.min(50,s.mp+25);refresh();}},!s.manaPotions||s.mp>=50]]);
 card('마력 결정','◇','몬스터 드롭 · '+(s.loot||0)+'개',shop?[['6핀 판매',()=>{if(!s.loot)return;s.loot--;s.pin+=6;refresh();},!s.loot]]:[]);
 $('md').after(grid);
}
function openShop(){shopPanel(true);}
function openGear(){shopPanel(false);}
const shopPreviousDialog=showDialog;showDialog=function(...args){document.querySelectorAll('.gear-grid').forEach(n=>n.remove());$('modal').classList.remove('shop-dialog');return shopPreviousDialog(...args);};


const expansionArt={"village": "./assets/backgrounds/village.webp", "shoproom": "./assets/backgrounds/shoproom.webp", "petroom": "./assets/backgrounds/petroom.webp", "world": "./assets/backgrounds/world.webp"};
for(const k of ['village','shoproom','petroom']){const img=new Image();img.src=expansionArt[k];art[k]=img;}
const door=(id,name,x,y,to,spawn)=>({id,type:'door',name,x,y,to,spawn});
zones.school.objects=zones.school.objects.filter(o=>o.id!=='shop');
zones.school.objects.push(door('village','별빛 마을',310,440,'village',[480,300]));
zones.village={name:'별빛 마을',ground:'#bdab88',blocks:[[0,0,960,240],[0,420,190,160],[770,420,190,160]],objects:[door('school','마법학교',480,255,'school',[310,405]),door('shoproom','마법 도구점',225,300,'shoproom',[480,490]),door('petroom','펫 센터',745,300,'petroom',[480,490])]};
zones.shoproom={name:'마법 도구점',ground:'#bd9164',blocks:[[0,0,960,275],[0,275,140,305],[850,275,110,305]],objects:[{id:'shop',type:'npc',name:'상인',x:480,y:330,color:'#b18a55',icon:'◆'},door('village','마을로',480,535,'village',[255,350])]};
zones.petroom={name:'펫 센터',ground:'#bd9164',blocks:[[0,0,960,275],[0,275,190,305],[800,275,160,305]],objects:[{id:'keeper',type:'npc',name:'펫 관리인',x:480,y:330,color:'#87a36b',icon:'✦'},door('village','마을로',480,535,'village',[715,350])]};
sdSprites.shop=sdSprites.guardian;sdSprites.keeper=sdSprites.teacher;
const oldInteract13=interactObject;interactObject=function(o){if(o?.id==='keeper'){openPets();return;}return oldInteract13(o);};
function unlocked13(z){return z!=='forest'&&z!=='cave'||z==='forest'&&s.quest>=2||z==='cave'&&s.quest>=4;}
function nextDoor13(dest){const q=[{id:s.zone,first:null}],seen=new Set([s.zone]);for(const n of q){if(n.id===dest)return n.first;for(const o of zones[n.id].objects){if(o.type!=='door'||seen.has(o.to)||!unlocked13(o.to))continue;seen.add(o.to);q.push({id:o.to,first:n.first||o});}}return null;}
function guideTo13(dest){if(s.zone===dest){log('이미 해당 지역에 있습니다.');return;}const o=nextDoor13(dest);if(o){log('다음 이동: '+o.name);clickMove(o.x,o.y,o);}else log('아직 이동할 수 없는 지역입니다.');}
guideTarget=function(){if(B||modal)return;normalizeQuest();if(s.quest===7)return;const dest=['school','class','forest','forest','cave','school','class'][s.quest];if(dest!==s.zone){guideTo13(dest);return;}const goal=['principal','teacher','slime1','guardian','boss','principal','teacher'][s.quest];const o=visibleObjects().find(o=>o.id===goal)||(s.quest===2?visibleObjects().find(o=>o.type==='enemy'):null);if(o)clickMove(o.x,o.y,o);};$('guide').onclick=guideTarget;
const oldDialog13=showDialog;showDialog=function(...args){document.querySelectorAll('.world-view').forEach(n=>n.remove());$('modal').classList.remove('world-dialog');return oldDialog13(...args);};
function openWorld13(){if(B||modal)return;showDialog('별빛 왕국 지도','지역을 선택하면 다음 출입구까지 안내합니다. 이동 후 지도를 다시 열어 계속 안내받을 수 있어요.',[['닫기',closeDialog]]);$('modal').classList.add('world-dialog');const wrap=document.createElement('div');wrap.className='world-view';const img=document.createElement('img');img.src=expansionArt.world;img.alt='별빛 왕국 지도';wrap.append(img);const positions={school:[50,26],class:[62,38],village:[24,65],shoproom:[13,75],petroom:[32,82],forest:[73,72],cave:[83,37],library:[39,42],archive:[45,56],infirmary:[68,24]};for(const [id,pos] of Object.entries(positions)){const b=document.createElement('button');b.style.left=pos[0]+'%';b.style.top=pos[1]+'%';b.textContent=(id===s.zone?'● ':'')+zones[id].name.replace('마법학교 중앙 정원','마법학교');b.disabled=!unlocked13(id);b.onclick=()=>{closeDialog();guideTo13(id);};wrap.append(b);}$('md').after(wrap);}
$('map').onclick=openWorld13;
const minimap13=document.querySelector('.mini-map-box');let miniZone13='';function updateMini13(){if(!minimap13)return;if(miniZone13!==s.zone && art[s.zone]?.naturalWidth){miniZone13=s.zone;minimap13.style.backgroundImage='url("'+art[s.zone].src+'")';}const dot=$('mapDot');dot.style.left=(s.px/FIELD_W*100)+'%';dot.style.top=(s.py/FIELD_H*100)+'%';}
const drawOld13=drawScene;drawScene=function(){drawOld13();updateMini13();};

// Recover obsolete or invalid saved map coordinates before rendering.
if(!Object.hasOwn(zones,s.zone)&&!['library','archive','infirmary'].includes(s.zone)){s.zone='school';s.px=480;s.py=470;}
if(zones[s.zone]&&(!Number.isFinite(s.px)||!Number.isFinite(s.py)||blocked(s.px,s.py))){
 const safe={school:[480,470],class:[480,490],forest:[95,455],cave:[100,470],village:[480,300],shoproom:[480,490],petroom:[480,490]};
 [s.px,s.py]=safe[s.zone]||[480,470];
}
// Original procedural soundtrack; no external audio assets.
const sound14=(()=>{
 let cfg={music:0.35,sfx:0.55,mute:false};try{Object.assign(cfg,JSON.parse(localStorage.getItem('starlight-audio-v14')||'{}'))}catch{};
 let ac,mg,sg,timer,step=0,next=0,track='',voices=new Set();
 const tracks={school:[.38,[60,64,67,72,69,67,64,62],[48,45,41,43]],class:[.46,[67,72,76,74,72,67,69,64],[48,45,53,43]],forest:[.42,[62,65,69,72,69,65,67,64],[50,46,48,45]],cave:[.55,[57,60,64,63,57,55,60,52],[45,41,43,40]],village:[.32,[60,64,67,69,67,64,62,67],[48,53,45,43]],shoproom:[.4,[64,67,72,76,74,72,67,69],[48,45,53,43]],petroom:[.29,[72,76,79,76,74,77,81,77],[48,53,50,43]],battle:[.19,[57,57,60,64,55,55,59,62],[45,41,48,43]]};
 function tone(note,t,d,amp,type,bus){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=440*Math.pow(2,(note-69)/12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+.016);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(bus);voices.add(o);o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect()};o.start(t);o.stop(t+d+.03);}
 function levels(){if(ac){mg.gain.setTargetAtTime(cfg.mute?0:cfg.music,ac.currentTime,.04);sg.gain.setTargetAtTime(cfg.mute?0:cfg.sfx,ac.currentTime,.03)}}
 function pump(){if(!ac||ac.state!=='running'||document.hidden)return;const wanted=B?'battle':s.zone;if(wanted!==track){track=wanted;step=0;next=ac.currentTime+.05;}const [beat,mel,bass]=tracks[track]||tracks.school;if(next<ac.currentTime)next=ac.currentTime+.03;while(next<ac.currentTime+.13){let i=step%mel.length;tone(mel[i],next,beat*1.65,.12,'sine',mg);tone(mel[i]+12,next,beat*.65,.025,'triangle',mg);if(step%4===0){let b=bass[Math.floor(step/4)%bass.length];tone(b,next,beat*3.7,.11,'triangle',mg);tone(b+7,next+.06,beat*3,.045,'sine',mg);}if(track==='battle'&&step%2===0)tone(36,next,.12,.10,'sine',mg);step++;next+=beat;}}
 function init(){try{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=new C();mg=ac.createGain();sg=ac.createGain();mg.connect(ac.destination);sg.connect(ac.destination);levels();timer=setInterval(pump,70);}if(ac.state==='suspended')ac.resume().catch(()=>{});pump()}catch(e){console.warn('Audio unavailable',e)}}
 function effect(k){if(!ac||ac.state!=='running'||cfg.mute)return;const notes={click:[76],door:[60,67,72],attack:[48,40],hit:[43,35],fire:[52,64,76],ice:[79,84,88],earth:[40,47,52],advanced:[60,64,67,72,84],potion:[60,64,72],guard:[48,55,60],win:[60,64,67,72,76],lose:[64,60,55],pet:[72,79,84]}[k]||[72];notes.forEach((n,i)=>tone(n,ac.currentTime+i*.075,.19,k==='click'?.055:.13,['attack','hit','earth'].includes(k)?'triangle':'sine',sg));}
 function set(k,v){cfg[k]=v;levels();try{localStorage.setItem('starlight-audio-v14',JSON.stringify(cfg))}catch{}}
 document.addEventListener('visibilitychange',()=>{if(ac){if(document.hidden)ac.suspend().catch(()=>{});else ac.resume().catch(()=>{})}});
 return {init,effect,set,cfg};
})();
document.addEventListener('pointerdown',()=>sound14.init(),{capture:true});document.addEventListener('keydown',()=>sound14.init(),{capture:true});
document.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled)'))sound14.effect('click')},true);
const zone14=setZone;setZone=function(...a){zone14(...a);sound14.effect('door')};
const end14=endBattle;endBattle=function(win){end14(win);sound14.effect(win?'win':'lose')};
const hit14=hitAt;hitAt=function(...a){hit14(...a);sound14.effect('hit')};
const action14=playerAction;playerAction=function(k){if(B&&!B.resolving&&B.pg>=100){if(k==='spell'&&s.spells.length&&s.mp>=8)sound14.effect(s.spells.includes('advanced')?'advanced':s.element);else if(k==='attack'||k==='guard'||(k==='potion'&&s.potions))sound14.effect(k);}return action14(k)};
document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>playerAction(b.dataset.act));
const pet14=petAttack;petAttack=function(...a){sound14.effect('pet');return pet14(...a)};
function audioSettings14(){if(B||modal)return;showDialog('설정','사운드와 게임 저장을 관리합니다.',[['저장',()=>{closeDialog();log('저장했습니다.')}],['새 게임',()=>{closeDialog();$('reset').click()}],['닫기',closeDialog]]);const box=document.createElement('div');box.className='audio14';for(const [k,label] of [['music','배경 음악'],['sfx','효과음']]){const row=document.createElement('label');row.textContent=label+' ';const range=document.createElement('input');range.type='range';range.min=0;range.max=100;range.value=Math.round(sound14.cfg[k]*100);const value=document.createElement('span');value.textContent=range.value+'%';range.oninput=()=>{sound14.set(k,+range.value/100);value.textContent=range.value+'%'};range.onchange=()=>sound14.effect('click');row.append(range,value);box.append(row);}const mute=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=sound14.cfg.mute;check.onchange=()=>sound14.set('mute',check.checked);mute.append(check,' 전체 음소거');box.append(mute);$('md').after(box);}
const dialog14=showDialog;showDialog=function(...a){document.querySelectorAll('.audio14').forEach(n=>n.remove());return dialog14(...a)};


// Episode 02: data and state transitions.
missions.push('도서관의 사서 세라에게 말을 걸어 사건을 조사하세요.','도서관에 흩어진 세 가지 단서를 조사하세요.','봉인의 문에서 단서의 순서를 맞히세요.','비밀 서고의 달빛 파수꾼을 물리치세요.','사서 세라에게 마법서를 돌려주세요.','에피소드 2 완료! 달빛 심판을 배웠습니다.');
const clues15=[['clueStar','별의 기록',260,350,'첫 번째는 밤하늘을 밝히는 별.'],['clueMoon','달의 기록',700,350,'두 번째는 별을 따라 뜨는 달.'],['clueSun','태양의 기록',480,450,'마지막은 어둠을 물리치는 태양.']];
zones.school.objects.push(door('library','마법 도서관',105,420,'library',[480,510]));
zones.library={name:'마법 도서관',ground:'#ad947b',blocks:[[0,0,960,200],[0,200,120,380],[840,200,120,380]],objects:[{id:'librarian',type:'npc',name:'사서 세라',x:480,y:245,color:'#8b77a9',icon:'☾'},...clues15.map(([id,name,x,y])=>({id,name,x,y,type:'npc',color:'#c4a05c',icon:'✦'})),{id:'seal',type:'npc',name:'봉인의 문',x:760,y:230,color:'#8273bc',icon:'☾'},door('school','학교 정원',480,540,'school',[105,380]),door('archive','비밀 서고',760,465,'archive',[480,510])]};
zones.archive={name:'비밀 서고',ground:'#484359',blocks:[[0,0,960,180],[0,180,140,400],[820,180,140,400]],objects:[{id:'archiveBoss',type:'enemy',name:'달빛 파수꾼',x:480,y:245,boss:true},door('library','도서관',480,540,'library',[760,420])]};
const episodeArt16={"library": "./assets/backgrounds/library.webp", "archive": "./assets/backgrounds/archive.webp", "librarian": "./assets/legacy/librarian.webp", "archiveBoss": "./assets/legacy/archiveBoss.webp"};
for(const k of ["library","archive"]){art[k]=new Image();art[k].src=episodeArt16[k];}
sdSprites.librarian=new Image();sdSprites.librarian.src=episodeArt16.librarian; PORTRAITS.librarian=episodeArt16.librarian;
monsterArt.archiveBoss=episodeArt16.archiveBoss; monsterImages.archiveBoss=new Image();monsterImages.archiveBoss.src=monsterArt.archiveBoss;

// V16.1 asset fix: replace Librarian Sera and Moonlight Guardian with cleaner transparent assets
const episodeAssetFix16 = { librarian: `./assets/portraits/librarian.webp`, archiveBoss: `./assets/monsters/archiveBoss.webp` };
episodeArt16.librarian = episodeAssetFix16.librarian;
episodeArt16.archiveBoss = episodeAssetFix16.archiveBoss;
sdSprites.librarian = new Image();
sdSprites.librarian.src = episodeArt16.librarian;
PORTRAITS.librarian = episodeArt16.librarian;
monsterArt.archiveBoss = episodeArt16.archiveBoss;
monsterImages.archiveBoss = new Image();
monsterImages.archiveBoss.src = monsterArt.archiveBoss;

const visible15=visibleObjects;visibleObjects=function(){return visible15().filter(o=>!(o.id==='archiveBoss'&&s.quest>=12)&&!(o.id.startsWith('clue')&&s.quest!==9)&&!(o.id==='seal'&&s.quest!==10));};
const unlocked15=unlocked13;unlocked13=function(z){if(z==='library')return s.quest>=8;if(z==='archive')return s.quest>=11;return unlocked15(z);};
const door15=handleDoor;handleDoor=function(o){if(!unlocked13(o.to)){log('먼저 현재 미션을 완료하세요.');return;}return door15(o);};
const interact15=interactObject;interactObject=function(o){if(!o)return;
 if(o.id==='principal'&&s.quest===7){showDialog('교장 루멘','도서관의 마법서가 사라졌단다. 사서 세라를 찾아가 사건을 조사해 주겠니?',[['새 임무 수락',()=>{s.quest=8;closeDialog();}],['나중에',closeDialog]],'principal');return;}
 if(o.id==='librarian'){if(s.quest===8){showDialog('사서 세라','책장 사이에 남은 별, 달, 태양의 기록을 찾아주세요. 세 기록은 봉인을 여는 열쇠랍니다.',[['조사 시작',()=>{s.quest=9;s.clues15=[];closeDialog();}]],'librarian');}else if(s.quest===12){showDialog('사서 세라','마법서를 되찾았군요! 감사의 뜻으로 달빛 심판을 가르쳐 드릴게요.',[['마법 배우고 완료',()=>{if(!s.spells.includes('lunar'))s.spells.push('lunar');s.quest=13;s.pin+=70;s.good+=30;closeDialog();}]],'librarian');}else showDialog('사서 세라',s.quest===13?'덕분에 도서관이 평화를 되찾았어요.':'기록을 조사하고 봉인을 풀어주세요.',[['닫기',closeDialog]],'librarian');return;}
 const clue=clues15.find(c=>c[0]===o.id);if(clue&&s.quest===9){showDialog(clue[1],clue[4],[['기록하기',()=>{s.clues15=Array.from(new Set([...(s.clues15||[]),o.id]));if(s.clues15.length===3)s.quest=10;closeDialog();}]]);return;}
 if(o.id==='seal'&&s.quest===10){showDialog('봉인의 문','세 기록이 가리키는 올바른 순서를 선택하세요.',[['달 → 별 → 태양',()=>{closeDialog();log('봉인이 풀리지 않았습니다.');}],['별 → 달 → 태양',()=>{s.quest=11;closeDialog();log('비밀 서고의 봉인이 풀렸습니다!');}],['태양 → 달 → 별',()=>{closeDialog();log('봉인이 풀리지 않았습니다.');}]]);return;}
 return interact15(o);};
const guide15=guideTarget;guideTarget=function(){if(B||modal)return;if(s.quest<7)return guide15();if(s.quest===13)return;const dest={7:'school',8:'library',9:'library',10:'library',11:'archive',12:'library'}[s.quest];if(s.zone!==dest)return guideTo13(dest);const id={7:'principal',8:'librarian',9:clues15.find(c=>!(s.clues15||[]).includes(c[0]))?.[0],10:'seal',11:'archiveBoss',12:'librarian'}[s.quest];const o=visibleObjects().find(o=>o.id===id);if(o)clickMove(o.x,o.y,o);};$('guide').onclick=guideTarget;
const ui15=updateUI;updateUI=function(){ui15();if(s.quest===9)$('hudQuestProgress').textContent='단서 '+(s.clues15||[]).length+'/3';const el=document.querySelector('header small');if(el)el.textContent=s.quest>=7?'EPISODE 02 · 사라진 마법서의 비밀 · V16.3':'EPISODE 01 · 신입 마법사의 입학 시험 · V16.3';};

// V16.3 recovery system
zones.school.objects.push(door('infirmary','학교 양호실',650,420,'infirmary',[480,490]));
zones.infirmary={name:'학교 양호실',ground:'#d9c6ae',blocks:[[0,0,960,250],[0,250,240,330],[740,250,220,330]],objects:[{id:'nurse',type:'npc',name:'보건 선생님',x:480,y:315,color:'#a8c9aa',icon:'✚'},door('school','학교 정원',480,535,'school',[650,445])]};
art.infirmary=art.class; sdSprites.nurse=sdSprites.teacher; PORTRAITS.nurse=PORTRAITS.teacher;
const interact162=interactObject;interactObject=function(o){if(o?.id==='nurse'){showDialog('보건 선생님','모험하느라 고생했어요. 이곳에서는 체력과 마나를 무료로 회복할 수 있답니다.\n현재 HP '+s.hp+'/100 · MP '+s.mp+'/50',[['무료 전체 회복',()=>{s.hp=100;s.mp=50;closeDialog();log('체력과 마나가 모두 회복되었습니다.');}],['닫기',closeDialog]],'nurse');return;}return interact162(o);};
const safe162=new Set(['school','class','village','shoproom','petroom','library','infirmary']);
let recoveryElapsed162=0, recoveryZone162='';
function recoveryTick162(dt){if(B||modal||!s.started||!safe162.has(s.zone)||document.hidden){recoveryElapsed162=0;return;}if(recoveryZone162!==s.zone){recoveryZone162=s.zone;recoveryElapsed162=0;}recoveryElapsed162+=dt;if(recoveryElapsed162<5)return;recoveryElapsed162=0;if(s.hp>=100&&s.mp>=50)return;s.hp=Math.min(100,s.hp+3);s.mp=Math.min(50,s.mp+2);updateUI();save();}

// V16.3 field-only sprites; portraits and battle art retain their original assets.
const fieldSprites163={librarian:new Image(),archiveBoss:new Image()};
fieldSprites163.librarian.src="./assets/sprites/librarian.png";
fieldSprites163.archiveBoss.src="./assets/sprites/archiveBoss.png";

if(!zones[s.zone]||!Number.isFinite(s.px)||!Number.isFinite(s.py)||blocked(s.px,s.py)){s.zone='school';s.px=480;s.py=470;}
updateUI();
hookHudButtons();
$('hudResetBtn').onclick=audioSettings14;
if(!s.started) intro(); else {save(); log(s.quest===7?'에피소드 2를 시작할 수 있습니다.':'저장된 모험을 이어갑니다.');}
requestAnimationFrame(tick);
