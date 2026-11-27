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
