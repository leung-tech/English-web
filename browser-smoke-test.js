#!/usr/bin/env node
/*
 * Browser smoke test for the static English-web release.
 * Uses Chromium's DevTools Protocol through Node 22's built-in WebSocket.
 * It never creates an account, sends credentials, uploads drafts, or writes
 * to Firebase. Objective records are kept in the page's in-memory test flow.
 */
'use strict';

const { spawn } = require('node:child_process');
const { mkdtemp, readFile, rm } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const http = require('node:http');

const BASE_URL = process.env.SMOKE_BASE_URL || 'http://127.0.0.1:4173/';
const CHROMIUM = process.env.CHROMIUM || '/usr/bin/chromium';
const WAIT_MS = Number(process.env.SMOKE_WAIT_MS || 350);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const fail = (message) => { throw new Error(message); };
const check = (condition, message) => { if (!condition) fail(message); };
const pageUrl = (path) => path === '/' ? BASE_URL : new URL(path.replace(/^\/+/, ''), BASE_URL).href;

function requestJson(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (response) => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', (chunk) => { body += chunk; });
      response.on('end', () => {
        if (response.statusCode !== 200) return reject(new Error(`HTTP ${response.statusCode}: ${url}`));
        try { resolve(JSON.parse(body)); } catch (error) { reject(error); }
      });
    }).on('error', reject);
  });
}

class CdpPage {
  constructor(socketUrl) {
    this.socketUrl = socketUrl;
    this.socket = null;
    this.nextId = 0;
    this.pending = new Map();
  }

  async connect() {
    this.socket = new WebSocket(this.socketUrl);
    this.socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (!message.id) return;
      const pending = this.pending.get(message.id);
      if (!pending) return;
      this.pending.delete(message.id);
      if (message.error) pending.reject(new Error(JSON.stringify(message.error)));
      else pending.resolve(message.result);
    };
    await new Promise((resolve, reject) => {
      this.socket.onopen = resolve;
      this.socket.onerror = () => reject(new Error('Could not connect to Chromium CDP'));
    });
    await this.command('Page.enable');
    await this.command('Runtime.enable');
  }

  command(method, params = {}) {
    const id = ++this.nextId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const result = await this.command('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture: true
    });
    if (result.exceptionDetails) fail(result.exceptionDetails.text || 'Browser evaluation failed');
    return result.result?.value;
  }

  async goto(path) {
    await this.command('Page.navigate', { url: pageUrl(path) });
    for (let i = 0; i < 30; i += 1) {
      await sleep(100);
      const ready = await this.evaluate('document.readyState');
      if (ready === 'complete') break;
    }
    await sleep(WAIT_MS);
  }

  async click(selector) {
    const result = await this.evaluate(`(() => {
      const element = document.querySelector(${JSON.stringify(selector)});
      if (!element) return { ok: false, reason: 'not found' };
      element.click();
      return { ok: true };
    })()`);
    check(result?.ok, `Cannot click ${selector}`);
    await sleep(WAIT_MS);
  }

  async text(selector) {
    return this.evaluate(`document.querySelector(${JSON.stringify(selector)})?.textContent || ''`);
  }

  async allText(selector) {
    return this.evaluate(`Array.from(document.querySelectorAll(${JSON.stringify(selector)})).map((element) => element.textContent || '').join(' | ')`);
  }

  async count(selector) {
    return this.evaluate(`document.querySelectorAll(${JSON.stringify(selector)}).length`);
  }

  async exists(selector) {
    return Boolean(await this.evaluate(`Boolean(document.querySelector(${JSON.stringify(selector)}))`));
  }

  async close() {
    try { await this.command('Page.close'); } catch { /* Chromium may already be closing. */ }
    try { this.socket.close(); } catch { /* no-op */ }
  }
}

async function launchChromium() {
  const profile = await mkdtemp(join(tmpdir(), 'english-web-smoke-'));
  const browser = spawn(CHROMIUM, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    '--remote-debugging-port=9222', `--user-data-dir=${profile}`,
    'about:blank'
  ], { stdio: ['ignore', 'ignore', 'ignore'] });
  for (let i = 0; i < 40; i += 1) {
    try {
      const pages = await requestJson('http://127.0.0.1:9222/json');
      const page = pages.find((entry) => entry.type === 'page' && entry.webSocketDebuggerUrl);
      if (page) return { browser, profile, page };
    } catch { /* CDP is not ready yet. */ }
    await sleep(100);
  }
  browser.kill('SIGTERM');
  await rm(profile, { recursive: true, force: true });
  fail('Chromium CDP did not start on port 9222');
}

async function smokeLogin(page) {
  await page.goto('/');
  check(await page.exists('#entry-view'), 'Root page did not show the login gate');
  check(await page.exists('#continue-guest'), 'Root page is missing Continue as guest');
  const accountHref = await page.evaluate('document.querySelector("[data-account-link]")?.getAttribute("href") || ""');
  check(accountHref.includes('/account/'), `Login link has unexpected target: ${accountHref}`);
  await page.goto('/account/');
  check(await page.exists('input[type="password"]'), 'Account page did not show the password field');
  check(await page.exists('button[type="submit"]'), 'Account page did not show a sign-in submit button');
  console.log('  login gate and account page: passed');
}

async function answerPrimary(page, grade) {
  await page.click(`[data-grade="${grade}"]`);
  check((await page.text('#rail-grade')).includes(`P${grade}`), `Primary grade selector failed for P${grade}`);
  await page.click('#skill-grid [data-route="language"]');
  const moduleCount = await page.count('#module-list [data-module]');
  check(moduleCount > 0, `Primary P${grade} has no language module`);
  await page.click('#module-list [data-module]');
  await page.click('#start-practice');
  const questionCount = await page.count('#question-dots [data-question-index]');
  check(questionCount > 0, `Primary P${grade} did not start a question set`);
  for (let index = 0; index < questionCount; index += 1) {
    check(await page.count('#question-content [data-choice]') > 0, `Primary P${grade} question ${index + 1} has no choices`);
    await page.click('#question-content [data-choice]');
    await page.click('#check-question');
    check(await page.exists('#feedback.show'), `Primary P${grade} question ${index + 1} did not produce feedback`);
    await page.click('#next-question');
    if (index + 1 < questionCount && process.env.SMOKE_DEBUG) console.log(`    P${grade} after next ${index + 1}: ${await page.text('#practice-subtitle')}`);
  }
  const resultState = await page.evaluate('JSON.stringify({resultClass: document.querySelector("#result-view")?.className || "", question: document.querySelector("#question-content")?.textContent?.slice(0,120) || "", dots: document.querySelectorAll("#question-dots [data-question-index]").length})');
  check(await page.exists('#result-view.visible'), `Primary P${grade} did not show a score result (${resultState})`);
  const score = await page.text('#result-score');
  check(/%|\//.test(score), `Primary P${grade} score is empty`);
  console.log(`  P${grade} answer and score (${score.trim()}): passed`);
}

async function answerSecondaryStage(page, stage) {
  await page.goto('/secondary/');
  await page.click(`[data-stage="${stage}"]`);
  await page.click('[data-route="read"]');
  const modules = await page.count('[data-module]');
  check(modules > 0, `${stage} has no reading module`);
  const progressModule = { 's1-extend': 's1-reading-reasoning', 's2-consolidate': 's2-reading-reasoning', 's3-ready': 's3-reading-reasoning' }[stage];
  check(await page.exists(`[data-module="${progressModule}"]`), `${stage} has no scoreable reading module`);
  await page.click(`[data-module="${progressModule}"]`);
  check(await page.exists('.difficulty-tag'), `${stage} task did not show difficulty metadata`);
  const difficulty = await page.text('.difficulty-tag');
  check(/Core|Developing|Bridge/.test(difficulty), `${stage} difficulty metadata has an unexpected label: ${difficulty}`);
  const step = await page.text('.step');
  const match = step.match(/\d+\s*\/\s*(\d+)/);
  const total = match ? Number(match[1]) : 1;
  for (let index = 0; index < total; index += 1) {
    check(await page.count('[data-option]') > 0, `${stage} question ${index + 1} has no choices`);
    await page.click('[data-option]');
    await page.click('[data-check]');
    if (index + 1 < total) await page.click('[data-next]');
  }
  check(await page.exists('.session-result') || await page.exists('.timed-practice-result'), `${stage} did not show a score result`);
  const result = await page.text('.session-result, .timed-practice-result');
  check(/\d+\s*\/\s*\d+/.test(result), `${stage} score is missing`);
  console.log(`  ${stage} answer and score: passed`);
}

async function answerSeniorStage(page, stage) {
  await page.goto('/senior/');
  await page.click(`[data-stage="${stage}"]`);
  await page.click('[data-skill="grammar"]');
  check(await page.count('[data-module]') > 0, `${stage} has no grammar module`);
  await page.click('[data-module]');
  check(await page.count('[data-choice]') > 0, `${stage} grammar task has no choices`);
  const scoreBefore = await page.allText('.exam-metric');
  check(await page.exists('[data-exam-start]'), `${stage} did not expose timed score start`);
  await page.click('[data-exam-start]');
  const step = await page.text('.step');
  const total = Number(step.match(/\d+\s*\/\s*(\d+)/)?.[1] || 1);
  for (let index = 0; index < total; index += 1) {
    check(await page.count('[data-choice]') > 0, `${stage} timed question ${index + 1} has no choices`);
    await page.click('[data-choice]');
    await page.click('[data-check]');
    check(await page.exists('.feedback.good, .feedback.bad'), `${stage} question ${index + 1} did not produce feedback`);
    if (index + 1 < total) await page.click('[data-next]');
  }
  check(await page.exists('[data-exam-finish]'), `${stage} did not expose the final submit action`);
  await page.click('[data-exam-finish]');
  check(await page.exists('.timed-practice-result'), `${stage} did not show the final timed result`);
  const scoreAfter = await page.allText('.timed-practice-result, .exam-metric');
  check(/\d+\s*\/\s*\d+/.test(scoreAfter), `${stage} final timed score is missing (${JSON.stringify(scoreAfter)})`);
  console.log(`  ${stage} complete timed answer and score (${scoreBefore.trim()} → ${scoreAfter.trim()}): passed`);
}

async function main() {
  const runtime = await launchChromium();
  const page = new CdpPage(runtime.page.webSocketDebuggerUrl);
  try {
    await page.connect();
    console.log(`Browser smoke test: ${BASE_URL}`);
    await smokeLogin(page);
    await page.goto('/?guest=1');
    check(await page.exists('#home-view.visible'), 'Guest practice did not open the primary practice view');
    for (const grade of [1, 2, 3, 4, 5, 6]) await answerPrimary(page, grade);
    for (const stage of ['s1-extend', 's2-consolidate', 's3-ready']) await answerSecondaryStage(page, stage);
    for (const stage of ['s4', 's5', 's6']) await answerSeniorStage(page, stage);
    console.log('Browser smoke test: PASSED (login gate, P1–S6 answer flow, scoring)');
  } finally {
    await page.close();
    runtime.browser.kill('SIGTERM');
    await sleep(100);
    await rm(runtime.profile, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(`Browser smoke test: FAILED\n${error.stack || error.message}`);
  process.exitCode = 1;
});
