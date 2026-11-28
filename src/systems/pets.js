const petDefs=PetRules.defs;
let petTrail=[],trailZone='';
function activePets(){return s.pets.filter(p=>p.active).slice(0,2);}
function petLevel(p){return PetRules.level(p);}
function petImage(p){
  const key=p.evolution===1?p.id+'Evolved':p.id;
  return petArt[key]||monsterArt[p.id];
}
function refreshPets(message){petTrail=[];closeDialog();openPets();if(message)log(message);}
function petCareAction(kind,id){
  if(B||!modal)return;
  const p=s.pets.find(p=>p.id===id);
  if(kind==='heal'){
    if(s.zone!=='petroom')return;
    s.pets.forEach(PetRules.heal);refreshPets('동료들의 체력과 마나가 모두 회복되었습니다.');return;
  }
  if(kind==='petFood'||kind==='captureSeals'){
    const price=PetRules.prices[kind];
    if(s.zone!=='petroom'||s.quest<2||s.pin<price)return;
    s.pin-=price;s[kind]++;refreshPets();return;
  }
  if(!p)return;
  if(kind==='toggle'){
    if(!p.active&&activePets().length>=2){log('최대 두 마리까지 동행할 수 있어요.');return;}
    p.active=!p.active;
  }else if(kind==='feed'){
    if(!s.petFood||!PetRules.feed(p))return;s.petFood--;
  }else if(kind==='evolve'){
    if(s.zone!=='petroom'||PetRules.evolutionReason(p,s.pin))return;
    s.pin-=PetRules.prices.evolution;PetRules.evolve(p);
    refreshPets(PetRules.name(p)+'으로 진화했습니다!');return;
  }else return;
  refreshPets();
}
function openPets(){
  if(B||modal)return;
  const center=s.zone==='petroom';
  const actions=[['닫기',closeDialog]];
  if(center){
    actions.unshift(['동료 전체 무료 치료',()=>petCareAction('heal')]);
    if(s.quest>=2){
      actions.unshift(['먹이 구매 · 4핀',()=>petCareAction('petFood')]);
      actions.unshift(['포획 부적 구매 · 6핀',()=>petCareAction('captureSeals')]);
    }
  }else actions.unshift(['펫 센터로 안내',()=>{closeDialog();guideTo13('petroom');}]);
  showDialog('펫 센터 · 동료 관리',
    `동행 ${activePets().length}/2 · ${s.pin}핀 · 먹이 ${s.petFood}개 · 포획 부적 ${s.captureSeals}개\n`+
    (s.quest<2?'기본 마법을 배우면 입양할 수 있어요.':'먹이: HP 20 / MP 8 / 친밀도 +1. 치료·진화는 펫 센터에서 이용하세요.')+
    '\n입학 시험 완료 후 야생 상대 HP 35% 이하에서 포획. 진화: Lv.3 · 친밀도 3 · 30핀.',actions);
  $('modal').classList.add('pet-dialog');
  for(const button of $('ma').children){
    if(button.textContent==='먹이 구매 · 4핀')button.disabled=s.pin<4;
    if(button.textContent==='포획 부적 구매 · 6핀')button.disabled=s.pin<6;
    if(button.textContent==='동료 전체 무료 치료')button.disabled=!s.pets.some(PetRules.needsCare);
  }
  const roster=document.createElement('div');roster.className='pet-roster';
  for(const [id,d]of Object.entries(petDefs)){
    const p=s.pets.find(p=>p.id===id),card=document.createElement('article');card.className='pet-card';card.dataset.petId=id;
    const im=document.createElement('img');im.src=petImage(p||{id});im.alt=p?PetRules.name(p):d.name;card.append(im);
    const info=document.createElement('div'),title=document.createElement('b');title.textContent=p?PetRules.name(p):d.name;info.append(title);
    const desc=document.createElement('p');
    if(p){const max=PetRules.stats(p);desc.textContent=`Lv.${petLevel(p)} · EXP ${p.xp%30}/30 · ${d.trait}\nHP ${p.hp}/${max.hp} · MP ${p.mp}/${max.mp} · 친밀도 ${p.bond}/3${p.hp===0?' · 기절':''}\n${PetRules.skill(p)} · MP ${max.skillCost}`;}
    else desc.textContent=d.cost===null?'별빛 숲의 서리 슬라임을 포획하세요.':`${d.skill} · ${d.cost?d.cost+'핀':'무료 입양'} · ${d.trait}`;
    info.append(desc);card.append(info);
    const controls=document.createElement('div');controls.className='pet-controls';
    const button=(label,fn,disabled=false)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;b.disabled=disabled;controls.append(b);};
    if(p){
      button(p.active?'동행 해제':'동행하기',()=>petCareAction('toggle',id),!p.active&&activePets().length>=2);
      button('먹이 주기',()=>petCareAction('feed',id),!s.petFood||!PetRules.canFeed(p));
      const reason=PetRules.evolutionReason(p,s.pin);
      button(p.evolution?'진화 완료':'진화 · 30핀',()=>petCareAction('evolve',id),!center||!!reason);
      const note=document.createElement('small');note.textContent=p.evolution?'최종 모습':reason||(!center?'펫 센터에서 진화 가능':'진화할 준비가 되었어요!');controls.append(note);
    }else if(d.cost!==null){
      button('입양하기',()=>{
        if(B||s.quest<2||s.pin<d.cost||s.pets.some(p=>p.id===id))return;
        s.pin-=d.cost;s.pets.push(PetRules.normalize({id,xp:0,active:activePets().length<2}));refreshPets();
      },s.quest<2||s.pin<d.cost);
    }
    card.append(controls);roster.append(card);
  }
  $('md').after(roster);
}
const originalShowDialog=showDialog;showDialog=function(...args){document.querySelectorAll('.pet-roster').forEach(n=>n.remove());return originalShowDialog(...args);};
$('petBtn').onclick=openPets;
function updatePetTrail(dt){const a=activePets();if(trailZone!==s.zone||petTrail.length!==a.length){trailZone=s.zone;petTrail=a.map((_,i)=>({x:s.px+22*(i+1),y:s.py+18}));}let prev={x:s.px,y:s.py};for(const p of petTrail){let dx=prev.x-p.x,dy=prev.y-p.y,d=Math.hypot(dx,dy);if(d>44){let step=Math.min(d-44,dt*230);p.x+=dx/d*step;p.y+=dy/d*step;}if(d>200){p.x=prev.x+25;p.y=prev.y+18;}prev=p;}}
function drawFieldPet(o){
  const im=petImages[o.pet.evolution?o.pet.id+'Evolved':o.pet.id]||monsterImages[o.pet.id];if(!im?.naturalWidth)return;
  const h=o.pet.id==='golem'?46:o.pet.evolution?42:35,w=h*im.naturalWidth/im.naturalHeight;
  ellipse(o.x,o.y,17,5,'#20302055');ctx.save();if(o.pet.hp===0)ctx.globalAlpha=.45;
  ctx.drawImage(im,o.x-w/2,o.y-h+Math.sin(walkTick*5)*1.5,w,h);ctx.restore();
}
function initPetBattle(){
  B.petTurns=activePets().map(p=>({id:p.id,g:0}));const root=$('petBattle');root.replaceChildren();
  for(const turn of B.petTurns){
    const p=s.pets.find(p=>p.id===turn.id),max=PetRules.stats(p),unit=document.createElement('div');unit.className='pet-unit';unit.dataset.petId=p.id;
    unit.innerHTML=`<img src="${petImage(p)}" alt="${PetRules.name(p)}"><div><b>${PetRules.name(p)} Lv.${petLevel(p)}</b><div id="petstats-${p.id}" class="pet-vitals"></div><div class="bar gauge"><i id="petg-${p.id}"></i></div></div><div class="pet-battle-actions"><button id="petbasic-${p.id}">작은 공격</button><button id="petact-${p.id}">${PetRules.skill(p)} · MP ${max.skillCost}</button></div>`;
    root.append(unit);$('petact-'+p.id).onclick=()=>petAttack(p.id);$('petbasic-'+p.id).onclick=()=>petAttack(p.id,'attack');
  }
}
function renderPetBattle(){
  for(const turn of B.petTurns||[]){
    const p=s.pets.find(p=>p.id===turn.id),max=PetRules.stats(p);
    $('petg-'+p.id).style.width=turn.g+'%';
    $('petstats-'+p.id).textContent=p.hp===0?'기절 · 펫 센터에서 치료':`HP ${p.hp}/${max.hp} · MP ${p.mp}/${max.mp}`;
    const unavailable=B.resolving||turn.g<100||p.hp===0;
    $('petact-'+p.id).disabled=unavailable||p.mp<max.skillCost;
    $('petbasic-'+p.id).disabled=unavailable;
  }
}
function petAttack(id,kind='skill'){
  if(!B||B.resolving||!['skill','attack'].includes(kind))return;
  const turn=B.petTurns.find(p=>p.id===id),p=s.pets.find(p=>p.id===id);
  if(!turn||turn.g<100||!p||p.hp===0)return;
  const max=PetRules.stats(p),cost=kind==='skill'?max.skillCost:0;
  if(p.mp<cost)return;
  cancelRuneInput();turn.g=0;p.mp-=cost;save();
  const damage=kind==='skill'?max.power:4+2*(petLevel(p)-1),label=kind==='skill'?PetRules.skill(p):'작은 공격';
  const current=B;B.resolving=true;animateBattleCompanion(id,'cast');announceBattleAction(PetRules.name(p)+' · '+label);$('bl').textContent=PetRules.name(p)+'의 '+label+'!';updateBattleUI();
  setTimeout(()=>{if(B!==current)return;B.hp=Math.max(0,B.hp-damage);battleImpact($('ea'),'pet');motion($('ea'),'hurt');hitAt($('ea'),damage);$('bl').textContent=label+'! '+damage+' 피해';B.resolving=false;if(B.hp===0)endBattle(true);else updateBattleUI();},350);
}
function hurtPets(power,special){
  for(const turn of B.petTurns){
    const p=s.pets.find(p=>p.id===turn.id);
    if(!p||p.hp===0)continue;
    p.hp=Math.max(0,p.hp-Math.max(1,Math.ceil(power*(special ? .35 : .2))));
    animateBattleCompanion(p.id,'hurt');
    if(p.hp===0)turn.g=0;
  }
}
function rewardPets(xp){for(const p of activePets())PetRules.gainXP(p,xp);}
