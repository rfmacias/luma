import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const catalog = JSON.parse(readFileSync('luma/app/src/main/assets/listening.json', 'utf8'));
for (const {id} of catalog) {
  assert.deepEqual(readFileSync(`public/audio/${id}.mp3`), readFileSync(`luma/app/src/main/assets/audio/${id}.mp3`));
}
const browser = await chromium.launch({executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',args:['--no-sandbox']});
try {
  const page = await browser.newPage({viewport:{width:320,height:690}});
  page.setDefaultTimeout(12500);
  const button = name => page.getByRole('button',{name,exact:true});
  const click = name => button(name).click();
  const start = () => page.getByRole('button',{name:/^Listening/}).click();
  const snapshot = () => page.evaluate(()=>localStorage.getItem('lumo.profile.v1'));
  await page.goto(process.env.BASE_URL || 'http://localhost:3100',{timeout:60000});
  await page.waitForSelector('.week .today');
  await click('Start lesson');
  await click('How do I get to the ferry terminal?');
  await click('Close');
  const before = await snapshot();
  await start();
  await click('Listen to lesson dialogues');
  await click('Show transcript');
  await page.getByText(/Excuse me, how do I get to the ferry terminal/).waitFor();
  await click('Close');
  await start();
  const answers = ['Right','Two blocks','Small','By the window','Two stops from now','8:50'];
  for (const [i, answer] of answers.entries()) {
    await click(i === 0 ? 'Left' : answer);
    assert(await button('Check answer').isDisabled());
    await click(i === 1 ? 'Slow audio · 0.8×' : 'Play clip');
    await button('Stop audio').waitFor();
    assert.equal(await page.locator('audio').evaluate(a=>a.playbackRate), i===1 ? 0.8 : 1);
    await page.waitForFunction(()=>document.querySelector('audio').ended);
    if (i===2) { await click('Show transcript'); await click('Hide transcript'); }
    await click('Check answer');
    if (i===0) {
      await page.getByText('Listen again.',{exact:true}).waitFor();
      await click('Try again'); await click(answer); await click('Check answer');
    }
    await page.getByText('That’s right!',{exact:true}).waitFor();
    assert(await page.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth));
    await click(i===5?'See results':'Next clip');
  }
  await page.getByText(/3 of 6 correct/).waitFor();
  await click('Done');
  await page.route('**/audio/corner.mp3', route => route.abort());
  await start();
  await click('Play clip');
  await page.getByText(/Audio unavailable/).waitFor();
  await click('Show transcript'); await click('Right'); await click('Check answer');
  await click('Next clip'); await click('Play clip'); await button('Stop audio').waitFor();
  const audio = await page.locator('audio').elementHandle();
  await click('Close');
  await page.waitForFunction(a=>a.paused, audio);
  assert.equal(await snapshot(),before);
  console.log('PASS: six audio files, slow speed, retry, transcript, summary, missing audio, cleanup and draft');
} finally { await browser.close(); }
