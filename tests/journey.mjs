import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1040 },
  });
  page.setDefaultTimeout(5000);
  page.on("pageerror", (e) => console.error("PAGE ERROR:", e.message));
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  await page.goto(process.env.BASE_URL || "http://localhost:3100", {
    timeout: 60000,
  });
  await page.waitForSelector(".week .today");
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1040 });
    await page.screenshot({ path: `/tmp/home${width}.png` });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await button("Settings");
  await page.getByLabel("First name (optional)").fill("Ana");
  await button("Save profile");
  await button("Start lesson");
  await button("How do I get to the ferry terminal?");
  await button("Check answer");
  await button("Save expression");
  await button("Continue");
  await page.reload();
  await page.waitForSelector(".week .today");
  await button("Resume lesson");
  await button("Walk straight for two blocks.");
  await button("Check answer");
  await button("Continue");
  await page.getByLabel("Missing word").fill("LEFT.");
  await button("Check answer");
  await button("Finish lesson");
  await page.getByText("3 of 3 correct on this round").waitFor();
  await button("Practice writing");
  await page.getByText(/outside a bookstore/).waitFor();
  await button("Close");
  await button("Saved expressions");
  await button("Review saved");
  await button("Reveal expression");
  await page.getByRole("button", { name: /Good/ }).click();
  await button("End review");
  await page.reload();
  await page.waitForSelector(".week .today");
  await button("Me");
  assert.match(
    await page.locator("main").innerText(),
    /Ana[\s\S]*1 lesson completed[\s\S]*1 flashcard review[\s\S]*How do I get to/,
  );
  console.log(
    "PASS: mobile widths, profile, lesson, resume, flashcard, persisted review",
  );
} finally {
  await browser.close();
}
