/* Optional school lessons. Persistent progress is independent of story quests. */
const LessonRules=(()=>{
  const order=['focus','gather','release'];
  function fresh(){return {phase:'new',step:0,mistakes:0,bestMistakes:null};}
  function normalize(value){
    const record=value&&typeof value==='object'&&!Array.isArray(value)?value:{};
    const out={...record,...fresh()};
    if(['new','runes','practice','complete'].includes(record.phase))out.phase=record.phase;
    const count=n=>Number.isSafeInteger(n)&&n>=0?Math.min(n,9999):0;
    out.mistakes=count(record.mistakes);
    out.bestMistakes=Number.isSafeInteger(record.bestMistakes)&&record.bestMistakes>=0?Math.min(record.bestMistakes,9999):null;
    out.step=out.phase==='runes'?Math.min(count(record.step),2):['practice','complete'].includes(out.phase)?3:0;
    if(out.phase==='complete'&&out.bestMistakes===null)out.bestMistakes=out.mistakes;
    return out;
  }
  function choose(record,rune){
    const out=normalize(record);
    if(out.phase!=='runes'||!order.includes(rune))return out;
    if(order[out.step]!==rune){out.step=0;out.mistakes=Math.min(9999,out.mistakes+1);}
    else if(++out.step===order.length)out.phase='practice';
    return out;
  }
  function complete(record,win,usedBasic){
    const out=normalize(record);
    if(out.phase==='practice'&&win&&usedBasic){out.phase='complete';out.bestMistakes=Math.min(out.bestMistakes??out.mistakes,out.mistakes);}
    return out;
  }
  function unlocked(state){const best=state.lessons?.runeBasics?.bestMistakes;return !!state.spells?.includes('basic')&&Number.isSafeInteger(best)&&best>=0;}
  return {order,fresh,normalize,choose,complete,unlocked};
})();
if(typeof module!=='undefined')module.exports=LessonRules;
