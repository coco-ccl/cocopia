const {test}=require('node:test');const assert=require('node:assert/strict');
const rules=require('../src/systems/lesson-rules.js');const save=require('../src/systems/save-format.js');const legacy=require('./fixtures/v16.3.json');
test('lesson migration keeps V18 resources, story and future records; invalid progress is normalized',()=>{
 const state={...legacy,schemaVersion:18,pets:[{id:'slime',xp:45,active:true,hp:0,mp:0,bond:3,evolution:1}],lessons:{futureLesson:{value:42},runeBasics:{phase:'runes',step:99,mistakes:-3,bestMistakes:'0',future:42}}};
 const next=save.migrate(state,{});assert.equal(next.schemaVersion,19);assert.equal(next.quest,state.quest);assert.deepEqual(next.pets,state.pets);
 assert.deepEqual(next.lessons.futureLesson,{value:42});assert.deepEqual(next.lessons.runeBasics,{phase:'runes',step:2,mistakes:0,bestMistakes:null,future:42});
 assert.deepEqual(save.migrate(JSON.parse(JSON.stringify(next)),{}),next);
 assert.deepEqual(rules.normalize(null),rules.fresh());assert.deepEqual(rules.normalize([]),rules.fresh());
});
test('rune order resets on wrong input and unlocks practice only after all three correct choices',()=>{
 let r={...rules.fresh(),phase:'runes'};r=rules.choose(r,'focus');assert.equal(r.step,1);
 r=rules.choose(r,'release');assert.equal(r.step,0);assert.equal(r.mistakes,1);
 for(const id of rules.order)r=rules.choose(r,id);
 assert.equal(r.phase,'practice');assert.equal(r.step,3);assert.deepEqual(rules.choose(r,'focus'),r);
});
test('only victory after basic magic grants a lesson stamp; repeated completion keeps best score',()=>{
 const r={phase:'practice',step:3,mistakes:2,bestMistakes:null};
 assert.equal(rules.complete(r,false,true).phase,'practice');assert.equal(rules.complete(r,true,false).phase,'practice');
 const completed=rules.complete(r,true,true);assert.equal(completed.phase,'complete');assert.equal(completed.bestMistakes,2);
 assert.equal(rules.complete({...r,mistakes:5,bestMistakes:2},true,true).bestMistakes,2);
 assert.equal(rules.complete({...r,mistakes:0,bestMistakes:2},true,true).bestMistakes,0);
 assert.equal(rules.complete({...r,phase:'runes'},true,true).phase,'runes');
});
test('combat inscription unlock requires a real completion score and basic spell, and survives retry',()=>{
 for(const best of [null,undefined,'0',-1,NaN])assert.equal(rules.unlocked({spells:['basic'],lessons:{runeBasics:{bestMistakes:best}}}),false);
 assert.equal(rules.unlocked({spells:[],lessons:{runeBasics:{bestMistakes:0}}}),false);
 assert.equal(rules.unlocked({spells:['basic'],lessons:{runeBasics:{phase:'runes',bestMistakes:0}}}),true);
});
