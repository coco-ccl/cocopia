/* Pure, versioned save migration. Unknown fields are retained for forward compatibility. */
const PetMigrationRules=typeof module!=='undefined'?require('./pet-rules.js'):PetRules;
const LessonMigrationRules=typeof module!=='undefined'?require('./lesson-rules.js'):LessonRules;
const SaveSkillRules=typeof module!=='undefined'?require('./skill-rules.js'):SkillRules;
const SaveFormat = (() => {
  const key = 'starlight-demo-v4';
  function migrate(saved, defaults) {
    if (!saved || typeof saved !== 'object' || !saved.started) return defaults;
    const state = { ...defaults, ...saved, schemaVersion: 19 };
    for (const field of ['spells','defeated','pets','gear','clues15']) {
      state[field] = Array.isArray(state[field]) ? state[field] : [];
    }
    state.lessons=state.lessons&&typeof state.lessons==='object'&&!Array.isArray(state.lessons)?{...state.lessons}:{};
    state.lessons.runeBasics=LessonMigrationRules.normalize(state.lessons.runeBasics);
    state.spells = state.spells.filter(id => ['basic','advanced','lunar'].includes(id));
    state.pets = PetMigrationRules.normalizeRoster(state.pets);
    state.equipped = state.equipped && typeof state.equipped === 'object' && !Array.isArray(state.equipped) ? state.equipped : {};
    if (!['fire','ice','earth'].includes(state.element)) state.element = 'fire';
    if (!['female','male'].includes(state.appearance)) state.appearance = 'female';
    for (const field of ['hp','mp','level','xp','pin','good','potions','manaPotions','quest','kills','loot']) {
      if (!Number.isFinite(state[field])) state[field] = defaults[field] ?? 0;
      state[field] = Math.max(field === 'level' ? 1 : 0, Math.floor(state[field]));
    }
    for(const field of ['petFood','captureSeals'])state[field]=PetMigrationRules.integer(state[field],3);
    state.hp = Math.min(100, state.hp); state.mp = Math.min(50, state.mp); state.quest = Math.min(13, state.quest);
    if (typeof state.name !== 'string') state.name = defaults.name;
    if (!state.spells.includes(state.selectedSpell)&&!SaveSkillRules.rankAvailable(state,state.selectedSpell)) state.selectedSpell = ['lunar','advanced','basic'].find(id => state.spells.includes(id)) || null;
    return state;
  }
  function load(storage, defaults) {
    let raw;
    try { raw = storage.getItem(key); return migrate(JSON.parse(raw), defaults); }
    catch {
      // Keep malformed input available for manual recovery before a fresh save is written.
      try { if (raw && !storage.getItem(key + '-recovery')) storage.setItem(key + '-recovery', raw); } catch {}
      return defaults;
    }
  }
  return { key, migrate, load };
})();
if (typeof module !== 'undefined') module.exports = SaveFormat;
