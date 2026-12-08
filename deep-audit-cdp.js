#!/usr/bin/env node
'use strict';
const {spawn}=require('node:child_process');
const {mkdtemp,rm,mkdir,writeFile}=require('node:fs/promises');
const {tmpdir}=require('node:os'); const {join}=require('node:path'); const http=require('node:http');
const BASE=process.env.AUDIT_BASE_URL||'http://127.0.0.1:4173/';
const OUT=process.env.AUDIT_OUT||join(process.cwd(),'audit-artifacts'); const CHROMIUM=process.env.CHROMIUM||'/usr/bin/chromium';
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); const fail=m=>{throw new Error(m)}; const check=(x,m)=>{if(!x)fail(m)};
function json(url){return new Promise((res,rej)=>http.get(url,r=>{let b='';r.on('data',x=>b+=x);r.on('end',()=>{try{res(JSON.parse(b))}catch(e){rej(e)}})}).on('error',rej))}
class Page{constructor(ws){this.ws=new WebSocket(ws);this.i=0;this.p=new Map();this.ready=new Promise((resolve,reject)=>{this.ws.onopen=resolve;this.ws.onerror=reject});this.ws.onmessage=e=>{let m=JSON.parse(e.data),p=this.p.get(m.id);if(!p)return;this.p.delete(m.id);m.error?p[1](new Error(JSON.stringify(m.error))):p[0](m.result)}}
 cmd(method,params={}){let id=++this.i;return new Promise((a,b)=>{this.p.set(id,[a,b]);this.ws.send(JSON.stringify({id,method,params}))})}
 async ev(expr){let r=await this.cmd('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true,userGesture:true});if(r.exceptionDetails)fail(r.exceptionDetails.text);return r.result?.value}
 async goto(path){await this.cmd('Page.navigate',{url:new URL(path.replace(/^\//,''),BASE).href});for(let i=0;i<40;i++){await sleep(75);if(await this.ev('document.readyState')==='complete')break}await sleep(250)}
 async click(s){check(await this.ev(`(()=>{let e=document.querySelector(${JSON.stringify(s)});if(!e)return false;e.click();return true})()`),`missing ${s}`);await sleep(150)}
 async shot(name){let r=await this.cmd('Page.captureScreenshot',{format:'png',captureBeyondViewport:true});await writeFile(join(OUT,name),Buffer.from(r.data,'base64'))}
}
async function launch(){let profile=await mkdtemp(join(tmpdir(),'english-audit-'));let b=spawn(CHROMIUM,['--headless=new','--no-sandbox','--disable-gpu','--hide-scrollbars','--remote-debugging-port=9223',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore'});for(let i=0;i<50;i++){try{let ps=await json('http://127.0.0.1:9223/json');let p=ps.find(x=>x.type==='page');if(p)return{b,profile,p}}catch{}await sleep(100)};fail('CDP unavailable')}
async function main(){await mkdir(join(OUT,'screenshots','desktop'),{recursive:true});await mkdir(join(OUT,'screenshots','ipad'),{recursive:true});await mkdir(join(OUT,'screenshots','iphone14'),{recursive:true});await mkdir(join(OUT,'screenshots','iphone17'),{recursive:true});await mkdir(join(OUT,'network'),{recursive:true});
let rt=await launch(),p=new Page(rt.p.webSocketDebuggerUrl), net=[];await p.ready;await p.cmd('Page.enable');await p.cmd('Runtime.enable');await p.cmd('Network.enable');
// A separate CDP listener cannot be attached through the simple wrapper, so record request URLs in-page where possible.
let viewports={desktop:[1920,1080],ipad:[768,1024],iphone14:[390,844],iphone17:[402,874]};
await p.goto('/');check(await p.ev('!!document.querySelector("#entry-view")'),'login gate missing');check(await p.ev('!!document.querySelector("#continue-guest")'),'guest entry missing');
let href=await p.ev('document.querySelector("[data-account-link]")?.getAttribute("href")||""');check(href.includes('/account/'),'account link target invalid');
for(let [label,[w,h]] of Object.entries(viewports)){await p.cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:label!=='desktop'});await p.goto('/');await p.shot(`screenshots/${label}/root.png`);await p.goto('/?guest=1');await p.shot(`screenshots/${label}/guest-p1.png`);}
await p.cmd('Emulation.clearDeviceMetricsOverride');
// iPhone 17 grade-by-grade screenshots: each P1–P6 route is opened before capture.
await p.cmd('Emulation.setDeviceMetricsOverride',{width:402,height:874,deviceScaleFactor:1,mobile:true});
for(let g=1;g<=6;g++){await p.goto('/?guest=1');await p.click(`[data-grade="${g}"]`);await p.shot(`screenshots/iphone17/P${g}.png`)}
// Mobile account form: synthetic invalid values only; no account is created and no real password is used.
await p.goto('/account/');
for(let i=0;i<40;i++){if(await p.ev('!!document.querySelector("#auth-form")'))break;await sleep(150)}
check(await p.ev('!!document.querySelector("#auth-form")'),'account auth form did not load');
check(await p.ev('document.querySelector("input[name=password]")?.type === "password"'),'password starts masked');
check(await p.ev('!!document.querySelector("[data-toggle-password]")'),'password visibility toggle missing');
await p.shot('screenshots/iphone17/account-signin.png');
await p.click('#change-mode');check(await p.ev('!!document.querySelector("input[name=displayName]") && !!document.querySelector("input[name=consent]")'),'register form incomplete');
await p.shot('screenshots/iphone17/account-register.png');
await p.click('[data-toggle-password]');check(await p.ev('document.querySelector("input[name=password]")?.type === "text"'),'password visibility toggle did not reveal password');
await p.ev(`(()=>{let f=document.querySelector('#auth-form');f.querySelector('[name="displayName"]').value='Layout Test';f.querySelector('[name="email"]').value='layout-test-invalid@example.invalid';f.querySelector('[name="password"]').value='short';f.querySelector('[name="consent"]').checked=true;f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return true})()`);
await sleep(1200);check(await p.ev('!!document.querySelector(".notice.error")'),'account error notice did not display');await p.shot('screenshots/iphone17/account-register-error.png');
await p.cmd('Emulation.clearDeviceMetricsOverride');
// Primary representative full answer flow and resilience actions.
await p.goto('/?guest=1');for(let g=1;g<=6;g++){await p.click(`[data-grade="${g}"]`);await p.click('#skill-grid [data-route="language"]');await p.click('#module-list [data-module]');await p.click('#start-practice');let n=await p.ev('document.querySelectorAll("#question-dots [data-question-index]").length');check(n>0,`P${g} no questions`);await p.click('#question-content [data-choice]');await p.click('#check-question');check(await p.ev('!!document.querySelector("#feedback.show")'),`P${g} feedback missing`);await p.click('#next-question');await p.ev('history.go(0)');await sleep(250);check(await p.ev('document.readyState')==='complete',`P${g} refresh unstable`);await p.goto('/?guest=1');}
// Secondary and senior entry/layout checks.
for(let [label,[w,h]] of Object.entries(viewports)){
  await p.cmd('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:label!=='desktop'});
  for(let s of ['s1-extend','s2-consolidate','s3-ready']){await p.goto('/secondary/');await p.click(`[data-stage="${s}"]`);check(await p.ev('document.body.innerText.length>200'),`${s} page empty`);await p.shot(`screenshots/${label}/${s}.png`)}
  for(let s of ['s4','s5','s6']){await p.goto('/senior/');await p.click(`[data-stage="${s}"]`);check(await p.ev('document.body.innerText.length>200'),`${s} page empty`);await p.shot(`screenshots/${label}/${s}.png`)}
}
// Tampering must not manufacture an admin route or bypass static guest boundary.
await p.goto('/?guest=1');await p.ev('localStorage.setItem("role","admin");document.cookie="role=admin"');await p.goto('/?guest=1');let body=await p.ev('document.body.innerText');check(!/teacher dashboard|老師後台|admin dashboard/i.test(body),'role tampering exposed admin UI');
// Capture DOM/source-visible answer disclosure accurately for report.
let disclosure=await p.ev(`(()=>({scripts:[...document.scripts].map(s=>s.src||'inline'),body:document.body.innerText.length,html:document.documentElement.outerHTML.includes('explanation')}))()`);await writeFile(join(OUT,'network','browser-observations.json'),JSON.stringify({base:BASE,disclosure},null,2));
console.log(JSON.stringify({base:BASE,viewports:Object.keys(viewports),primary:'P1-P6 flow passed',secondary:'S1-S3 entry passed',senior:'S4-S6 entry passed',tamper:'no admin UI exposed'},null,2));
await p.cmd('Page.close').catch(()=>{});rt.b.kill('SIGTERM');await sleep(150);await rm(rt.profile,{recursive:true,force:true}).catch(()=>{});}
main().catch(e=>{console.error(e.stack||e);process.exitCode=1})
