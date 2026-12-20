import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = name => JSON.parse(readFileSync(`luma/app/src/main/assets/${name}.json`, "utf8"));
const tasks = read("recall");
const ids = read("course").lessons.flatMap(l => l.steps.map(s => s.id));
assert.deepEqual(Object.keys(tasks).sort(), ids.sort());
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/chromium", args: ["--no-sandbox"] });
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 720 } });
  page.setDefaultTimeout(5000);
  const click = name => page.getByRole("button", {name, exact: true}).click();
  const snapshot = () => page.evaluate(() => localStorage.getItem("lumo.profile.v1"));
  await page.goto(process.env.BASE_URL || "http://localhost:3100");
  await page.waitForSelector(".week .today");
  await click("Start lesson");
  await click("How do I get to the ferry terminal?");
  await click("Close");
  for (const id of ids) {
    await page.evaluate(id => {
      const key = "lumo.profile.v1";
      const profile = JSON.parse(localStorage.getItem(key));
      profile.saved = {[id]: 0};
      localStorage.setItem(key, JSON.stringify(profile));
    }, id);
    await page.reload();
    await page.waitForSelector(".week .today");
    const before = await snapshot();
    await page.getByRole("button", {name: /Flashcards/}).click();
    await click("Try a new situation");
    await page.getByText(tasks[id].scene, {exact:true}).waitFor();
    const input = page.getByLabel("Your reply");
    const assisted = id === "directions";
    if (assisted) {
      await click("Show a hint");
      await input.fill("Maybe");
      await click("Check reply");
      await page.getByText("Compare your reply").waitFor();
      await click("Try again");
    }
    await input.fill(tasks[id].answers[1].toUpperCase());
    await click("Check reply");
    await page.getByText(assisted ? "Matched with practice" : "Matched without help!").waitFor();
    assert(await page.locator("dialog").evaluate(d => d.scrollWidth <= d.clientWidth));
    await click("Rate my recall");
    assert.equal(await snapshot(), before);
    await page.getByRole("button", {name: /Good/}).click();
    await click("End review");
    const after = JSON.parse(await snapshot());
    assert.equal(after.reviews, JSON.parse(before).reviews + 1);
    assert.deepEqual(after.sessions, JSON.parse(before).sessions);
    assert(after.saved[id] > Date.now() + 86000000);
  }
  const scheduled = await snapshot();
  const cards = page.getByRole("button", {name: /Flashcards/});
  await cards.click();
  await page.getByText("Practicing early").waitFor();
  await click("End review");
  // Simulate a later visit, not a real retention measurement.
  await page.clock.setFixedTime(new Date(Date.now() + 25 * 3600000));
  await page.reload();
  await page.locator(".due-count").waitFor();
  assert.equal(await page.locator(".due-count").textContent(), "1 due for review");
  await cards.click();
  assert.equal(await page.getByText("Practicing early").count(), 0);
  await click("Try a new situation");
  await page.getByLabel("Your reply").fill("A different reply");
  await click("Check reply");
  await click("Rate my recall");
  await click("End review");
  assert.equal(await snapshot(), scheduled);
  console.log("PASS: 9 contexts, alternatives, hint, retry, draft and manual scheduling");
} finally { await browser.close(); }
