// Run from the project with its existing @playwright/test dependency installed.
import { chromium, firefox } from '@playwright/test';
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:4185/';
const projects=process.argv.slice(2);const names=projects.length?projects:['chromium','firefox'];
for(const name of names){if(!['chromium','firefox'].includes(name))throw Error('Use chromium or firefox');const browser=await ({chromium,firefox}[name]).launch();const context=await browser.newContext();const page=await context.newPage();try{
  await page.goto(origin);await page.locator('#download').waitFor();await page.waitForFunction(()=>!document.querySelector('#download').disabled);
  await page.locator('#download').click();await page.waitForFunction(()=>window.ocaLabDiagnostics().ready,{},{timeout:240000});
  await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!document.querySelector('#boot').disabled,undefined,{polling:100});assert.equal(await page.evaluate(()=>window.ocaLabDiagnostics().version),'0.5.5.3');
  assert.deepEqual(await page.locator('#ram option').evaluateAll(opts=>opts.map(o=>o.value)),['256','512']);await page.locator('#boot').click();await page.waitForFunction(()=>{const d=window.ocaLabDiagnostics();return d.guestReady||d.phase==='failed';},undefined,{timeout:125000,polling:100});assert.equal(await page.evaluate(()=>window.ocaLabDiagnostics().guestReady),true);
  const command=async(s,expected)=>{await page.locator('#command').fill(s);await page.locator('#send').click();await page.waitForFunction(t=>window.ocaLabDiagnostics().serial.includes(t),expected,{timeout:30000});};
  // Output tokens are split in the input, so command echo cannot satisfy these assertions.
  await command("printf 'KERNEL_%s\\n' \"$(uname -s)\"",'KERNEL_Linux');
  await command("printf 'UID_%s\\n' \"$(id -u)\"",'UID_1000');
  await command("printf 'ALPINE_%s\\n' \"$(cat /etc/alpine-release)\"",'ALPINE_3.24');
  await command("printf 'BASH_%s\\n' \"${BASH_VERSION:+YES}\"",'BASH_YES');
  await command("touch ~/oca-reset-test && printf 'WRITE_%s\\n' OK",'WRITE_OK');
  await command("if touch /etc/oca-denied 2>/dev/null; then echo BAD; else printf 'PERM_%s\\n' OK; fi",'PERM_OK');
  await command("git --version && printf 'GIT_%s\\n' OK",'GIT_OK');
  await command("if [ -z \"$(ip route show default)\" ]; then printf 'ROUTE_%s\\n' NONE; fi",'ROUTE_NONE');
  const before=await page.evaluate(()=>window.ocaLabDiagnostics().session);await page.locator('#boot').click();await page.waitForFunction(n=>window.ocaLabDiagnostics().session>n&&(window.ocaLabDiagnostics().guestReady||window.ocaLabDiagnostics().phase==='failed'),before,{timeout:125000,polling:100});
  assert.equal(await page.evaluate(()=>window.ocaLabDiagnostics().guestReady),true);await command("if [ ! -e ~/oca-reset-test ]; then printf 'RESET_%s\\n' OK; fi",'RESET_OK');
  await page.locator('#root').check();await page.locator('#boot').click();await page.waitForFunction(()=>window.ocaLabDiagnostics().serial.includes('OCA_GUEST_READY user=root'),{},{timeout:240000});
  await command("printf 'ROOT_UID_%s\\n' \"$(id -u)\"",'ROOT_UID_0');
  await page.locator('#stop').click();await page.waitForFunction(()=>!document.querySelector('#clear').disabled);assert.equal(await page.evaluate(()=>window.ocaLabDiagnostics().workerActive),false);assert.equal(await page.evaluate(()=>window.ocaLabDiagnostics().phase),'idle');await page.locator('#clear').click();await page.waitForFunction(()=>!window.ocaLabDiagnostics().ready);assert.equal(await page.locator('#boot').isDisabled(),true);
  console.log(`${name}: PASS actual kernel, Bash, student/root, file permissions, Git, no default route, offline reload, reset, scoped cache clear`);
}catch(e){console.error(name,await page.evaluate(()=>window.ocaLabDiagnostics?.()).catch(()=>null));throw e;}finally{await browser.close();}}
