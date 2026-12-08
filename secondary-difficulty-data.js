(() => {
  'use strict';
  const stageDifficulty = Object.freeze({
    s1: Object.freeze({ difficulty: 'Core', difficultyZh: '基礎' }),
    s2: Object.freeze({ difficulty: 'Developing', difficultyZh: '發展中' }),
    s3: Object.freeze({ difficulty: 'Bridge', difficultyZh: '銜接' })
  });
  const byId = Object.create(null);
  const seen = new WeakSet();
  const stageForId = (id) => String(id || '').match(/^(s[123])(?:-|$)/i)?.[1].toLowerCase() || null;
  const register = (id) => {
    const stage = stageForId(id);
    if (!stage || byId[id]) return;
    byId[id] = { id, stage, ...stageDifficulty[stage] };
  };
  const visit = (value) => {
    if (!value || typeof value !== 'object') return;
    if (Array.isArray(value)) {
      if (typeof value[0] === 'string') register(value[0]);
      value.forEach(visit);
      return;
    }
    if (seen.has(value)) return;
    seen.add(value);
    if (value.id) {
      const stage = stageForId(value.id);
      if (stage) {
        register(value.id);
        if (!value.difficulty) value.difficulty = stageDifficulty[stage].difficulty;
        if (!value.difficultyZh) value.difficultyZh = stageDifficulty[stage].difficultyZh;
      }
    }
    Object.values(value).forEach(visit);
  };
  Object.entries(window).forEach(([key, value]) => { if (key !== 'SECONDARY_DIFFICULTY_DATA') visit(value); });
  window.SECONDARY_DIFFICULTY_DATA = Object.freeze({ stageDifficulty, byId: Object.freeze(byId), count: Object.keys(byId).length });
})();
