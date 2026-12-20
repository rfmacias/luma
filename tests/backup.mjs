import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const browser = await chromium.launch({executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',args:['--no-sandbox']});
try {
  const page = await browser.newPage({viewport:{width:320,height:720}});
  page.setDefaultTimeout(5000);
  const click = name => page.getByRole('button',{name,exact:true}).first().click();
  const snapshot = () => page.evaluate(()=>localStorage.getItem('lumo.profile.v1'));
  await page.goto(process.env.BASE_URL || 'http://localhost:3100',{timeout:60000});
  await page.waitForSelector('.week .today');
  await click('Start lesson'); await click('How do I get to the ferry terminal?');
  await click('Check answer'); await click('Save expression'); await click('Close');
  const before = await snapshot();
  await click('Me');
  const download = page.waitForEvent('download'); await click('Export backup');
  const file = JSON.parse(await readFile(await (await download).path(),'utf8'));
  assert.deepEqual(file.profile,JSON.parse(before));
  await click('Edit profile'); await page.getByLabel('First name (optional)').fill('Eve'); await click('Save profile');
  const changed = await snapshot(); assert.notEqual(changed,before);
  const upload = data => page.locator('input[type=file]').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  for(const data of [{...file, format:'lumo.android.v1'}, { ...file,profile:{...file.profile,current:99}}, {...file,profile:{...file.profile,saved:{fake:1}}},'x'.repeat(600000)]) {
    await upload(data); await page.getByText(/Not a valid/).waitFor();
    assert.equal(await snapshot(),changed);
  }
  await upload(file); await click('Cancel'); assert.equal(await snapshot(),changed);
  await upload(file);
  await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('full')};});
  await click('Replace profile'); await page.getByText(/Restore failed/).waitFor();
  assert.equal(await snapshot(),changed);
  await page.reload(); await page.waitForSelector('.week .today'); await click('Me');
  await upload(file); await click('Replace profile'); await page.getByText('Profile restored.').waitFor();
  assert.equal(await snapshot(),before);
  await page.reload(); await page.waitForSelector('.week .today'); await click('Resume lesson');
  await page.getByText('That’s right!').waitFor();
  console.log('PASS: export, invalid and oversized input, cancel, failed write, restore, reload');
} finally { await browser.close(); }
