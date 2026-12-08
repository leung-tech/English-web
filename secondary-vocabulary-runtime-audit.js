const fs = require('fs');
const vm = require('vm');

const sourceFiles = [
  's1-bridge-school-routines.js', 's1-bridge-reading-vocab-listening.js', 's1-core-path.js',
  's1-extend-community-voice.js', 's2-experiences-and-choices.js', 's2-messages-and-media.js',
  's2-community-and-environment.js', 's2-consolidate-evidence.js', 's3-ready-pathway.js',
  's1-s3-interaction-critical-extension.js', 's1-s3-vocab-games-speaking.js', 's2-micro-missions.js',
  's1-s3-curriculum-practice.js', 's1-s3-framework-extension-2.js', 's1-s3-paper3-bridge-extension.js',
  's1-s3-advanced-reading-writing-extension.js', 's1-s2-varied-practice.js', 's3-varied-practice.js',
  's3-dse-prep-extension.js', 's1-s2-grammar-writing-extension.js', 's3-integrated-listen-speak.js',
  's1-s3-grammar-quest-bank.js', 's1-s3-bank-expansion-2026.js', 's1-s3-reading-cloze-expansion-2026.js',
  's1-s3-grammar-specialty-2026.js', 's1-s3-precision-language-2026.js', 's1-s3-reading-reasoning-2026.js',
  's1-s3-contextual-cloze-2026.js', 's1-s3-question-quality-2026.js'
];
const context = { window: {} };
context.window.window = context.window;
vm.createContext(context);
for (const file of sourceFiles) vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });

const failures = [];
let vocabularyItems = 0;
const seen = new WeakSet();
function visit(value, path = 'window') {
  if (!value || typeof value !== 'object' || seen.has(value)) return;
  seen.add(value);
  if (Array.isArray(value)) {
    for (const [index, item] of value.entries()) {
      if (Array.isArray(item) && Array.isArray(item[6]) && item.length >= 7 && typeof item[5] !== 'undefined') {
        vocabularyItems += 1;
        const options = item[6].map((option) => String(option).trim().toLowerCase());
        const answer = String(item[5]).trim().toLowerCase();
        if (options.length !== 4 || !options.includes(answer)) failures.push(`${path}[${index}] has an invalid vocabulary answer/options contract`);
      }
      visit(item, `${path}[${index}]`);
    }
    return;
  }
  for (const [key, child] of Object.entries(value)) visit(child, `${path}.${key}`);
}
visit(context.window);
const controller = fs.readFileSync('secondary/secondary.js', 'utf8');
if (!controller.includes('function normalizeVocabularyItem')) failures.push('runtime vocabulary normalizer is missing');
if (!controller.includes('options.findIndex')) failures.push('runtime vocabulary string-to-index mapping is missing');
if (!controller.includes('Vocabulary answer is not present in options')) failures.push('invalid vocabulary answer must fail explicitly');
if (vocabularyItems < 100) failures.push(`unexpected vocabulary item count: ${vocabularyItems}`);

console.log(JSON.stringify({ status: failures.length ? 'failed' : 'passed', vocabularyItems, failures }, null, 2));
process.exitCode = failures.length ? 1 : 0;
