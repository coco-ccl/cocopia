/* Pure pet progression and capture rules. IDs and cumulative XP stay compatible. */
const PetRules = (() => {
  const defs = {
    slime:{name:'이끼콩',evolvedName:'꽃빛콩',skill:'잎새 탄환',evolvedSkill:'꽃잎 소나기',power:9,skillCost:3,cost:0,hp:60,hpGrowth:6,mp:24,trait:'균형 성장'},
    golem:{name:'수정돌이',evolvedName:'별수정돌이',skill:'수정 강타',evolvedSkill:'별수정 강타',power:13,skillCost:4,cost:35,hp:80,hpGrowth:8,mp:20,trait:'높은 체력'},
    frostSlime:{name:'서리콩',evolvedName:'겨울별콩',skill:'서리 탄환',evolvedSkill:'눈꽃 소나기',power:10,skillCost:3,cost:null,hp:55,hpGrowth:5,mp:30,trait:'높은 마나'},
  };
  const prices={petFood:4,captureSeals:6,evolution:30};
  const integer=(value,fallback=0)=>Number.isFinite(value)?Math.max(0,Math.floor(value)):fallback;
  function level(p){return 1+Math.floor(integer(p.xp)/30);}
  function stats(p){
    const d=defs[p.id], growth=level(p)-1, evolved=p.evolution===1;
    return {hp:d.hp+growth*d.hpGrowth+(evolved?20:0),mp:d.mp+growth*2+(evolved?8:0),
      power:d.power+growth*3+(evolved?4:0),skillCost:d.skillCost};
  }
  function normalize(p){
    const pet={...p,xp:integer(p.xp),active:!!p.active,evolution:p.evolution===1?1:0,bond:Math.min(3,integer(p.bond))};
    const max=stats(pet);
    pet.hp=Math.min(max.hp,integer(p.hp,max.hp));pet.mp=Math.min(max.mp,integer(p.mp,max.mp));
    return pet;
  }
  function normalizeRoster(pets){
    let active=0;
    return (Array.isArray(pets)?pets:[]).filter(p=>p&&Object.hasOwn(defs,p.id))
      .filter((p,i,all)=>all.findIndex(q=>q.id===p.id)===i).map(p=>{
        const pet=normalize(p);if(pet.active&&++active>2)pet.active=false;return pet;
      });
  }
  function name(p){return p.evolution===1?defs[p.id].evolvedName:defs[p.id].name;}
  function skill(p){return p.evolution===1?defs[p.id].evolvedSkill:defs[p.id].skill;}
  function needsCare(p){const max=stats(p);return p.hp<max.hp||p.mp<max.mp;}
  function heal(p){const max=stats(p);p.hp=max.hp;p.mp=max.mp;}
  function canFeed(p){return needsCare(p)||p.bond<3;}
  function feed(p){
    if(!canFeed(p))return false;
    const max=stats(p);p.hp=Math.min(max.hp,p.hp+20);p.mp=Math.min(max.mp,p.mp+8);p.bond=Math.min(3,p.bond+1);return true;
  }
  function evolutionReason(p,pin){
    if(p.evolution===1)return '최종 진화 완료';
    if(p.hp===0)return '먼저 기절한 펫을 치료하세요';
    if(level(p)<3)return 'Lv.3부터 진화 가능';
    if(p.bond<3)return '먹이로 친밀도 3을 채우세요';
    if(pin<prices.evolution)return '30핀이 필요해요';
    return '';
  }
  function evolve(p){
    const before=stats(p);p.evolution=1;const after=stats(p);
    p.hp+=after.hp-before.hp;p.mp+=after.mp-before.mp;
  }
  function gainXP(p,xp){
    if(p.hp===0)return;
    const before=stats(p);p.xp+=xp;const after=stats(p);
    p.hp+=after.hp-before.hp;p.mp=Math.min(after.mp,p.mp+after.mp-before.mp+3);
  }
  function captureId(enemy){return enemy.id==='frostSlime'?'frostSlime':/^slime[1-3]$/.test(enemy.id)?'slime':null;}
  function captureReason(state,battle){
    if(!battle)return '전투 중에만 포획할 수 있어요';
    if(battle.enemy.training)return '연습 상대는 포획할 수 없어요';
    if(battle.enemy.boss||!captureId(battle.enemy))return '이 몬스터는 포획할 수 없어요';
    if(state.quest<7)return '입학 시험을 먼저 완료하세요';
    if(state.pets.some(p=>p.id===captureId(battle.enemy)))return '이미 함께하는 종류예요';
    if(!state.captureSeals)return '포획 부적이 필요해요';
    if(battle.hp<=0||battle.hp/battle.max>.35)return '상대 HP를 35% 이하로 낮추세요';
    return '';
  }
  function captureChance(battle){return Math.min(.85,.65+(1-battle.hp/battle.max)*.2);}
  function capture(state,battle,random=Math.random){
    if(captureReason(state,battle))return null;
    state.captureSeals--;
    if(random()>=captureChance(battle))return {success:false};
    const id=captureId(battle.enemy),pet=normalize({id,xp:0,active:state.pets.filter(p=>p.active).length<2});
    state.pets.push(pet);return {success:true,pet};
  }
  return {defs,prices,integer,level,stats,normalize,normalizeRoster,name,skill,needsCare,heal,canFeed,feed,evolutionReason,evolve,gainXP,captureId,captureReason,captureChance,capture};
})();
if(typeof module!=='undefined')module.exports=PetRules;
