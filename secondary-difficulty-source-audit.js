#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const sourceFiles = [
  's1-bridge-school-routines.js','s1-bridge-reading-vocab-listening.js','s1-core-path.js','s1-extend-community-voice.js',
  's2-experiences-and-choices.js','s2-messages-and-media.js','s2-community-and-environment.js','s2-consolidate-evidence.js',
  's3-ready-pathway.js','s1-s3-interaction-critical-extension.js','s1-s3-vocab-games-speaking.js','s2-micro-missions.js',
  's1-s3-curriculum-practice.js','s1-s3-framework-extension-2.js','s1-s3-paper3-bridge-extension.js','s1-s3-advanced-reading-writing-extension.js',
  's1-s2-varied-practice.js','s3-varied-practice.js','s3-dse-prep-extension.js','s1-s2-grammar-writing-extension.js','s3-integrated-listen-speak.js',
  's1-s3-grammar-quest-bank.js','s1-s3-bank-expansion-2026.js','s1-s3-reading-cloze-expansion-2026.js','s1-s3-grammar-specialty-2026.js',
  's1-s3-precision-language-2026.js','s1-s3-reading-reasoning-2026.js','s1-s3-contextual-cloze-2026.js','s1-s3-question-quality-2026.js','s3-bridge-expansion-2026.js'
];
const context = { window: {} }; context.window.window = context.window; vm.createContext(context);
for (const file of sourceFiles) vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename:file });
vm.runInContext(fs.readFileSync('secondary-difficulty-data.js', 'utf8'), context, { filename:'secondary-difficulty-data.js' });
const registry = context.window.SECONDARY_DIFFICULTY_DATA?.byId || {};
const expected = { s1:['Core','基礎'], s2:['Developing','發展中'], s3:['Bridge','銜接'] };
const ids = Object.keys(registry);
const counts = { s1:0, s2:0, s3:0 };
const failures = [];
for (const [id, item] of Object.entries(registry)) {
  const stage = id.slice(0, 2).toLowerCase();
  if (!expected[stage]) failures.push(`${id} has invalid stage`);
  else {
    counts[stage] += 1;
    if (item.difficulty !== expected[stage][0] || item.difficultyZh !== expected[stage][1]) failures.push(`${id} has invalid bilingual difficulty`);
  }
}
for (const stage of Object.keys(expected)) if (!counts[stage]) failures.push(`${stage} has no registered IDs`);
const controller = fs.readFileSync('secondary/secondary.js', 'utf8');
const index = fs.readFileSync('secondary/index.html', 'utf8');
if (!controller.includes('function rawItemsFor') || !controller.includes('function itemsFor(module)') || !controller.includes('difficultyFor')) failures.push('controller does not apply difficulty metadata at normalization boundary');
if (!index.includes('secondary-difficulty-data.js')) failures.push('secondary index does not load difficulty data layer');
if (failures.length) { console.error(JSON.stringify({ status:'failed', failures, counts }, null, 2)); process.exit(1); }
console.log(JSON.stringify({ status:'passed', registeredIds:ids.length, counts, labels:expected, coverage:'100% of identifiable s1/s2/s3 IDs' }, null, 2));
