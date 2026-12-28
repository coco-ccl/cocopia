/* DOM-free battle rules; costs and base power remain compatible with V16.3. */
const CombatLessonRules=typeof module!=='undefined'?require('./lesson-rules.js'):LessonRules;
const CombatSkillRules=typeof module!=='undefined'?require('./skill-rules.js'):SkillRules;
const CombatRules = (() => {
  const names = { fire:'불꽃', ice:'얼음', earth:'대지', lunar:'달빛' };
  const statusNames = { burn:'화상', freeze:'빙결', poison:'중독' };
  const profiles = {
    slime: { element:'earth', power:9, pattern:'독성 방울', status:'poison' },
    golem: { element:'earth', power:19, pattern:'바위 강타' },
    archiveBoss: { element:'lunar', power:19, pattern:'달빛 파동', drain:4 },
    frostSlime: { element:'ice', power:9, pattern:'서리 방울', status:'freeze' },
  };
  function profile(enemy) { return profiles[enemy.id] || profiles[enemy.boss ? 'golem' : 'slime']; }
  function spells(state) {
    const basics = { fire:['화염구','🔥','#ffad52','burn'], ice:['얼음 화살','❄','#9eeaff','freeze'], earth:['바위 탄환','◆','#b0d887','poison'] };
    const [name,symbol,color,status] = basics[state.element];
    const basic={ id:'basic', name, symbol, color, status, element:state.element, cost:8, power:29+state.level*2, detail:statusNames[status], tier:1 };
    return [
      ...(state.spells.includes('basic')?[basic,...CombatSkillRules.extraSpells(state,basic)]:[]),
      { id:'advanced', name:'별빛 폭발', symbol:'✦', color:'#ffe9aa', element:state.element, cost:8, power:45, detail:'고급 속성 마법' },
      { id:'lunar', name:'달빛 심판', symbol:'☾', color:'#cfc4ff', element:'lunar', cost:8, power:60, detail:'상성에 영향받지 않음' },
    ].filter(spell => spell.id.startsWith('element')||state.spells.includes(spell.id));
  }
  function affinity(attack, defense) {
    const beats = { fire:'earth', earth:'ice', ice:'fire' };
    if (beats[attack] === defense) return 1.2;
    if (beats[defense] === attack) return .85;
    return 1;
  }
  function damage(spell, state, enemy, bonus = 0, empowered = false) {
    const base=Math.max(1, Math.round((spell.power + bonus) * affinity(spell.element, profile(enemy).element)));
    return empowered&&spell.id==='basic'&&CombatLessonRules.unlocked(state)?Math.round(base*1.2):base;
  }
  function intent(enemy, turns) {
    const p = profile(enemy), special = turns % 3 === 2;
    return { label:special ? p.pattern : '기본 공격', power:Math.round(p.power * (special ? 1.35 : 1)),
      status:special ? p.status : null, drain:special ? p.drain || 0 : 0, special };
  }
  function applyStatus(statuses, kind) {
    if (!kind) return;
    // Reapplication refreshes duration rather than stacking damage or freeze time.
    statuses[kind] = { remaining:kind === 'freeze' ? 1.5 : 4, elapsed:0 };
  }
  function tickStatuses(statuses, dt) {
    let damage = 0;
    for (const [kind, effect] of Object.entries(statuses)) {
      const active = Math.min(dt, effect.remaining);
      effect.remaining -= active;
      if (kind !== 'freeze') {
        effect.elapsed += active;
        while (effect.elapsed >= 1 - 1e-9) { damage += kind === 'burn' ? 2 : 1; effect.elapsed -= 1; }
      }
      if (effect.remaining <= 1e-9) delete statuses[kind];
    }
    return damage;
  }
  function perfectGuard(remaining){return Number.isFinite(remaining)&&remaining>0&&remaining<=.35;}
  return { perfectGuard, names, statusNames, profile, spells, affinity, damage, intent, applyStatus, tickStatuses };
})();
if (typeof module !== 'undefined') module.exports = CombatRules;
