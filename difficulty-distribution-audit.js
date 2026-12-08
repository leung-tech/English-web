#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const secondaryFiles = [
  's1-bridge-school-routines.js','s1-bridge-reading-vocab-listening.js','s1-core-path.js','s1-extend-community-voice.js',
  's2-experiences-and-choices.js','s2-messages-and-media.js','s2-community-and-environment.js','s2-consolidate-evidence.js',
  's3-ready-pathway.js','s1-s3-interaction-critical-extension.js','s1-s3-vocab-games-speaking.js','s2-micro-missions.js',
  's1-s3-curriculum-practice.js','s1-s3-framework-extension-2.js','s1-s3-paper3-bridge-extension.js','s1-s3-advanced-reading-writing-extension.js',
  's1-s2-varied-practice.js','s3-varied-practice.js','s3-dse-prep-extension.js','s1-s2-grammar-writing-extension.js','s3-integrated-listen-speak.js',
  's1-s3-grammar-quest-bank.js','s1-s3-bank-expansion-2026.js','s1-s3-reading-cloze-expansion-2026.js','s1-s3-grammar-specialty-2026.js',
  's1-s3-precision-language-2026.js','s1-s3-reading-reasoning-2026.js','s1-s3-contextual-cloze-2026.js','s1-s3-question-quality-2026.js','s3-bridge-expansion-2026.js'
];
function load(files, extras = []) {
  const context = { window: {} }; context.window.window = context.window; vm.createContext(context);
  for (const file of [...files, ...extras]) vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename:file });
  return context;
}
const secondary = load(secondaryFiles, ['secondary-difficulty-data.js']);
const secondaryCounts = { Core:0, Developing:0, Bridge:0 };
for (const item of Object.values(secondary.window.SECONDARY_DIFFICULTY_DATA.byId)) secondaryCounts[item.difficulty] += 1;
const seniorFiles = ['senior/senior-data.js', ...Array.from({ length: 10 }, (_, index) => `senior/senior-extension-${index + 2}.js`), 'senior/senior-extension-11.js', 'senior/senior-difficulty-data.js'];
const senior = load(seniorFiles);
const seniorById = new Map();
for (const module of senior.window.SENIOR_ENGLISH_STUDIO.modules || []) {
  if (!['paper3','paper4','oral'].includes(module.skill)) continue;
  for (const item of module.items || []) if (item.id) seniorById.set(item.id, item);
}
const seniorCounts = { Foundation:0, Intermediate:0, Advanced:0 };
for (const item of seniorById.values()) {
  const level = ['Foundation', 'Intermediate', 'Advanced'].find((candidate) => String(item.difficulty || '').startsWith(candidate));
  if (level) seniorCounts[level] += 1;
}
function summary(counts) {
  const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
  const percentages = Object.fromEntries(Object.entries(counts).map(([level, count]) => [level, Number(((count / total) * 100).toFixed(1))]));
  const values = Object.values(counts);
  return { counts, total, percentages, maxMinusMin: Math.max(...values) - Math.min(...values), maxMinusMinPercentagePoints: Number((Math.max(...Object.values(percentages)) - Math.min(...Object.values(percentages))).toFixed(1)) };
}
const result = { secondary: summary(secondaryCounts), senior: summary(seniorCounts) };
console.log(JSON.stringify(result, null, 2));
