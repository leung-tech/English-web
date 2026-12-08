(() => {
  'use strict';
  const studio = window.SENIOR_ENGLISH_STUDIO;
  if (!studio) throw new Error('SENIOR_ENGLISH_STUDIO is required before senior-difficulty-data.js');

  const groups = {
    'Foundation · 基礎': [
      's4-o01', 's4-o02', 's4-o03',
      's4-p3-01', 's4-p3d-01', 's4-p3d-02', 's4-p3d-03',
      's4-p4d-01', 's4-p4d-02', 's4-p4d-03',
      's4-p3x-01', 's4-p3x-02', 's4-p3x-03',
      's4-p4x-01', 's4-p4x-02', 's4-p4x-03'
    ],
    'Intermediate · 中階': [
      's5-o01', 's5-o02', 's5-o03',
      's5-p3-01', 's5-p3d-01', 's5-p3d-02', 's5-p3d-03',
      's5-p4d-01', 's5-p4d-02', 's5-p4d-03',
      's5-p3x-01', 's5-p3x-02', 's5-p3x-03',
      's5-p4x-01', 's5-p4x-02', 's5-p4x-03'
    ],
    'Advanced · 進階': [
      's6-o01', 's6-o02', 's6-o03',
      's6-p3-01', 's6-p3d-01', 's6-p3d-02', 's6-p3d-03',
      's6-p4d-01', 's6-p4d-02', 's6-p4d-03',
      's6-p3x-01', 's6-p3x-02', 's6-p3x-03',
      's6-p4x-01', 's6-p4x-02', 's6-p4x-03'
    ]
  };

  const byId = new Map();
  studio.modules.forEach((module) => (module.items || []).forEach((item) => { if (item.id) byId.set(item.id, item); }));
  const assigned = new Set();
  Object.entries(groups).forEach(([difficulty, ids]) => ids.forEach((id) => {
    const item = byId.get(id);
    if (!item) throw new Error(`Difficulty metadata references missing senior item: ${id}`);
    if (assigned.has(id)) throw new Error(`Difficulty metadata repeats senior item: ${id}`);
    item.difficulty = difficulty.split(' · ')[0];
    item.difficultyZh = difficulty.split(' · ')[1];
    assigned.add(id);
  }));
  if (assigned.size !== 48) throw new Error(`Expected 48 explicit difficulty assignments, got ${assigned.size}`);
  window.SENIOR_DIFFICULTY_DATA = Object.freeze({ assignedIds: [...assigned], groups: Object.freeze(groups) });
})();
