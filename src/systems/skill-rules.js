/* Level-unlocked elemental spells are derived from existing progress, not saved separately. */
const SkillRules=(()=>{
 const names={
  fire:['화염구','불꽃 화살','불꽃 고리','타오르는 기둥','별똥 불꽃'],
  ice:['얼음 화살','얼음 창','고드름 낙하','서리 결정밭','눈꽃 물결'],
  earth:['바위 탄환','새싹 뿌리','가시 덩굴','바위 솟음','대지 울림']
 };
 const powers=[1,1.1,1.25,1.45,1.65],costs=[8,10,12,14,16];
 const thresholds={4:300,5:600};
 function levelAfterVictory(level,xp){
  if(level<3)return level; // The first three levels remain tied to the story.
  let next=level;for(const [rank,required] of Object.entries(thresholds))if(xp>=required)next=Math.max(next,Number(rank));return next;
 }
 function rankAvailable(state,id){const m=/^element([2-5])$/.exec(id||'');return !!m&&state.spells.includes('basic')&&state.level>=Number(m[1]);}
 function extraSpells(state,basic){
  if(!state.spells.includes('basic'))return [];
  const label=names[state.element]||names.fire,out=[];
  for(let tier=2;tier<=5;tier++)if(state.level>=tier)out.push({...basic,id:'element'+tier,name:label[tier-1],cost:costs[tier-1],power:Math.round(basic.power*powers[tier-1]),status:tier===2?null:basic.status,detail:`${tier}단계 · ${tier===2?'직접 피해':basic.detail}`,tier});
  return out;
 }
 return {names,thresholds,levelAfterVictory,rankAvailable,extraSpells};
})();
if(typeof module!=='undefined')module.exports=SkillRules;
