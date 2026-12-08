const fs = require('fs');
const vm = require('vm');

const checks = [
  { file:'s1-extend-community-voice.js', key:'S1_EXTEND_COMMUNITY_VOICE', min:{ grammar:18, vocabulary:20, reading:12, listening:12, writing:4, speaking:4, dialogues:2 } },
  { file:'s2-consolidate-evidence.js', key:'S2_CONSOLIDATE_EVIDENCE', min:{ grammar:12, vocabulary:12, reading:8, listening:8, writing:3, speaking:3, dialogues:2 } },
  { file:'s3-ready-pathway.js', key:'S3_READY_PATHWAY', min:{ grammar:12, vocabulary:12, reading:8, listening:8, writing:4, speaking:4, dialogues:2, advancedWriting:1 } },
  { file:'s1-s3-interaction-critical-extension.js', key:'S1_INTERACTION_PLUS', min:{ grammar:12, speaking:4, dialogues:3 } },
  { file:'s1-s3-interaction-critical-extension.js', key:'S2_INTERACTION_PLUS', min:{ grammar:12, speaking:4, dialogues:3 } },
  { file:'s1-s3-interaction-critical-extension.js', key:'S3_CRITICAL_PLUS', min:{ grammar:12, speaking:4, dialogues:3, advancedWriting:2 } },
  { file:'s1-s3-vocab-games-speaking.js', key:'S1_VOCAB_GAMES', min:{ games:30 } },
  { file:'s1-s3-vocab-games-speaking.js', key:'S2_VOCAB_GAMES', min:{ games:36 } },
  { file:'s2-micro-missions.js', key:'S2_MICRO_MISSIONS', min:{ games:10, advancedWriting:2 } },
  { file:'s1-s3-vocab-games-speaking.js', key:'S3_VOCAB_GAMES', min:{ games:6 } },
  { file:'s1-s3-vocab-games-speaking.js', key:'S3_SPEAKING_SIMULATIONS', min:{ simulations:3 } },
  { file:'s1-s2-varied-practice.js', key:'S1_VARIED_PRACTICE', min:{ grammar:6, reading:4, listening:8, writing:1 } },
  { file:'s1-s2-varied-practice.js', key:'S2_VARIED_PRACTICE', min:{ grammar:6, reading:4, listening:4, writing:1 } },
  { file:'s3-varied-practice.js', key:'S3_VARIED_PRACTICE', min:{ grammar:6, reading:4, listening:4, writing:2 } },
  { file:'s3-dse-prep-extension.js', key:'S3_DSE_PREP', min:{ grammar:12, advancedWriting:2 } },
  { file:'s3-bridge-expansion-2026.js', key:'S3_BRIDGE_EXPANSION_2026', min:{ grammar:18, reading:8, listening:6, advancedWriting:2 } },
  { file:'s1-s2-grammar-writing-extension.js', key:'S1_GRAMMAR_QUEST', min:{ games:12 } },
  { file:'s1-s2-grammar-writing-extension.js', key:'S2_GRAMMAR_QUEST', min:{ games:12 } },
  { file:'s1-s2-grammar-writing-extension.js', key:'S1_GENRE_WRITING', min:{ advancedWriting:2 } },
  { file:'s1-s2-grammar-writing-extension.js', key:'S2_GENRE_WRITING', min:{ advancedWriting:2 } },
  { file:'s3-integrated-listen-speak.js', key:'S3_DSE_INTEGRATED', min:{ integrated:8, advancedWriting:1, simulations:2 } },
  { file:'s1-s3-grammar-quest-bank.js', key:'S1_S3_GRAMMAR_EXPANSION', min:{ passiveGames:12, conditionalGames:12, s1Grammar:24, s2Grammar:18, s3Grammar:30, s3DseAnalysis:30 } },
  { file:'s1-s3-curriculum-practice.js', key:'S1_S3_CURRICULUM_PRACTICE', min:{ s1CurrGrammar:24, s1CurrReading:28, s1CurrWriting:3, s2CurrGrammar:24, s2CurrReading:28, s2CurrWriting:3, s3LexicalLogic:28, s3SentenceRebuild:23, s3CurrReading:28, s3CurrWriting:3 } }
];

function load(file, key) {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename:file });
  if (key === 'S1_S3_CURRICULUM_PRACTICE') {
    vm.runInContext(fs.readFileSync('s1-s3-framework-extension-2.js', 'utf8'), context, { filename:'s1-s3-framework-extension-2.js' });
    vm.runInContext(fs.readFileSync('s1-s3-paper3-bridge-extension.js', 'utf8'), context, { filename:'s1-s3-paper3-bridge-extension.js' });
    vm.runInContext(fs.readFileSync('s1-s3-advanced-reading-writing-extension.js', 'utf8'), context, { filename:'s1-s3-advanced-reading-writing-extension.js' });
  }
  return context.window[key];
}
function count(section) {
  if (!section) return 0;
  if (Array.isArray(section.questions)) return section.questions.length;
  if (Array.isArray(section.items)) return section.items.length;
  if (Array.isArray(section.scripts)) return section.scripts.reduce((n, item) => n + (item.questions || []).length, 0);
  if (Array.isArray(section.sets)) return section.sets.reduce((n, item) => n + (item.questions || []).length, 0);
  return Array.isArray(section) ? section.length : 0;
}

const failures = [];
const report = checks.map(({ file, key, min }) => {
  const data = load(file, key);
  const counts = {
    grammar: count(data.grammar), vocabulary: count(data.vocabulary), reading: count(data.reading),
    listening: count(data.listening), writing: count(data.writing), speaking: count(data.speaking),
    dialogues: count(data.dialogues), advancedWriting: count(data.advancedWriting),
    games: count(data.games), simulations: count(data.simulations),
    integrated: (data.integratedAssessments || []).reduce((n, item) => n + (item.questions || []).length, 0),
    passiveGames: (data.games || []).filter((item) => item.set === 'passive').length,
    conditionalGames: (data.games || []).filter((item) => item.set === 'conditionals').length,
    s1Grammar: count(data.s1Grammar), s2Grammar: count(data.s2Grammar), s3Grammar: count(data.s3Grammar),
    s3DseAnalysis: Object.keys(data.s3FormalResponseAnalysis || {}).length,
    s1CurrGrammar: count(data.s1Grammar), s1CurrReading: count(data.s1Reading), s1CurrWriting: count(data.s1Writing),
    s2CurrGrammar: count(data.s2Grammar), s2CurrReading: count(data.s2Reading), s2CurrWriting: count(data.s2Writing),
    s3LexicalLogic: count(data.s3Logic), s3SentenceRebuild: count(data.s3Reorder?.items),
    s3CurrReading: count(data.s3Reading), s3CurrWriting: count(data.s3Writing)
  };
  Object.entries(min).forEach(([skill, target]) => { if (counts[skill] < target) failures.push(`${key}: ${skill} ${counts[skill]} < ${target}`); });
  if (key === 'S3_BRIDGE_EXPANSION_2026') {
    const grammar = data.grammar?.questions || [];
    const reading = (data.reading?.sets || []).flatMap((set) => set.questions || []);
    const listening = (data.listening?.scripts || []).flatMap((script) => script.questions || []);
    const writing = data.advancedWriting || [];
    const validQuiz = (item) => Array.isArray(item) && item[0] && item[2] && item[3] && Array.isArray(item[4]) && item[4].length === 4 && Number.isInteger(item[5]) && item[5] >= 0 && item[5] < 4 && item[6] && item[7] && item[8];
    if (!grammar.every(validQuiz)) failures.push('S3 Bridge grammar requires bilingual prompts, four options, answers, explanations and hints');
    const readingValid = reading.every((item) => validQuiz([item[0], '', item[1], item[2], item[3], item[4], item[5], item[6], item[7]]));
    if (!readingValid) failures.push('S3 Bridge reading requires bilingual prompts, four options, answers, explanations and hints');
    if (!listening.every((item) => Array.isArray(item) && item[0] && item[1] && Array.isArray(item[2]) && item[2].length === 4 && Number.isInteger(item[3]) && item[3] >= 0 && item[3] < 4 && item[4] && item[5])) failures.push('S3 Bridge listening requires bilingual prompts, four options, answers and explanations');
    if (!writing.every((item) => item.id && item.level === 'advanced' && item.title && item.titleZh && item.prompt && item.promptZh && Array.isArray(item.sourcePack) && item.sourcePack.length >= 2 && Array.isArray(item.paragraphMap) && item.paragraphMap.length === 4 && Array.isArray(item.languageBank) && item.languageBank.length >= 4 && item.model && item.selfCheck)) failures.push('S3 Bridge writing requires source pack, four-part paragraph map, language bank, model and self-check');
  }
  if (key === 'S1_S3_CURRICULUM_PRACTICE') {
    for (const [stage, readingBank, writingBank] of [['S1', data.s1Reading, data.s1Writing], ['S2', data.s2Reading, data.s2Writing], ['S3', data.s3Reading, data.s3Writing]]) {
      const readingQuestions = readingBank?.questions || [];
      const writingTasks = writingBank || [];
      if (!readingQuestions.every((item) => Array.isArray(item) && item.length >= 10 && item[0] && item[1] && item[2] && item[3] && item[4] && Array.isArray(item[5]) && item[5].length === 4 && Number.isInteger(item[6]) && item[6] >= 0 && item[6] < 4 && item[7] && item[8] && item[9])) failures.push(`${stage}: curriculum reading requires bilingual prompts, four options and explanations`);
      if (!writingTasks.every((item) => item.id && item.level === 'advanced' && item.title && item.titleZh && Number.isInteger(item.minWords) && item.prompt && item.promptZh && Array.isArray(item.sourcePack) && item.sourcePack.length >= 2 && Array.isArray(item.paragraphMap) && item.paragraphMap.length === 4 && Array.isArray(item.languageBank) && item.languageBank.length >= 4 && item.model && item.selfCheck)) failures.push(`${stage}: curriculum advanced writing requires a bilingual scaffold, source pack, model and self-check`);
    }
  }
  return { key, counts };
});
console.log(JSON.stringify({ status:failures.length ? 'failed' : 'passed', report, failures }, null, 2));
process.exitCode = failures.length ? 1 : 0;
