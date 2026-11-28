// Capture is an optional post-admission encounter, with no quest or kill rewards.
zones.forest.objects.push({id:'frostSlime',type:'enemy',name:'서리 슬라임',x:745,y:450});
const capturedThisVisit=new Set();
const zoneBeforeCapture=setZone;setZone=function(...args){capturedThisVisit.clear();return zoneBeforeCapture(...args);};
const visibleBefore18=visibleObjects;
visibleObjects=function(){return visibleBefore18().filter(o=>(o.id!=='frostSlime'||s.quest>=7)&&!capturedThisVisit.has(s.zone+':'+o.id));};
function attemptCapture(){
  if(!B||B.resolving||B.pg<100||B.playerStatus.freeze)return;
  const reason=PetRules.captureReason(s,B);
  if(reason){$('bl').textContent=reason;return;}
  const current=B,result=PetRules.capture(s,B);
  if(!result)return;
  B.queued=null;B.pg=0;B.resolving=true;save();updateBattleUI();
  $('bl').textContent='포획 부적이 반짝입니다…';
  setTimeout(()=>{
    if(B!==current)return;
    if(result.success){
      capturedThisVisit.add(s.zone+':'+B.enemy.id);
      B=null;$('battle').classList.add('hidden');petTrail=[];updateUI();save();
      log(PetRules.name(result.pet)+'이 새 동료가 되었습니다! '+(result.pet.active?'함께 동행합니다.':'펫 메뉴에서 동행을 바꿀 수 있어요.'));
      presentResult('새로운 동료',PetRules.name(result.pet)+'과 함께하게 되었어요',result.pet.active?'모험을 함께 떠나요!':'펫 메뉴에서 동행 중인 친구를 바꿀 수 있어요.');
      sound14.effect('pet');
    }else{B.resolving=false;$('bl').textContent='포획 실패! 부적 1개를 사용했습니다.';updateBattleUI();}
  },600);
}
