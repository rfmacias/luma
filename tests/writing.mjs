import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";
const load = (name) =>
  JSON.parse(readFileSync(`luma/app/src/main/assets/${name}.json`, "utf8"));
const writing = load("writing");
const { lessons } = load("course");
assert.deepEqual(Object.keys(writing).sort(), lessons.map((l) => l.id).sort());
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({ viewport: { width: 320, height: 720 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(6000);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const snapshot = () =>
    page.evaluate(() => localStorage.getItem("lumo.profile.v1"));
  await page.goto(process.env.BASE_URL || "http://localhost:3100", {
    timeout: 60000,
  });
  await page.waitForSelector(".week .today");
  await click("Start lesson");
  await click("How do I get to the ferry terminal?");
  await click("Close");
  const before = await snapshot();
  assert.ok(before);
  for (const { id, title } of lessons) {
    await click("Writing");
    await click(title);
    const tasks = writing[id];
    assert.equal(tasks.length, 2);
    for (const [i, t] of tasks.entries()) {
      assert.ok(
        t.hint &&
          t.why &&
          t.answers.length > 1 &&
          t.answers.every((a) => a.trim()),
      );
      await page.getByText(t.scene, { exact: true }).waitFor();
      const input = page.getByLabel("Your reply");
      await input.fill("   ");
      assert.ok(await page.getByText("Check reply").isDisabled());
      if (!i) {
        await click("Show a hint");
        await page.getByText(t.hint).waitFor();
        if (id === "town") {
          await input.fill("How much?");
          await click("Check reply");
          await click("Try again");
        }
      }
      await input.fill(
        "  " +
          t.answers[1].toUpperCase().replaceAll(" ", "  ").replace("’", "'") +
          "  ",
      );
      await click("Check reply");
      await page
        .getByText(i ? "Matched without help!" : "Matched with practice")
        .waitFor();
      assert.ok(
        await page
          .locator("dialog")
          .evaluate((d) => d.scrollWidth <= d.clientWidth),
      );
      await click(i ? "See results" : "Next situation");
    }
    await page
      .getByText("1 of 2 matched on your first try without a hint.")
      .waitFor();
    await click("Done");
    assert.equal(await snapshot(), before);
  }
  await page.reload();
  await click("Resume lesson");
  assert.equal(
    await page.locator(".chosen").innerText(),
    "How do I get to the ferry terminal?",
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS: six prompts, variants, hints, retry, per-round summary and unchanged lesson draft",
  );
} finally {
  await browser.close();
}
