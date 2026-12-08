const fs = require('fs');
const vm = require('vm');

const files = ['senior/senior-data.js', ...Array.from({ length: 10 }, (_, index) => `senior/senior-extension-${index + 2}.js`), 'senior/senior-difficulty-data.js'];
const context = { window: {} };
vm.createContext(context);
for (const file of files) vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });

const studio = context.window.SENIOR_ENGLISH_STUDIO || {};
const failures = [];
const ids = new Map();
const counts = {};
const hasText = (value) => typeof value === 'string' && value.trim().length > 0;
const hasArray = (value, minimum = 1) => Array.isArray(value) && value.length >= minimum;

function checkObjective(item, module) {
  const required = ['id', 'label', 'prompt', 'zh', 'explanation', 'explanationZh', 'hint'];
  required.forEach((key) => { if (!hasText(item[key])) failures.push(`${item.id || module.id}: missing ${key}`); });
  if (!Array.isArray(item.options) || item.options.length !== 4 || item.options.some((option) => !hasText(option))) failures.push(`${item.id || module.id}: options must contain four non-empty choices`);
  else if (new Set(item.options.map((option) => String(option).trim())).size !== 4) failures.push(`${item.id}: options are not unique`);
  if (!Number.isInteger(item.answer) || item.answer < 0 || item.answer >= 4) failures.push(`${item.id || module.id}: answer index is invalid`);
}

for (const module of studio.modules || []) {
  if (!module.id || !['s4', 's5', 's6'].includes(module.stage) || !module.skill || !Array.isArray(module.items)) failures.push(`${module.id || 'unknown'}: invalid module envelope`);
  counts[module.stage] ||= {};
  counts[module.stage][module.skill] = (counts[module.stage][module.skill] || 0) + (module.items || []).length;
  for (const item of module.items || []) {
    if (!hasText(item.id)) failures.push(`${module.id}: item is missing a stable ID`);
    else if (ids.has(item.id)) failures.push(`duplicate item ID ${item.id} in ${module.id} and ${ids.get(item.id)}`);
    else ids.set(item.id, module.id);

    if (Array.isArray(item.options)) checkObjective(item, module);
    if (module.skill === 'grammar' || module.skill === 'reading' || module.skill === 'listening') checkObjective(item, module);
    if (module.skill === 'listening' && (!hasText(item.audioScript) || item.audioScript.length < 80)) failures.push(`${item.id}: listening script is missing or too short`);

    if (module.skill === 'writing') {
      ['title', 'titleZh', 'prompt', 'promptZh', 'model', 'selfCheck'].forEach((key) => { if (!hasText(item[key])) failures.push(`${item.id}: writing missing ${key}`); });
      if (!hasArray(item.sourcePack, 2) || !hasArray(item.paragraphMap, 4) || !hasArray(item.languageBank) || !hasArray(item.studentModels)) failures.push(`${item.id}: writing scaffold is incomplete`);
    }
    if (module.skill === 'paper2' && !Array.isArray(item.options)) {
      ['title', 'titleZh', 'prompt', 'promptZh'].forEach((key) => { if (!hasText(item[key])) failures.push(`${item.id}: Paper 2 missing ${key}`); });
      if (!hasArray(item.planningSteps, 3) || !hasArray(item.structureMap, 4) || !hasArray(item.annotatedModel, 4) || !hasArray(item.selfReview, 6)) failures.push(`${item.id}: Paper 2 guided scaffold is incomplete`);
    }
    if (module.skill === 'paper3' && !Array.isArray(item.options)) {
      ['title', 'titleZh', 'audioScript', 'integrationPlan', 'integrationPlanZh'].forEach((key) => { if (!hasText(item[key])) failures.push(`${item.id}: Paper 3 missing ${key}`); });
      if (!hasArray(item.sourcePack, 3) || !hasArray(item.noteItems, 6) || !hasArray(item.responseMap, 4) || !hasArray(item.selfReview, 4)) failures.push(`${item.id}: Paper 3 guided scaffold is incomplete`);
    }
    if (module.skill === 'oral' && !Array.isArray(item.options)) {
      ['title', 'titleZh', 'roleCard', 'roleCardZh', 'selfCheck'].forEach((key) => { if (!hasText(item[key]) && !hasArray(item[key])) failures.push(`${item.id}: Oral missing ${key}`); });
      if (!hasArray(item.rubric, 4)) failures.push(`${item.id}: Oral rubric is incomplete`);
    }
  }
}

console.log(JSON.stringify({ status: failures.length ? 'failed' : 'passed', modules: (studio.modules || []).length, uniqueIds: ids.size, counts, failures }, null, 2));
process.exitCode = failures.length ? 1 : 0;
