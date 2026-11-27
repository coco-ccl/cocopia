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

