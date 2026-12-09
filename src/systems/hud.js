const monsterArt={"slime": "./assets/monsters/slime.webp", "golem": "./assets/monsters/golem.webp"};
const monsterImages={};for(const [k,v] of Object.entries(monsterArt)){const img=new Image();img.src=v;monsterImages[k]=img;}
if(zones[s.zone] && blocked(s.px,s.py)){const safe={school:[460,470],class:[480,480],forest:[95,455],cave:[100,470]};[s.px,s.py]=safe[s.zone]||[480,470];}
function hookHudButtons(){
 const mirror=(from,to)=>{const a=$(from),b=$(to);if(a&&b)b.onclick=()=>a.click();};
 for(const [a,b] of [['guide','guideHud'],['guide','fieldGuide'],['interact','fieldInteract'],['interact','hudInteractBtn'],['interact','quickInteract'],['bag','hudBagBtn'],['bag','quickBag'],['magic','hudMagicBtn'],['magic','quickMagic'],['map','hudMapBtn'],['map','quickMap']]) mirror(a,b);
 $('hudResetBtn').onclick=()=>{if(B||modal)return;showDialog('설정','게임 진행 상황을 저장하거나 초기화할 수 있습니다.',[['저장',()=>{closeDialog();log('저장했습니다.')}],['새 게임',()=>{closeDialog();$('reset').click();}],['닫기',closeDialog]]);};
 $('hudQuestBtn').onclick=()=>{const card=$('questCard');card.classList.toggle('hidden');$('hudQuestBtn').setAttribute('aria-expanded',String(!card.classList.contains('hidden')));};
}

