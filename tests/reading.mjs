import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const browser = await chromium.launch({executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',args:['--no-sandbox']});
try {
  const page = await browser.newPage({viewport:{width:320,height:690}});
  page.setDefaultTimeout(5000);
  const button = name => page.getByRole('button',{name,exact:true});
  const click = name => button(name).click();
  const snapshot = () => page.evaluate(()=>localStorage.getItem('lumo.profile.v1'));
  await page.goto(process.env.BASE_URL || 'http://localhost:3100',{timeout:60000});
  await page.waitForSelector('.week .today');
  await click('Start lesson');
  await click('How do I get to the ferry terminal?');
  await click('Close');
  const before = await snapshot();
  await click('Reading');
  await click('Visitor center: Turn right at the clock.');
  assert(await button('Check both').isDisabled());
  await click('Left');
  await click('Check both');
  await page.getByText('Right answer. Check the line again.').waitFor();
  await click('Try again');
  const answers = [
    ['Ferry tickets: Turn left at the clock.', 'Left'],
    ['Ferry entrance: Go straight for one block.', 'One block'],
    ['Small coffee: $3','A small coffee'],
    ['To-go orders: Pick up at the window.','At the window'],
    ['Bus 3 to downtown: 9:20 AM','Bus 3'],
    ['Bus 8 to the park: 9:40 AM','9:40 AM']
  ];
  for(const [i,[line,answer]] of answers.entries()) {
    if(i===1) await click('Show a hint');
    await click(line); await click(answer); await click('Check both');
    await page.getByText('Both match!').waitFor();
    assert(await page.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth));
    await click(i===5?'See results':'Next question');
  }
  await page.getByText(/4 of 6 tasks/).waitFor();
  await click('Done');
  assert.equal(await snapshot(),before);
  console.log('PASS: reading, evidence, hints, retry, independent results and untouched profile');
} finally { await browser.close(); }
