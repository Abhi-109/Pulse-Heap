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
    const { demoPatients, rushPatients } = require("../demo-patients.js");
    assert.deepEqual(await inspect(() => room.state.fifo.map(p => [p.name,p.condition,p.level,p.age])),demoPatients);
    assert.equal(await inspect(() => new Set(room.state.fifo.map(p=>p.id)).size),8);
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
      const labels = await page.locator("#nodeLayer .name").evaluateAll(nodes =>
        nodes.map(node => {const r=node.getBoundingClientRect();return {name:node.textContent,x:r.x,y:r.y,right:r.right};}));
      assert.ok(labels.some(label => label.name === "Abhishek Kumar"));
      assert.ok(labels.some(label => label.name === "Ananya Singh"));
      for(const [i,left] of labels.entries())for(const right of labels.slice(i+1)){
        if(Math.abs(left.y-right.y)<1)assert.ok(left.right<=right.x || right.right<=left.x);
      }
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
      [1, "Abhishek Kumar", "Ananya Singh"],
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
    assert.equal(await inspect(() => room.state.heap[0].name), "Abhishek S");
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
    const personalRoom = await inspect(() => JSON.stringify(room.state));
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
    await action("scenarios");
    await page.locator('[data-scenario="3"]').click();
    for (let n=0;n<10;n++) await action("autoSkip");
    await action("autoStop");
    assert.deepEqual(await inspect(()=>room.state.fifo.map(p=>p.name)),rushPatients.map(p=>p[0]));
    await page.reload();
    await action("scenarios");await action("restoreRoom");
    assert.equal(await inspect(()=>JSON.stringify(room.state)),personalRoom);
    for (let i=0;i<8;i++) { await action("admit");await action("sample"); }
    assert.deepEqual(await inspect(()=>room.state.fifo.slice(1).map(p=>p.name).sort()),demoPatients.map(p=>p[0]).sort());
    await page.goto(pathToFileURL(path.resolve("classic.html")).href);
    await page.locator("#demoBtn").click();
    await page.locator("#demoBtn").click();
    const classic=await inspect(()=>JSON.parse(localStorage.getItem("pulseheap.v1")));
    assert.deepEqual(classic.patients.sort((a,b)=>a.seq-b.seq).map(p=>p.name),rushPatients.map(p=>p[0]));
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
