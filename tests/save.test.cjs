const { test }=require('node:test'); const assert=require('node:assert/strict');
const format=require('../src/systems/save-format.js'); const legacy=require('./fixtures/v16.3.json');
const defaults={started:false,element:'fire',hp:100,mp:50,level:1,quest:0,name:'신입생',spells:[],pets:[],gear:[],defeated:[],equipped:{}};
test('legacy state and unknown fields survive migration and round trip',()=>{
 const migrated=format.migrate({...legacy,future:{value:42}},defaults);
 for(const key of Object.keys(legacy)){
  if(key==='pets'){for(const [i,p]of legacy.pets.entries())for(const field of Object.keys(p))assert.deepEqual(migrated.pets[i][field],p[field]);}
  else assert.deepEqual(migrated[key],legacy[key]);
 }
 assert.equal(migrated.pets[0].hp,66);assert.equal(migrated.pets[0].mp,26);
 assert.equal(migrated.selectedSpell,'advanced');assert.equal(migrated.schemaVersion,19);
 assert.deepEqual(format.migrate(JSON.parse(JSON.stringify(migrated)),defaults),migrated);
});
test('older saves receive safe defaults; invalid optional fields do not crash',()=>{
 const s=format.migrate({started:true,spells:null,pets:[null],element:'bad',quest:900,hp:-1,equipped:[]},defaults);
 assert.equal(s.quest,13);assert.equal(s.hp,0);assert.deepEqual(s.pets,[]);assert.equal(s.element,'fire');
 assert.equal(s.selectedSpell,null);assert.deepEqual(s.equipped,{});
});
test('invalid JSON is backed up without replacing an existing recovery copy',()=>{
 const values=new Map([[format.key,'{broken']]);const storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)};
 assert.deepEqual(format.load(storage,defaults),defaults);assert.equal(values.get(format.key+'-recovery'),'{broken');
 values.set(format.key,'broken-again');format.load(storage,defaults);assert.equal(values.get(format.key+'-recovery'),'{broken');
});
test('unlocked elemental selection survives a save and invalid ranks are rejected',()=>{
 const source={...legacy,level:4,spells:['basic','advanced'],selectedSpell:'element4'};
 assert.equal(format.migrate(source,defaults).selectedSpell,'element4');
 assert.equal(format.migrate({...source,level:3},defaults).selectedSpell,'advanced');
 assert.equal(format.migrate({...source,spells:[]},defaults).selectedSpell,null);
});
