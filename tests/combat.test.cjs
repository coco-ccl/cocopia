const { test } = require('node:test');
const assert = require('node:assert/strict');
const rules = require('../src/systems/combat-rules.js');
const state = {element:'fire', level:2, spells:['basic','advanced','lunar']};
test('all learned spells remain selectable at original MP cost and base power', () => {
  const spells=rules.spells(state);
  assert.deepEqual(spells.map(s=>s.id),['basic','element2','advanced','lunar']);
  assert.deepEqual(spells.map(s=>s.cost),[8,10,8,8]);
  assert.deepEqual(spells.map(s=>s.power),[33,36,45,60]);
  assert.equal(rules.spells({...state,spells:[]}).length,0);
});
test('element cycle applies advantage, resistance, neutral lunar and equipment bonus', () => {
  for(const [a,b] of [['fire','earth'],['earth','ice'],['ice','fire']]) {
    assert.equal(rules.affinity(a,b),1.2); assert.equal(rules.affinity(b,a),.85);
  }
  assert.equal(rules.affinity('lunar','earth'),1);
  assert.equal(rules.damage(rules.spells(state)[0],state,{id:'slime1'},8),49);
  assert.equal(rules.damage(rules.spells(state).find(s=>s.id==='lunar'),state,{id:'boss',boss:true},8),68);
});
test('statuses expire, tick accurately across frame sizes and refresh without stacking', () => {
  for(const [kind,total] of [['burn',8],['poison',4],['freeze',0]]){
    const s={}; rules.applyStatus(s,kind); let damage=0;
    for(let i=0;i<100;i++) damage+=rules.tickStatuses(s,.05);
    assert.equal(damage,total); assert.deepEqual(s,{});
  }
  const s={};rules.applyStatus(s,'burn');rules.tickStatuses(s,1);rules.applyStatus(s,'burn');
  assert.equal(rules.tickStatuses(s,10),8);assert.deepEqual(s,{});
});
test('enemy special pattern is telegraphed every third turn', () => {
  assert.equal(rules.intent({id:'slime1'},0).special,false);
  assert.equal(rules.intent({id:'slime1'},2).status,'poison');
  assert.equal(rules.intent({id:'boss',boss:true},2).power,26);
  assert.equal(rules.intent({id:'archiveBoss'},2).drain,4);
  assert.equal(rules.intent({id:'archiveBoss'},3).drain,0);
});
test('perfect guard is available only inside the final active 350ms',()=>{
  assert.equal(rules.perfectGuard(.35),true);assert.equal(rules.perfectGuard(.1),true);
  for(const remaining of [.351,1.2,0,-1,NaN,Infinity,undefined])assert.equal(rules.perfectGuard(remaining),false);
});
test('completed inscription boosts only basic direct damage by 20 percent after affinity rounding',()=>{
 const unlocked={...state,lessons:{runeBasics:{bestMistakes:0}}};
 for(const element of ['fire','ice','earth']){
  const player={...unlocked,element};
  for(const spell of rules.spells(player)){
   const normal=rules.damage(spell,player,{id:'frostSlime'},5);
   assert.equal(rules.damage(spell,player,{id:'frostSlime'},5,true),spell.id==='basic'?Math.round(normal*1.2):normal);
   assert.equal(rules.damage(spell,{...player,lessons:{}},{id:'frostSlime'},5,true),normal);
   if(!spell.id.startsWith('element'))assert.equal(spell.cost,8);
  }
 }
});
test('each element unlocks five distinct tiers without replacing story spells',()=>{
 for(const element of ['fire','ice','earth'])for(let level=1;level<=5;level++){
  const spells=rules.spells({element,level,spells:['basic','advanced','lunar']}),elemental=spells.filter(s=>s.tier);
  assert.equal(elemental.length,level);assert.deepEqual(elemental.map(s=>s.tier),Array.from({length:level},(_,i)=>i+1));
  assert.equal(new Set(elemental.map(s=>s.name)).size,level);
  assert.ok(spells.some(s=>s.id==='advanced'));assert.ok(spells.some(s=>s.id==='lunar'));
 }
 for(const element of ['fire','ice','earth'])assert.equal(rules.spells({element,level:5,spells:[]}).length,0);
});
test('experience unlocks later levels only after the story reaches level three',()=>{
 const skills=require('../src/systems/skill-rules.js');
 assert.equal(skills.levelAfterVictory(2,999),2);assert.equal(skills.levelAfterVictory(3,299),3);
 assert.equal(skills.levelAfterVictory(3,300),4);assert.equal(skills.levelAfterVictory(4,600),5);assert.equal(skills.levelAfterVictory(6,0),6);
});
