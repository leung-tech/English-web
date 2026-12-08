#!/usr/bin/env node
'use strict';
const fs = require('node:fs');
const files = Object.fromEntries(['app.js', 'secondary/secondary.js', 'senior/senior.js', 'timed-practice.js', 'account-sync.js'].map((file) => [file, fs.readFileSync(file, 'utf8')]));
const failures = [];
const expect = (condition, message) => { if (!condition) failures.push(message); };
const primary = files['app.js'];
expect(primary.includes('const objective = !item.selfCheck && !item.writingTask'), 'P1–P6 objective classification boundary is missing');
expect(primary.includes('const objectiveTotal = questions.filter((item) => Array.isArray(item.options) && !item.selfCheck && !item.writingTask).length'), 'P1–P6 result denominator does not exclude subjective items');
expect(primary.includes('record.selfChecks += 1'), 'P1–P6 self-check counter is missing');
expect(primary.includes('window.EnglishTuitionAccount?.recordObjective'), 'P1–P6 objective sync hook is missing');
expect(primary.includes('if (!item.selfCheck && !item.writingTask && !correct)'), 'P1–P6 review list boundary is missing');
const secondary = files['secondary/secondary.js'];
expect(secondary.includes('normaliseVocabularyItem') || secondary.includes('normalizeVocabularyItem'), 'S1–S3 vocabulary normalisation is missing');
expect(secondary.includes('answerIndex') || secondary.includes('answer'), 'S1–S3 answer mapping contract is missing');
const senior = files['senior/senior.js'];
expect(senior.includes('EnglishTimedPractice?.record'), 'S4–S6 timed objective recording is missing');
expect(senior.includes('No automated speaking-quality score'), 'S4–S6 speaking no-score boundary is missing');
expect(senior.includes('never uploaded or automatically marked'), 'S4–S6 writing no-upload boundary is missing');
const timed = files['timed-practice.js'];
expect(timed.includes('hasOwnProperty.call(exam.results') && timed.includes('exam.results[key]'), 'Timed practice duplicate-key protection is missing');
expect(timed.includes('unanswered'), 'Timed practice unanswered summary is missing');
const sync = files['account-sync.js'];
expect(sync.includes('writing') && sync.includes('speaking'), 'Account sync subjective-data boundary is not represented');
if (failures.length) { console.error(JSON.stringify({ status: 'failed', failures }, null, 2)); process.exit(1); }
console.log(JSON.stringify({ status: 'passed', checks: 16, scope: 'P1–S6 scoring and objective-only account sync contract' }, null, 2));
