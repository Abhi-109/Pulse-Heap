// Set PLAYWRIGHT_MODULE and CHROME_PATH to use an existing local installation.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");
const { pathToFileURL } = require("node:url");
(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH,
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 990 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto(pathToFileURL(path.resolve("index.html")).href);
    const action = (a) =>
      page
        .locator('[data-action="' + a + '"]')
        .first()
        .click();
    const inspect = (fn) => page.evaluate(fn);
    const verifyTree = async () =>
      assert.equal(
        await inspect(
          () =>
            JSON.stringify(
              [...document.querySelectorAll(".node")]
                .sort(
                  (a, b) =>
                    +a.querySelector(".idx").textContent.slice(1) -
                    +b.querySelector(".idx").textContent.slice(1),
                )
                .map((g) => g.dataset.patient),
            ) ===
            JSON.stringify(
              (record?.frames[index].array || room.state.heap).map((p) => p.id),
            ),
        ),
        true,
      );
    await verifyTree();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    fs.mkdirSync("docs", { recursive: true });
    await page.screenshot({ path: "docs/lab-desktop.png", fullPage: true });
    for (const width of [900, 390]) {
      await page.setViewportSize({ width, height: 844 });
      assert.equal(
        await inspect(() => document.documentElement.scrollWidth <= innerWidth),
        true,
      );
      if (width === 390)
        await page.screenshot({ path: "docs/lab-mobile.png", fullPage: true });
    }
    await page.setViewportSize({ width: 1440, height: 990 });
    await action("scenarios");
    await page.locator('[data-scenario="1"]').click();
    await page.locator("#manual").check();
    await action("both");
    await inspect(() => {
      for (let n = 0; n < 8; n++) act("both");
    });
    assert.deepEqual(
      await inspect(() => [
        room.state.rounds,
        room.state.history.fifo[0].name,
        room.state.history.heap[0].name,
      ]),
      [1, "Maya Rao", "Ananya Das"],
    );
    assert.deepEqual(
      await inspect(() => [
        room.state.history.fifo[0].wait,
        room.state.history.heap[0].wait,
      ]),
      [4, 1],
    );
    while (await inspect(() => inspection())) {
      await action("next");
      await verifyTree();
    }
    await action("prev");
    await verifyTree();
    await action("live");
    await action("replay");
    await action("reset");
    await page.waitForTimeout(550);
    assert.equal(await inspect(() => room.state.heap.length), 0);
    await action("undo");
    await verifyTree();
    await page.reload();
    assert.equal(await inspect(() => room.state.rounds), 1);
    await verifyTree();
    await action("scenarios");
    await page.locator('[data-scenario="4"]').click();
    assert.equal(await inspect(() => room.state.heap[0].name), "Maya Rao");
    await action("scenarios");
    await page.locator('[data-scenario="2"]').click();
    assert.deepEqual(
      await inspect(() => sortPatients(room.state.heap).map((p) => p.seq)),
      [1, 2, 3],
    );
    await action("reset");
    await action("admit");
    await page.locator("[name=name]").fill("Test Patient");
    await page.locator("[name=condition]").fill("Assigned sample");
    await page.locator("#intake button").click();
    await action("skip");
    await verifyTree();
    await page.locator(".node").first().click();
    await page.locator("#newLevel").selectOption("1");
    await action("change");
    await action("skip");
    assert.equal(await inspect(() => room.state.heap[0].level), 1);
    await page.locator("#motion").uncheck();
    await page.locator("#manual").uncheck();
    await action("demo");
    await action("autoPause");
    assert.equal(await inspect(() => auto.paused), true);
    await action("autoPause");
    await page
      .locator("#insights")
      .waitFor({ state: "visible", timeout: 20000 });
    assert.equal(await inspect(() => room.state.rounds), 1);
    const download = page.waitForEvent("download");
    await action("csv");
    assert.equal((await download).suggestedFilename(), "pulseheap.csv");
    await page.locator('[data-tab="Live Simulation"]').click();
    await action("scenarios");
    await page.locator('[data-scenario="3"]').click();
    await action("autoSkip");
    await action("autoStop");
    assert.equal(await inspect(() => room.state.counter), 1);
    assert.deepEqual(errors, []);
    console.log(
      "Browser checks passed. Desktop/tablet/mobile layout, scenarios, treatment order and waits, replay, reset, undo, persistence and heap SVG verified.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
