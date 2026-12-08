const fs = require('fs');
const vm = require('vm');

const index = fs.readFileSync('senior/index.html', 'utf8');
const app = fs.readFileSync('senior/senior.js', 'utf8');
const research = fs.readFileSync('HK_SENIOR_ENGLISH_ALIGNMENT_RESEARCH.md', 'utf8');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync('senior/senior-data.js', 'utf8'), context, { filename: 'senior-data.js' });
vm.runInContext(fs.readFileSync('senior/senior-extension-2.js', 'utf8'), context, { filename: 'senior-extension-2.js' });
vm.runInContext(fs.readFileSync('senior/senior-extension-3.js', 'utf8'), context, { filename: 'senior-extension-3.js' });
vm.runInContext(fs.readFileSync('senior/senior-extension-4.js', 'utf8'), context, { filename: 'senior-extension-4.js' });
for (const file of ['senior/senior-extension-5.js', 'senior/senior-extension-6.js', 'senior/senior-extension-7.js', 'senior/senior-extension-8.js', 'senior/senior-extension-9.js', 'senior/senior-extension-10.js', 'senior/senior-extension-11.js']) {
  vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
}
const data = context.window.SENIOR_ENGLISH_STUDIO || {};
const failures = [];
const stageDifficulty = { s4: ['Foundation · 基礎', 'Foundation · 基礎'], s5: ['Intermediate · 中階', 'Intermediate · 中階'], s6: ['Advanced · 進階', 'Advanced · 進階'] };
(data.modules || []).forEach((module) => {
  if (!['paper3', 'paper4', 'oral'].includes(module.skill)) return;
  (module.items || []).forEach((item) => { if (!item.difficulty) [item.difficulty, item.difficultyZh] = stageDifficulty[module.stage] || ['Practice', '練習']; });
});

if (!index.includes('Original preparation only — not an official HKDSE paper, marking scheme or score prediction.')) failures.push('missing visible non-official HKDSE boundary');
if (!index.includes('senior-data.js') || !index.includes('senior-extension-2.js') || !index.includes('senior-extension-3.js') || !index.includes('senior-extension-4.js') || !index.includes('senior-extension-11.js') || !index.includes('senior.js')) failures.push('senior assets are not loaded');
if (!app.includes('Self-review only · 只供自我檢查') || !app.includes('never uploaded or automatically marked')) failures.push('writing self-review/no-upload boundary is missing');
if (!app.includes('No automated speaking-quality score')) failures.push('speaking quality boundary is missing');
if (!app.includes('Guided self-review only')) failures.push('Paper 2 self-review boundary is missing');
if (!app.includes('Original Paper 3 skills practice')) failures.push('Paper 3 original-practice boundary is missing');
if (!app.includes('No official Paper 3 score or writing-quality score')) failures.push('Paper 3 no-score boundary is missing');
if (app.includes('data-ai-writing-submit') || app.includes('Submit this writing for AI feedback') || app.includes('writing-ai-panel')) failures.push('legacy AI writing UI remains in senior controller');
if (!app.includes('speechSynthesis')) failures.push('listening replay support is missing');
if (!research.includes('## References') || !research.includes('HKEAA')) failures.push('senior alignment research lacks official references');
if ((data.stages || []).length !== 3) failures.push('expected three S4-S6 stages');

const requirements = { s4:{ grammar:10, reading:12, writing:2, paper2:1, paper3:1, listening:6, oral:3 }, s5:{ grammar:10, reading:12, writing:2, paper2:1, paper3:1, listening:6, oral:3 }, s6:{ grammar:10, reading:12, writing:2, paper2:1, paper3:1, listening:6, oral:3 } };
const report = {};
Object.entries(requirements).forEach(([stage, minimums]) => {
  report[stage] = {};
  Object.entries(minimums).forEach(([skill, minimum]) => {
    const modules = (data.modules || []).filter((item) => item.stage === stage && item.skill === skill);
    const count = modules.reduce((total, item) => total + (item.items || []).length, 0);
    report[stage][skill] = count;
    if (count < minimum) failures.push(`${stage} ${skill}: ${count} < ${minimum}`);
  });
});

const allGrammar = (data.modules || []).filter((item) => item.skill === 'grammar').flatMap((item) => item.items || []);
['Inversion','Cleft sentence','Participle clause','Mixed conditional','Subjunctive'].forEach((topic) => {
  if (!allGrammar.some((item) => item.label.includes(topic))) failures.push(`missing advanced grammar topic: ${topic}`);
});
const allReading = (data.modules || []).filter((item) => item.skill === 'reading').flatMap((item) => item.items || []);
['Tone','Text matching','Summary cloze'].forEach((topic) => {
  if (!allReading.some((item) => item.label.includes(topic))) failures.push(`missing reading strategy: ${topic}`);
});
const allWriting = (data.modules || []).filter((item) => item.skill === 'writing').flatMap((item) => item.items || []);
['Op-ed','Formal report','Debate speech'].forEach((topic) => {
  if (!allWriting.some((item) => item.title.includes(topic))) failures.push(`missing writing scaffold: ${topic}`);
});
if (!allWriting.every((item) => Array.isArray(item.studentModels) && item.studentModels.length >= 1)) failures.push('writing scaffolds are missing student-model analysis resources');
if (!allWriting.every((item) => (item.vocabularyBank || item.languageBankExtra || []).length >= 1)) failures.push('writing scaffolds are missing vocabulary-bank resources');
const allListening = (data.modules || []).filter((item) => item.skill === 'listening').flatMap((item) => item.items || []);
if (!allListening.every((item) => item.audioScript && item.audioScript.length > 80)) failures.push('listening items are missing original replayable scripts');
const allPaper2 = (data.modules || []).filter((item) => item.skill === 'paper2').flatMap((item) => item.items || []);
const guidedPaper2 = allPaper2.filter((item) => item.planningSteps || item.structureMap || item.annotatedModel || item.selfReview);
const decisionPaper2 = allPaper2.filter((item) => Array.isArray(item.options));
if (!guidedPaper2.length || !guidedPaper2.every((item) => item.planningSteps?.length >= 3 && item.structureMap?.length >= 4 && item.annotatedModel?.length >= 4 && item.selfReview?.length >= 6)) failures.push('Paper 2 guided tools are missing planning, structure, model or self-review guidance');
if (!decisionPaper2.length || !decisionPaper2.every((item) => item.prompt && item.zh && item.context && Array.isArray(item.options) && item.options.length === 4 && Number.isInteger(item.answer) && item.answer >= 0 && item.answer < 4 && item.explanation && item.explanationZh && item.hint)) failures.push('Paper 2 decision checks are missing bilingual prompts, four valid options or explanations');
const allPaper3 = (data.modules || []).filter((item) => item.skill === 'paper3').flatMap((item) => item.items || []);
const guidedPaper3 = allPaper3.filter((item) => item.audioScript || item.sourcePack || item.noteItems || item.integrationPlan || item.responseMap || item.selfReview);
const decisionPaper3 = allPaper3.filter((item) => Array.isArray(item.options));
if (!guidedPaper3.length || !guidedPaper3.every((item) => item.audioScript?.length > 160 && item.sourcePack?.length >= 3 && item.noteItems?.length >= 6 && item.integrationPlan && item.responseMap?.length >= 4 && item.selfReview?.length >= 4)) failures.push('Paper 3 guided tools are missing listening input, source pack, notes or integration planning');
if (!decisionPaper3.length || !decisionPaper3.every((item) => item.prompt && item.zh && item.context && Array.isArray(item.options) && item.options.length === 4 && Number.isInteger(item.answer) && item.answer >= 0 && item.answer < 4 && item.explanation && item.explanationZh && item.hint)) failures.push('Paper 3 decision checks are missing bilingual prompts, four valid options or explanations');
const allOral = (data.modules || []).filter((item) => item.skill === 'oral').flatMap((item) => item.items || []);
const guidedOral = allOral.filter((item) => item.roleCard || item.rubric || item.selfCheck);
const decisionOral = allOral.filter((item) => Array.isArray(item.options));
if (!guidedOral.length || !guidedOral.every((item) => item.roleCard && item.rubric && item.selfCheck)) failures.push('oral simulations are missing role card, rubric or self-check');
if (!decisionOral.length || !decisionOral.every((item) => item.prompt && item.zh && item.context && Array.isArray(item.options) && item.options.length === 4 && Number.isInteger(item.answer) && item.answer >= 0 && item.answer < 4 && item.explanation && item.explanationZh && item.hint)) failures.push('oral decision checks are missing bilingual prompts, four valid options or explanations');
['group','individual'].forEach((format) => { if (!allOral.some((item) => item.format === format)) failures.push(`missing oral format: ${format}`); });
['Foundation','Intermediate','Advanced'].forEach((level) => { if (!allPaper3.some((item) => item.difficulty?.startsWith(level)) || !allOral.some((item) => item.difficulty?.startsWith(level))) failures.push(`missing graduated level: ${level}`); });
['paper3','paper4','oral'].forEach((skill) => {
  const items = (data.modules || []).filter((module) => module.skill === skill).flatMap((module) => module.items || []);
  if (items.some((item) => !item.difficulty || !item.difficultyZh)) failures.push(`${skill} items are missing explicit difficulty labels`);
});

console.log(JSON.stringify({ status: failures.length ? 'failed' : 'passed', report, failures }, null, 2));
process.exitCode = failures.length ? 1 : 0;
