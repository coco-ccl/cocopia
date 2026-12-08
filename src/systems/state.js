function freshState(){
  return {
    schemaVersion:19, selectedSpell:null, name:'신입생', element:'fire', appearance:'female', started:false,
    lessons:{runeBasics:LessonRules.fresh()}, zone:'school', px:460, py:470,
    hp:100, mp:50, level:1, xp:0,
    petFood:3, captureSeals:3, pin:20, good:0, potions:3, manaPotions:0,
    quest:0, kills:0, spells:[], boss:false, defeated:[], pets:[], gear:[], equipped:{}
  };
}

let s;
try{s=SaveFormat.load(localStorage,freshState());}catch{s=freshState();}
function normalizeQuest(){ if(s.quest===6 && s.spells.includes('advanced')) s.quest=7; if(s.quest===1 && s.spells.includes('basic')) s.quest=2; }
normalizeQuest();

let modal = false;
let B = null;
let pending = null;
let moveTarget = null;
let moveQueue = [];
let keys = new Set();
let last = performance.now();
let walkTick = 0;

