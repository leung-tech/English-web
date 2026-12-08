#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const context = { window: {} };
vm.createContext(context);
for (const file of [
  'senior/senior-data.js', 'senior/senior-extension-2.js', 'senior/senior-extension-3.js',
  'senior/senior-extension-4.js', 'senior/senior-extension-5.js', 'senior/senior-extension-6.js',
  'senior/senior-extension-7.js', 'senior/senior-extension-8.js', 'senior/senior-extension-9.js',
  'senior/senior-extension-10.js', 'senior/senior-extension-11.js', 'senior/senior-difficulty-data.js'
]) vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
const studio = context.window.SENIOR_ENGLISH_STUDIO;
const metadata = context.window.SENIOR_DIFFICULTY_DATA;
const expected = { s4: 'Foundation', s5: 'Intermediate', s6: 'Advanced' };
const failures = [];
const items = (studio.modules || []).flatMap((module) => (module.items || []).map((item) => ({ ...item, stage: module.stage, skill: module.skill, module: module.id })));
const byId = new Map(items.map((item) => [item.id, item]));
const ids = metadata?.assignedIds || [];
if (ids.length !== 48) failures.push(`metadata count ${ids.length}/48`);
for (const id of ids) {
  const item = byId.get(id);
  if (!item) { failures.push(`missing item ${id}`); continue; }
  if (!['paper3', 'paper4', 'oral'].includes(item.skill)) failures.push(`${id} has unexpected skill ${item.skill}`);
  if (item.difficulty !== expected[item.stage] || !item.difficultyZh) failures.push(`${id} has incorrect bilingual difficulty metadata`);
}
for (const item of items.filter((item) => ['paper3', 'paper4', 'oral'].includes(item.skill))) {
  if (!item.difficulty || !item.difficultyZh) failures.push(`${item.id} missing assembled difficulty label`);
}
if (failures.length) { console.error(JSON.stringify({ status: 'failed', failures }, null, 2)); process.exit(1); }
console.log(JSON.stringify({ status: 'passed', explicitAssignments: ids.length, eligibleItems: items.filter((item) => ['paper3', 'paper4', 'oral'].includes(item.skill)).length, coverage: '100%' }, null, 2));
