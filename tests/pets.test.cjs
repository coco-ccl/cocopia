const {test}=require('node:test');const assert=require('node:assert/strict');
const rules=require('../src/systems/pet-rules.js');const save=require('../src/systems/save-format.js');
const legacy=require('./fixtures/v16.3.json');
test('V16/V17 pet migration keeps IDs, XP and selection, and initializes full resources once',()=>{
 const migrated=save.migrate({...legacy,schemaVersion:17,selectedSpell:'advanced'},{});
 assert.deepEqual(migrated.pets.map(p=>[p.id,p.xp,p.active]),legacy.pets.map(p=>[p.id,p.xp,p.active]));
 assert.equal(migrated.pets[0].hp,66);assert.equal(migrated.pets[0].mp,26);
 const pet=migrated.pets[0];pet.hp=0;pet.mp=0;pet.evolution=1;pet.bond=3;
 const next=save.migrate(JSON.parse(JSON.stringify(migrated)),{});
 assert.deepEqual(next,migrated);assert.equal(next.pets[0].hp,0);
 assert.equal(next.schemaVersion,18);assert.equal(next.captureSeals,3);assert.equal(next.petFood,3);
});
test('normalization rejects invalid/duplicate species and caps selected companions at two',()=>{
 const roster=rules.normalizeRoster([null,{id:'bad'},{id:'slime',xp:-4,active:true},{id:'slime',active:true},{id:'golem',active:true},{id:'frostSlime',active:true,hp:9999,mp:-3}]);
 assert.equal(roster.length,3);assert.equal(roster.filter(p=>p.active).length,2);
 assert.equal(roster[2].hp,55);assert.equal(roster[2].mp,0);
});
test('food heals and builds bond, caps resources, refuses redundant feeding',()=>{
 const p=rules.normalize({id:'slime',hp:0,mp:0});assert.equal(rules.feed(p),true);
 assert.equal(p.hp,20);assert.equal(p.mp,8);assert.equal(p.bond,1);
 for(let i=0;i<10;i++)rules.feed(p);
 assert.equal(p.hp,60);assert.equal(p.mp,24);assert.equal(p.bond,3);
 assert.equal(rules.feed(p),false);
});
test('evolution gates and growth retain original XP and missing health',()=>{
 const p=rules.normalize({id:'slime',xp:59,bond:3,hp:10,mp:2});
 assert.match(rules.evolutionReason(p,100),/Lv.3/);
 rules.gainXP(p,1);assert.equal(p.xp,60);assert.equal(p.hp,16);
 assert.match(rules.evolutionReason(p,29),/30핀/);assert.equal(rules.evolutionReason(p,30),'');
 rules.evolve(p);assert.equal(p.hp,36);assert.equal(p.evolution,1);assert.equal(p.xp,60);
 assert.equal(rules.stats(p).power,19);assert.equal(rules.name(p),'꽃빛콩');
 assert.match(rules.evolutionReason(p,100),/완료/);
 p.hp=0;const xp=p.xp;rules.gainXP(p,30);assert.equal(p.xp,xp);
});
function encounter(){return {enemy:{id:'frostSlime'},hp:10,max:42};}
function state(){return {quest:7,captureSeals:3,pets:[]};}
test('capture blocks locked story, boss, training, duplicate, healthy and zero HP targets',()=>{
 const s=state(),b=encounter();
 for(const [patch,label]of [[{enemy:{id:'boss',boss:true}},'boss'],[{enemy:{id:'frostSlime',training:true}},'training'],[{hp:20},'healthy'],[{hp:0},'defeated']]){
  assert.ok(rules.captureReason(s,{...b,...patch}),label);assert.equal(rules.capture(s,{...b,...patch},()=>0),null);
 }
 s.quest=6;assert.ok(rules.captureReason(s,b));s.quest=7;s.captureSeals=0;assert.ok(rules.captureReason(s,b));
 s.captureSeals=3;s.pets=[rules.normalize({id:'frostSlime'})];assert.ok(rules.captureReason(s,b));assert.equal(s.captureSeals,3);
});
test('capture success/failure use one seal; success never adds a third active pet or duplicates',()=>{
 const s=state(),b=encounter();s.pets=[rules.normalize({id:'slime',active:true}),rules.normalize({id:'golem',active:true})];
 assert.equal(rules.capture(s,b,()=>.99).success,false);assert.equal(s.captureSeals,2);assert.equal(s.pets.length,2);
 const result=rules.capture(s,b,()=>0);assert.equal(result.success,true);assert.equal(s.captureSeals,1);
 assert.equal(result.pet.active,false);assert.equal(result.pet.hp,55);assert.equal(s.pets.length,3);
 assert.equal(rules.capture(s,b,()=>0),null);assert.equal(s.captureSeals,1);
});
