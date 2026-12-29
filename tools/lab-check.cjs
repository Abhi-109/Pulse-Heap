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
        .locator('[data-action="' + a + '"]:visible')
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
    const { demoPatients, classicDemoPatients, rushPatients } =
      require("../demo-patients.js");
    assert.deepEqual(await inspect(() => room.state.fifo.map(p => [p.name,p.condition,p.level,p.age])),demoPatients);
    assert.equal(await inspect(() => new Set(room.state.fifo.map(p=>p.id)).size),8);
    await verifyTree();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    // Light mode keeps its original forest-green identity.
    const light = await inspect(() => {
      const cs = (sel, prop) => getComputedStyle(document.querySelector(sel))[prop];
      return {
        bg: getComputedStyle(document.body).backgroundColor,
        hero: cs("#hero", "backgroundColor"),
        panel: cs(".panel", "backgroundColor"),
        canvas: cs(".canvas", "backgroundColor"),
        primary: cs("#lab .primary", "backgroundColor"),
        edge: cs(".edge", "stroke"),
        lv1: getComputedStyle(document.querySelector(".lv1")).getPropertyValue("--c").trim(),
        dark: document.documentElement.classList.contains("dark"),
      };
    });
    console.log("light " + JSON.stringify(light));
    assert.equal(light.dark, false);
    assert.equal(light.bg, "rgb(245, 247, 245)");
    assert.equal(light.hero, "rgb(24, 62, 53)");
    assert.equal(light.panel, "rgb(255, 255, 255)");
    assert.equal(light.canvas, "rgb(237, 243, 239)");
    assert.equal(light.primary, "rgb(24, 62, 53)");
    assert.equal(light.edge, "rgb(139, 165, 152)");
    assert.equal(light.lv1, "#dc5260");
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
    // Previous/Next replay frozen snapshots and never touch the committed room.
    const committed = await inspect(() => JSON.stringify(room.state));
    const frameCount = await inspect(() => record.frames.length);
    for (let n = 0; n < frameCount; n++) {
      if (
        await inspect(
          () =>
            document.querySelector('#transport [data-action="prev"]').disabled,
        )
      )
        break;
      await action("prev");
      await verifyTree();
      assert.equal(
        await inspect(
          () =>
            [...document.querySelectorAll("#fifo .patient")].length ===
            record.frames[index].fifo.length,
        ),
        true,
      );
      assert.equal(
        await inspect(
          () =>
            document.getElementById("step").textContent ===
            index + 1 + " / " + record.frames.length,
        ),
        true,
      );
    }
    assert.equal(
      await inspect(
        () =>
          document.querySelector('#transport [data-action="prev"]').disabled,
      ),
      true,
    );
    for (let n = 0; n < frameCount; n++) {
      if (
        await inspect(
          () =>
            document.querySelector('#transport [data-action="next"]').disabled,
        )
      )
        break;
      await action("next");
      await verifyTree();
    }
    assert.equal(
      await inspect(
        () =>
          document.querySelector('#transport [data-action="next"]').disabled,
      ),
      true,
    );
    assert.equal(await inspect(() => JSON.stringify(room.state)), committed);
    if (await inspect(() => inspection())) await action("live");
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
    for (let n = 0; n < rushPatients.length; n++) await action("autoSkip");
    await action("autoStop");
    assert.equal(rushPatients.length, 7);
    assert.deepEqual(await inspect(()=>room.state.fifo.map(p=>p.name)),rushPatients.map(p=>p[0]));
    assert.equal(await inspect(() => room.state.heap.length), 7);
    assert.equal(
      await inspect(() => document.querySelectorAll("#nodeLayer .node").length),
      7,
    );
    assert.equal(
      await inspect(() => room.state.fifo.filter(p => p.name === "Pratham").length),
      1,
    );
    assert.equal(
      await inspect(() => room.state.fifo.some(p => p.name === "Ananya Singh")),
      false,
    );
    await page.reload();
    await action("scenarios");await action("restoreRoom");
    assert.equal(await inspect(()=>JSON.stringify(room.state)),personalRoom);
    for (let i=0;i<8;i++) { await action("admit");await action("sample"); }
    assert.deepEqual(await inspect(()=>room.state.fifo.slice(1).map(p=>p.name).sort()),demoPatients.map(p=>p[0]).sort());
    // Spacebar playback: uses the shared transport, never restarts a run.
    await page.locator("#manual").check();
    await action("both");
    await page.evaluate(() => document.activeElement.blur());
    assert.equal(await inspect(() => playing), false);
    const speedBefore = await inspect(() => prefs.speed);
    await page.keyboard.press("Space");
    await page.waitForTimeout(120);
    assert.equal(await inspect(() => playing), true);
    assert.equal(
      await inspect(
        () => document.querySelector('#transport [data-action="pause"]').disabled,
      ),
      false,
    );
    await page.keyboard.press("Space");
    assert.equal(await inspect(() => playing), false);
    const pausedAt = await inspect(() => index);
    await page.waitForTimeout(400);
    assert.equal(await inspect(() => index), pausedAt);
    // Theme switching must not reset the simulation or the current step.
    await page.locator('[data-action="theme"]').click();
    assert.equal(await inspect(() => index), pausedAt);
    assert.equal(await inspect(() => prefs.speed), speedBefore);
    await page.locator('[data-action="theme"]').click();
    // A finished run stays finished when Space is pressed.
    await action("skip");
    await page.evaluate(() => document.activeElement.blur());
    const lastFrame = await inspect(() => index);
    await page.keyboard.press("Space");
    await page.waitForTimeout(150);
    assert.equal(await inspect(() => playing), false);
    assert.equal(await inspect(() => index), lastFrame);
    // Typing space in an input field must not touch playback.
    await page.locator("#search").focus();
    await page.keyboard.press("Space");
    assert.equal(await inspect(() => playing), false);
    assert.equal(await page.locator("#search").inputValue(), " ");
    await page.locator("#search").fill("");
    await page.evaluate(() => document.activeElement.blur());
    await page.locator("#manual").uncheck();
    // Full-screen playground: shared state, ordered toolbar, visible legend.
    await action("full");
    await page.waitForTimeout(400);
    const fullscreen = await inspect(() => ({
      active: !!document.querySelector(".canvas:fullscreen"),
      toolbar:
        getComputedStyle(document.getElementById("fsToolbar")).display !==
        "none",
      legend:
        getComputedStyle(document.getElementById("fsLegend")).display !== "none",
      controls: [...document.querySelectorAll("#fsToolbar [data-action]")].map(
        (b) => b.dataset.action,
      ),
    }));
    console.log("full-screen " + JSON.stringify(fullscreen));
    assert.equal(
      fullscreen.controls.join(","),
      "restart,prev,play,pause,undo,next,both",
    );
    assert.equal(
      await inspect(
        () => [...document.querySelectorAll("#fsLegend .lv1")].length === 1,
      ),
      true,
    );
    if (fullscreen.active) {
      assert.equal(fullscreen.toolbar, true);
      assert.equal(fullscreen.legend, true);
      const roundsBefore = await inspect(() => room.state.rounds);
      await page.locator('#fsToolbar [data-action="both"]').click();
      await page.waitForTimeout(250);
      while (await inspect(() => playing)) await page.waitForTimeout(250);
      assert.equal(await inspect(() => room.state.rounds), roundsBefore + 1);
      await verifyTree();
      await page.locator('#fsToolbar [data-action="prev"]').click();
      await verifyTree();
      assert.equal(await page.locator("#fsLive button").isVisible(), true);
      // Spacebar drives the same transport in full screen.
      await page.evaluate(() => document.activeElement.blur());
      await page.keyboard.press("Space");
      await page.waitForTimeout(120);
      assert.equal(await inspect(() => playing), true);
      await page.keyboard.press("Space");
      assert.equal(await inspect(() => playing), false);
      await page.locator('#fsToolbar [data-action="next"]').click();
      await verifyTree();
      await page.locator('#fsToolbar [data-action="prev"]').click();
      await verifyTree();
      await page.locator("#fsLive button").click();
      await page.waitForTimeout(100);
      assert.equal(await inspect(() => inspection()), false);
      assert.equal(
        await inspect(
          () => document.querySelector('#fsToolbar [data-action="both"]').disabled,
        ),
        false,
      );
      await page.locator('#fsSpeed').selectOption("4");
      assert.equal(await inspect(() => prefs.speed), 4);
      assert.equal(await inspect(() => document.getElementById("speed").value), "4");
      await page.screenshot({ path: "docs/lab-fullscreen.png" });
      // Treat in full screen until the heap is empty, then undo the last one.
      for (let n = 0; n < 12; n++) {
        if (await inspect(() => !room.state.heap.length)) break;
        await page.locator('#fsToolbar [data-action="both"]').click();
        await page.waitForTimeout(120);
      }
      assert.equal(await inspect(() => room.state.heap.length), 0);
      assert.equal(
        await inspect(() => document.getElementById("empty").textContent),
        "All patients have been treated.",
      );
      assert.equal(
        await inspect(
          () => document.querySelector('#fsToolbar [data-action="both"]').disabled,
        ),
        true,
      );
      assert.equal(await page.locator(".canvas:fullscreen").isVisible(), true);
      const roundsEmpty = await inspect(() => room.state.rounds);
      await page.locator('#fsToolbar [data-action="undo"]').click();
      await page.waitForTimeout(150);
      assert.equal(await inspect(() => room.state.rounds), roundsEmpty - 1);
      assert.equal(await inspect(() => room.state.heap.length), 1);
      await verifyTree();
      await page.keyboard.press("Escape");
      await page.waitForTimeout(400);
      assert.equal(await inspect(() => !!document.fullscreenElement), false);
    }
    // Dark theme: neutral black tokens, priority accents, persistence.
    await action("scenarios");
    await page.locator('[data-scenario="2"]').click();
    await page.locator('[data-action="theme"]').click();
    await page.waitForTimeout(250);
    const dark = await inspect(() => ({
      dark: document.documentElement.classList.contains("dark"),
      bg: getComputedStyle(document.body).backgroundColor,
      card: getComputedStyle(document.querySelector(".panel")).backgroundColor,
      canvas: getComputedStyle(document.querySelector(".canvas"))
        .backgroundColor,
      ink: getComputedStyle(document.body).color,
      edge: document.querySelector(".edge")
        ? getComputedStyle(document.querySelector(".edge")).stroke
        : null,
      key: !!document.querySelector("kbd.key"),
      playTitle: document.querySelector('#transport [data-action="play"]')
        .title,
      pauseTitle: document.querySelector('#transport [data-action="pause"]')
        .title,
    }));
    console.log("dark " + JSON.stringify(dark));
    assert.equal(dark.dark, true);
    assert.equal(dark.bg, "rgb(9, 9, 11)");
    assert.equal(dark.card, "rgb(20, 20, 22)");
    assert.equal(dark.canvas, "rgb(5, 5, 6)");
    assert.equal(dark.ink, "rgb(250, 250, 250)");
    assert.equal(dark.edge, "rgb(63, 63, 70)");
    assert.equal(dark.key, true);
    assert.equal(dark.playTitle, "Play — Space");
    assert.equal(dark.pauseTitle, "Pause — Space");
    await page.reload();
    assert.equal(
      await inspect(() => document.documentElement.classList.contains("dark")),
      true,
    );
    await page.locator('[data-action="theme"]').click();
    await page.waitForTimeout(250);
    assert.equal(
      await inspect(() => getComputedStyle(document.body).backgroundColor),
      "rgb(245, 247, 245)",
    );
    await page.goto(pathToFileURL(path.resolve("classic.html")).href);
    await page.locator("#demoBtn").click();
    await page.locator("#demoBtn").click();
    const classic=await inspect(()=>JSON.parse(localStorage.getItem("pulseheap.v1")));
    assert.deepEqual(classic.patients.sort((a,b)=>a.seq-b.seq).map(p=>p.name),classicDemoPatients.map(p=>p[0]));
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
