const gearDefs={wand:{name:'별빛 지팡이',slot:'weapon',cost:35,attack:5,magic:8,icon:'✦'},hat:{name:'수습 마법 모자',slot:'head',cost:25,magic:4,defense:1,icon:'♠'},robe:{name:'수호의 로브',slot:'body',cost:40,defense:5,icon:'♜'},boots:{name:'여행자의 장화',slot:'feet',cost:20,defense:2,icon:'♟'}};
function gearStats(){const a={attack:0,magic:0,defense:0};for(const [slot,id] of Object.entries(s.equipped||{})){const d=gearDefs[id];if(!d||d.slot!==slot||!s.gear.includes(id))continue;for(const k of Object.keys(a))a[k]+=d[k]||0;}return a;}
function gearText(d){return [['attack','공격'],['magic','마법'],['defense','방어']].filter(([k])=>d[k]).map(([k,n])=>n+' +'+d[k]).join(' · ');}
function shopPanel(shop){
 if(B||modal)return;
 if(shop&&s.zone!=='shoproom'){log('별빛 마을의 마법 도구점을 찾아가세요.');return;}
 const a=gearStats();showDialog(shop?'별빛 마법 도구점':'가방 · 장비',`보유 ${s.pin}핀 · 물약 ${s.potions}개 · 마력 결정 ${s.loot||0}개\n장비 보너스: 공격 +${a.attack} / 마법 +${a.magic} / 방어 +${a.defense}`,[['닫기',closeDialog]]);
 $('modal').classList.add('shop-dialog');const grid=document.createElement('div');grid.className='gear-grid';
 function refresh(){closeDialog();shopPanel(shop);}
 function card(name,icon,desc,actions){const n=document.createElement('div');n.className='gear-card';const sym=document.createElement('div');sym.className='gear-symbol';if(name===gearDefs.wand.name){const image=document.createElement('img');image.src=itemArt.wand;image.alt='별빛 지팡이';sym.append(image);}else sym.textContent=icon;const info=document.createElement('div');const title=document.createElement('b');title.textContent=name;const p=document.createElement('p');p.textContent=desc;info.append(title,p);for(const [label,fn,disabled] of actions){const b=document.createElement('button');b.textContent=label;b.disabled=!!disabled;b.onclick=fn;info.append(b);}n.append(sym,info);grid.append(n);}
 for(const [id,d] of Object.entries(gearDefs)){const own=s.gear.includes(id),eq=s.equipped[d.slot]===id;if(!shop&&!own)continue;const actions=[];if(shop){if(!own)actions.push([d.cost+'핀 구매',()=>{if(s.pin<d.cost||s.gear.includes(id))return;s.pin-=d.cost;s.gear.push(id);refresh();},s.pin<d.cost]);else actions.push([Math.floor(d.cost/2)+'핀 판매',()=>{if(!s.gear.includes(id))return;if(eq)delete s.equipped[d.slot];s.gear=s.gear.filter(x=>x!==id);s.pin+=Math.floor(d.cost/2);refresh();}]);}if(own)actions.push([eq?'착용 해제':'착용',()=>{if(eq)delete s.equipped[d.slot];else s.equipped[d.slot]=id;refresh();}]);card(d.name,d.icon,gearText(d)+(eq?' · 착용 중':''),actions);}
 card('회복 물약','♥','HP 45 회복 · '+s.potions+'개',shop?[['8핀 구매',()=>{if(s.pin<8)return;s.pin-=8;s.potions++;refresh();},s.pin<8],['4핀 판매',()=>{if(!s.potions)return;s.potions--;s.pin+=4;refresh();},!s.potions]]:[['사용',()=>{if(s.potions&&s.hp<100){s.potions--;s.hp=Math.min(100,s.hp+45);refresh();}},!s.potions||s.hp>=100]]);
 card('마나 물약','✦','MP 25 회복 · '+s.manaPotions+'개',shop?[['10핀 구매',()=>{if(s.pin<10)return;s.pin-=10;s.manaPotions++;refresh();},s.pin<10],['5핀 판매',()=>{if(!s.manaPotions)return;s.manaPotions--;s.pin+=5;refresh();},!s.manaPotions]]:[['사용',()=>{if(s.manaPotions&&s.mp<50){s.manaPotions--;s.mp=Math.min(50,s.mp+25);refresh();}},!s.manaPotions||s.mp>=50]]);
 card('마력 결정','◇','몬스터 드롭 · '+(s.loot||0)+'개',shop?[['6핀 판매',()=>{if(!s.loot)return;s.loot--;s.pin+=6;refresh();},!s.loot]]:[]);
 if(!shop){card('펫 먹이','♣','HP 20 · MP 8 · 친밀도 +1 · '+s.petFood+'개',[['펫 관리',()=>{closeDialog();openPets();}]]);card('포획 부적','✧','입학 시험 완료 후 야생 상대 HP 35% 이하에서 사용 · '+s.captureSeals+'개',[]);}
 $('md').after(grid);
}
function openShop(){shopPanel(true);}
function openGear(){shopPanel(false);}
const shopPreviousDialog=showDialog;showDialog=function(...args){document.querySelectorAll('.gear-grid').forEach(n=>n.remove());$('modal').classList.remove('shop-dialog');return shopPreviousDialog(...args);};


