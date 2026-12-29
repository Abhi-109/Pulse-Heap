"use strict";
const $ = (id) => document.getElementById(id);
const esc = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const glyphs = {
  activity:
    '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" />',
  sun: '<circle cx="12" cy="12" r="4" />\n  <path d="M12 2v2" />\n  <path d="M12 20v2" />\n  <path d="m4.93 4.93 1.41 1.41" />\n  <path d="m17.66 17.66 1.41 1.41" />\n  <path d="M2 12h2" />\n  <path d="M20 12h2" />\n  <path d="m6.34 17.66-1.41 1.41" />\n  <path d="m19.07 4.93-1.41 1.41" />',
  monitor:
    '<rect width="20" height="14" x="2" y="3" rx="2" />\n  <line x1="8" x2="16" y1="21" y2="21" />\n  <line x1="12" x2="12" y1="17" y2="21" />',
  "rotate-ccw":
    '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />\n  <path d="M3 3v5h5" />',
  layers:
    '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" />\n  <path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" />\n  <path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />',
  plus: '<path d="M5 12h14" />\n  <path d="M12 5v14" />',
  play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" />',
  maximize:
    '<path d="M8 3H5a2 2 0 0 0-2 2v3" />\n  <path d="M21 8V5a2 2 0 0 0-2-2h-3" />\n  <path d="M3 16v3a2 2 0 0 0 2 2h3" />\n  <path d="M16 21h3a2 2 0 0 0 2-2v-3" />',
  undo: '<path d="M3 7v6h6" />\n  <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />',
  users:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />\n  <path d="M16 3.128a4 4 0 0 1 0 7.744" />\n  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />\n  <circle cx="9" cy="7" r="4" />',
  clock: '<circle cx="12" cy="12" r="10" />\n  <path d="M12 6v6l4 2" />',
  check: '<path d="M20 6 9 17l-5-5" />',
  repeat:
    '<path d="m17 2 4 4-4 4" />\n  <path d="M3 11v-1a4 4 0 0 1 4-4h14" />\n  <path d="m7 22-4-4 4-4" />\n  <path d="M21 13v1a4 4 0 0 1-4 4H3" />',
  pause:
    '<rect x="6" y="4" width="4" height="16" rx="1" />\n  <rect x="14" y="4" width="4" height="16" rx="1" />',
  "step-back": '<path d="m15 18-6-6 6-6" />',
  "step-forward": '<path d="m9 18 6-6-6-6" />',
  gauge: '<path d="M12 14l4-4" />\n  <circle cx="12" cy="14" r="8" />',
  "user-check":
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />\n  <circle cx="9" cy="7" r="4" />\n  <path d="m16 11 2 2 4-4" />',
};
const icon = (k) =>
  '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
  glyphs[k] +
  "</svg>";
const button = (a, t) => '<button data-action="' + a + '">' + t + "</button>";
const levelOptions = (n) =>
  severity
    .slice(1)
    .map(
      (v, i) =>
        '<option value="' +
        (i + 1) +
        '" ' +
        (i + 1 === n ? "selected" : "") +
        ">P" +
        (i + 1) +
        " · " +
        v +
        "</option>",
    )
    .join("");
let room = new Room(),
  undo = [],
  records = [],
  record = null,
  index = 0,
  timer = 0,
  playing = false,
  selected = "",
  tab = "Live Simulation",
  auto = null,
  autoTimer = 0,
  zoom = 1,
  pan = [0, 0];
let prefs = {
  speed: 1,
  motion: !matchMedia("(prefers-reduced-motion: reduce)").matches,
  mode: "Beginner",
  dark: false,
  manual: false,
};
function save() {
  try {
    localStorage.setItem(
      "pulseheap.lab.2",
      JSON.stringify({ state: room.state, prefs }),
    );
  } catch {}
}
function seed(which) {
  for (const sample of scenarios[which][2])
    addRecord(room.operate("admit", sample, "demo"));
  if (which === 4)
    addRecord(room.operate("change", { id: room.state.fifo[0].id, level: 1 }));
}
function addRecord(frames) {
  if (!frames.length) return;
  record = { frames, fifo: room.state.fifo.slice(), clock: room.state.clock };
  record.stats = {
    counter: room.state.counter,
    rounds: room.state.rounds,
    history: {
      fifo: { length: room.state.history.fifo.length },
      heap: { length: room.state.history.heap.length },
    },
  };
  records.push(record);
  if (records.length > 50) records.shift();
  index = frames.length - 1;
}
function checkpoint() {
  undo.push(JSON.stringify(room.state));
  if (undo.length > 30) undo.shift();
}
function pause() {
  clearTimeout(timer);
  playing = false;
}
function play() {
  pause();
  if (!record || index >= record.frames.length - 1) return;
  playing = true;
  timer = setTimeout(
    () => {
      index++;
      draw();
      play();
    },
    (record.frames[index].type === "swap" ? 750 : 460) / prefs.speed,
  );
}
// Space toggles the same playback engine the buttons use.
// A finished run stays finished: Space never restarts it.
function togglePlayback() {
  if ($("lab").hidden) return false;
  if (playing) {
    pause();
    draw();
    return true;
  }
  if (!record || record.frames.length < 2) return false;
  if (index >= record.frames.length - 1) return false;
  play();
  draw();
  return true;
}
function setSpeed(value) {
  prefs.speed = +value;
  $("speed").value = prefs.speed;
  $("fsSpeed").value = prefs.speed;
  // Re-time the rest of the run without moving the current step.
  if (playing) play();
  save();
}
function operate(type, arg, source) {
  if (playing || inspection()) return;
  checkpoint();
  let frames = room.operate(type, arg, source);
  if (!frames.length) {
    undo.pop();
    return;
  }
  addRecord(frames);
  index = prefs.motion || prefs.manual ? 0 : frames.length - 1;
  save();
  draw();
  if (!prefs.manual) play();
}
function inspection() {
  return (
    record && (record !== records.at(-1) || index < record.frames.length - 1)
  );
}
function live() {
  pause();
  record = records.at(-1);
  index = record ? record.frames.length - 1 : 0;
  draw();
}
// Preview navigation: it only moves the view cursor through frozen snapshots.
// The committed room state is never touched while inspecting a step.
function step(delta) {
  if (!record) return;
  pause();
  index = Math.max(0, Math.min(record.frames.length - 1, index + delta));
  draw();
}
function clearPlayback() {
  pause();
  records = [];
  record = null;
  index = 0;
  selected = "";
}
function view(t) {
  tab = t;
  document.body.classList.toggle("explorer", t === "Heap Explorer");
  $("hero").hidden = t !== "Live Simulation";
  $("lab").hidden = !["Live Simulation", "Heap Explorer"].includes(t);
  $("insights").hidden = t !== "Insights";
  $("about").hidden = t !== "About";
  $("workspaceTitle").textContent =
    t === "Heap Explorer" ? t : "Live simulation";
  document
    .querySelectorAll("[data-tab]")
    .forEach((b) => b.classList.toggle("active", b.dataset.tab === t));
  draw();
}
function showDialog(html) {
  $("dialogBody").innerHTML = html;
  if (!$("dialog").open) $("dialog").showModal();
}
function close() {
  if ($("dialog").open) $("dialog").close();
}
function patientDetails(id) {
  const s = room.state,
    f = record?.frames[index];
  const p = [...(f?.array || s.heap), ...(record?.fifo || s.fifo)].find(
    (p) => p.id === id,
  );
  if (!p) return;
  selected = id;
  draw();
  const i = (f?.array || s.heap).findIndex((x) => x.id === id);
  showDialog(
    '<small class="eyebrow">PATIENT ' +
      esc(id) +
      "</small><h2>" +
      esc(p.name) +
      "</h2><p>" +
      esc(p.condition) +
      " · P" +
      p.level +
      " " +
      severity[p.level] +
      "</p><p>Arrival #" +
      p.seq +
      " · Minute " +
      p.arrival +
      "</p>" +
      (prefs.mode === "Developer" && i >= 0
        ? "<p>Index " +
          i +
          " · Parent " +
          (i ? Math.floor((i - 1) / 2) : "none") +
          " · Child slots " +
          (2 * i + 1) +
          ", " +
          (2 * i + 2) +
          "</p>"
        : "") +
      (i >= 0 && !inspection()
        ? '<label>Assigned priority<select id="newLevel">' +
          levelOptions(p.level) +
          "</select></label>" +
          button("change", "Apply priority")
        : ""),
  );
}
function rows(target, list, clock) {
  const host = $(target),
    previous = new Map(
      [...host.querySelectorAll("[data-patient]")].map((b) => [
        b.dataset.patient,
        { b, y: b.offsetTop },
      ]),
    );
  const query = $("search").value.trim().toLowerCase();
  let visible = 0;
  host.querySelector(".notice")?.remove();
  for (const [i, p] of list.entries()) {
    if (
      ![p.name, p.condition, p.id].some((v) => v.toLowerCase().includes(query))
    )
      continue;
    const prior = previous.get(p.id),
      b = prior?.b || document.createElement("button");
    b.dataset.patient = p.id;
    b.className =
      "patient lv" + p.level + (selected === p.id ? " selected" : "");
    const content =
      '<span class="priority">P' +
      p.level +
      "</span><strong>" +
      esc(p.name) +
      "</strong><small>" +
      esc(p.condition) +
      " · " +
      severity[p.level] +
      '</small><span class="meta">' +
      (i === 0 ? "NEXT" : "#" + (i + 1)) +
      " · ARR " +
      p.seq +
      " · " +
      (clock - p.arrival) +
      " min</span>";
    if (b.innerHTML !== content) b.innerHTML = content;
    if (host.children[visible] !== b)
      host.insertBefore(b, host.children[visible] || null);
    visible++;
    if (!prior && prefs.motion)
      b.animate(
        [
          { opacity: 0, transform: "translateY(12px)" },
          { opacity: 1, transform: "none" },
        ],
        300,
      );
  }
  for (const b of [...host.children].slice(visible)) {
    if (prefs.motion && !list.some((p) => p.id === b.dataset.patient)) {
      const rect = b.getBoundingClientRect(),
        ghost = b.cloneNode(true);
      ghost.removeAttribute("data-patient");
      ghost.inert = true;
      Object.assign(ghost.style, {
        position: "fixed",
        left: rect.x + "px",
        top: rect.y + "px",
        width: rect.width + "px",
        pointerEvents: "none",
        zIndex: 2,
      });
      document.body.append(ghost);
      ghost
        .animate(
          [{ opacity: 1 }, { opacity: 0, transform: "translateX(10px)" }],
          200,
        )
        .finished.then(() => ghost.remove());
    }
    b.remove();
  }
  if (prefs.motion)
    for (const { b, y } of previous.values()) {
      if (b.isConnected && y !== b.offsetTop)
        b.animate(
          [
            { transform: "translateY(" + (y - b.offsetTop) + "px)" },
            { transform: "none" },
          ],
          300,
        );
    }
  if (!visible)
    host.innerHTML =
      '<p class="notice">' +
      (list.length ? "No matching patients." : "No patients waiting.") +
      "</p>";
}
function stats(s) {
  const pair = (a, b) => (a === b ? String(a) : a + " / " + b);
  $("stats").innerHTML = [
    ["users", s.counter, "Admitted"],
    ["clock", pair(s.fifo.length, s.heap.length), "Waiting per system"],
    [
      "activity",
      pair(
        s.fifo.filter((p) => p.level === 1).length,
        s.heap.filter((p) => p.level === 1).length,
      ),
      "Critical waiting",
    ],
    [
      "check",
      pair(s.history.fifo.length, s.history.heap.length),
      "Treated per system",
    ],
    ["repeat", s.rounds, "Paired rounds"],
  ]
    .map(
      ([k, n, t]) =>
        '<div class="stat">' +
        icon(k) +
        "<div><b>" +
        n +
        "</b><small>" +
        t +
        "</small></div></div>",
    )
    .join("");
}
function distribution(list) {
  const counts = severity
    .slice(1)
    .map((_, i) => list.filter((p) => p.level === i + 1).length);
  return (
    '<h3>Waiting by assigned priority</h3><p>PulseHeap waiting room</p><div class="bar">' +
    counts
      .map(
        (n, i) =>
          '<span class="lv' + (i + 1) + '" style="flex:' + n + '"></span>',
      )
      .join("") +
    '</div><div class="legend">' +
    counts
      .map(
        (n, i) =>
          '<span class="lv' +
          (i + 1) +
          '">P' +
          (i + 1) +
          " " +
          severity[i + 1] +
          ": " +
          n +
          "</span>",
      )
      .join("") +
    "</div>"
  );
}
function insights(s) {
  const maxWait = Math.max(
    1,
    ...s.history.fifo.concat(s.history.heap).map((p) => p.wait),
  );
  $("insights").innerHTML =
    '<small class="eyebrow">SIMULATED RESULTS</small><h2>Treatment insights</h2><p>Both systems share one clock. Paired rounds use five simulated minutes.</p>' +
    button("csv", "Export CSV") +
    '<div class="columns">' +
    ["fifo", "heap"]
      .map((k) => {
        const list = s.history[k],
          avg = (a) =>
            a.length
              ? (a.reduce((n, p) => n + p.wait, 0) / a.length).toFixed(1) +
                " min"
              : "—";
        return (
          "<section><h3>" +
          (k === "fifo" ? "Traditional FIFO" : "PulseHeap") +
          "</h3><p>Average wait " +
          avg(list) +
          " · Critical wait " +
          avg(list.filter((p) => p.level === 1)) +
          "</p><table><thead><tr><th>Patient</th><th>Priority</th><th>Wait</th></tr></thead><tbody>" +
          list
            .map(
              (p) =>
                "<tr><td>" +
                esc(p.name) +
                "</td><td>P" +
                p.level +
                "</td><td>" +
                p.wait +
                ' min<div class="metricbar"><i style="width:' +
                (100 * p.wait) / maxWait +
                '%"></i></div></td></tr>',
            )
            .join("") +
          "</tbody></table>" +
          (!list.length ? "<p>No treatments yet.</p>" : "") +
          "</section>"
        );
      })
      .join("") +
    "</div>" +
    distribution(s.heap) +
    "<p>" +
    s.compares +
    " heap comparisons · " +
    s.swaps +
    " swaps · O(log n) insert / extract · O(1) peek</p>";
}
function draw() {
  const s = room.state,
    f = record?.frames[index],
    arr = f?.array || s.heap,
    clock = f?.clock ?? record?.clock ?? s.clock;
  const fifo = f?.fifo || record?.fifo || s.fifo,
    order = sortPatients(arr),
    dev = prefs.mode === "Developer";
  document.body.classList.toggle("dev", dev);
  document.documentElement.classList.toggle("dark", prefs.dark);
  // Build the statistics from the frame snapshot, not from the finished run,
  // so counters, queue sizes and treatment totals match the visible step.
  stats({
    ...s,
    counter: f?.counter ?? s.counter,
    clock,
    rounds: f?.rounds ?? s.rounds,
    fifo,
    heap: arr,
    history: {
      fifo: { length: f?.history?.fifo ?? s.history.fifo.length },
      heap: { length: f?.history?.heap ?? s.history.heap.length },
    },
  });
  rows("fifo", fifo, clock);
  rows("heap", order, clock);
  HeapTree.clearHighlight();
  for (const n of [f?.i, f?.j, f?.index])
    if (arr[n]) HeapTree.highlight.add(arr[n].id);
  if (f?.type === "insert") HeapTree.markNew(f.value.id);
  HeapTree.render(
    arr,
    prefs.motion && ["swap", "remove-root"].includes(f?.type)
      ? 650 / prefs.speed
      : 0,
  );
  document
    .querySelectorAll(".node")
    .forEach((g) =>
      g.classList.toggle(
        "dim",
        f?.type === "compare" && !HeapTree.highlight.has(g.dataset.patient),
      ),
    );
  if (
    f?.type === "compare" &&
    Math.floor((Math.max(f.i, f.j) - 1) / 2) === Math.min(f.i, f.j)
  )
    document
      .querySelectorAll(".edge")
      [Math.max(f.i, f.j) - 1]?.classList.add("comparing");
  document
    .querySelectorAll(".node")
    .forEach((g) =>
      g.classList.toggle("selected", g.dataset.patient === selected),
    );
  $("nodeCount").textContent = arr.length + " NODES";
  $("empty").hidden = !!arr.length;
  if (!arr.length)
    $("empty").textContent =
      s.history.fifo.length + s.history.heap.length
        ? "All patients have been treated."
        : "Admit a patient to start the tree.";
  const msg = f?.message || "Admit a patient to compare the two systems.";
  $("explanation").textContent =
    (inspection() ? "Inspecting step · " : "") +
    (f?.type === "complete" && order.length && !dev
      ? order[0].name +
        " is next by assigned urgency. Earlier arrival breaks a tie."
      : msg);
  $("timeline").max = (record?.frames.length || 1) - 1;
  $("timeline").value = index;
  $("step").textContent = record
    ? index + 1 + " / " + record.frames.length
    : "0 / 0";
  $("operations").innerHTML = records.length
    ? records
        .map(
          (r, i) =>
            '<option value="' +
            i +
            '" ' +
            (r === record ? "selected" : "") +
            ">" +
            esc(r.frames[0].message) +
            "</option>",
        )
        .join("")
    : "<option>No operations</option>";
  $("developer").hidden = !dev;
  if (dev) {
    const valid = arr.every(
      (p, i) => !i || comparePatients(arr[Math.floor((i - 1) / 2)], p) <= 0,
    );
    const instructions = {
      start: "Read initial heap",
      insert: "heap.push(patient)",
      compare: "comparePatients(a, b)",
      swap: "exchange(heap[i], heap[j])",
      "remove-root": "replace root with last leaf",
      change: "update priority at index",
      complete: "return heap",
    };
    $("developer").innerHTML =
      '<small class="eyebrow">DEVELOPER INSPECTOR</small><h3>Heap array</h3>' +
      arr
        .map(
          (p, i) =>
            '<code class="lv' +
            p.level +
            '" style="border-bottom:3px solid var(--c)">[' +
            i +
            "] " +
            esc(p.name) +
            " · P" +
            p.level +
            "</code>",
        )
        .join("") +
      "<p>Parent ⌊(i − 1) / 2⌋ · Left 2i + 1 · Right 2i + 2</p><p>Heap property " +
      (valid ? "holds" : "being restored") +
      " · O(log n) heap repair ? Session totals " +
      s.compares +
      " comparisons / " +
      s.swaps +
      ' swaps</p><pre class="actionline">' +
      Object.entries(instructions)
        .map(
          ([key, line]) =>
            '<span class="devline ' +
            (key === f?.type ? "current" : "") +
            '">' +
            line +
            "</span>",
        )
        .join("") +
      "</pre>";
  }
  const lastFrame = record ? record.frames.length - 1 : 0;
  const navigation = {
    prev: !record || index <= 0,
    next: !record || index >= lastFrame,
    skip: !record || index >= lastFrame,
    restart: !record,
    replay: !record,
    pause: !playing,
    live: !inspection(),
  };
  for (const b of document.querySelectorAll("[data-action]")) {
    const a = b.dataset.action;
    if (a in navigation) {
      b.disabled = navigation[a];
      continue;
    }
    if (["admit", "heap", "fifo", "both", "undo"].includes(a))
      b.disabled =
        a === "undo"
          ? !undo.length
          : !!inspection() ||
            !!auto ||
            (a === "fifo" && !s.fifo.length) ||
            (a === "heap" && !s.heap.length) ||
            (a === "both" && !s.heap.length);
  }
  $("fsLive").hidden = !inspection();
  $("trace").innerHTML = (record?.frames || [])
    .map(
      (event, n) =>
        '<button data-frame="' +
        n +
        '" class="' +
        (n === index ? "active" : "") +
        '" title="' +
        esc(event.message) +
        '">' +
        (n + 1) +
        " " +
        esc(event.type) +
        "</button>",
    )
    .join("");
  if (tab === "Insights") insights(s);
}
function download() {
  const s = room.state,
    rows = [
      [
        "System",
        "Status",
        "ID",
        "Name",
        "Age",
        "Condition",
        "Priority",
        "Arrival minute",
        "Wait minutes",
        "Treatment minute",
      ],
    ];
  for (const k of ["fifo", "heap"])
    for (const [status, list] of [
      ["waiting", s[k]],
      ["treated", s.history[k]],
    ])
      for (const p of list)
        rows.push([
          k,
          status,
          p.id,
          p.name,
          p.age,
          p.condition,
          p.level,
          p.arrival,
          p.wait ?? s.clock - p.arrival,
          p.time ?? "",
        ]);
  const csv = rows
    .map((r) =>
      r.map((v) => '"' + String(v ?? "").replaceAll('"', '""') + '"').join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "pulseheap.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 500);
}
function autoUI() {
  const el = $("automation");
  el.hidden = !auto;
  if (auto)
    el.innerHTML =
      "<strong>" +
      esc(auto.label) +
      "</strong> · " +
      esc(auto.note) +
      " " +
      button("autoPause", auto.paused ? "Resume" : "Pause") +
      button("autoSkip", "Skip step") +
      button("autoStop", "Exit");
}
function stopAuto() {
  clearTimeout(autoTimer);
  auto = null;
  autoUI();
}
function tick() {
  clearTimeout(autoTimer);
  if (!auto || auto.paused) return;
  if (inspection()) {
    autoTimer = setTimeout(tick, 300);
    return;
  }
  const task = auto.tasks.shift();
  if (!task) {
    const guided = auto.guided;
    stopAuto();
    if (guided) view("Insights");
    else draw();
    return;
  }
  auto.note = task.note;
  autoUI();
  operate(task.type, task.arg, "demo");
  if (!playing && inspection()) play();
  autoTimer = setTimeout(tick, 1400);
}
function startAuto(guided) {
  auto = {
    guided,
    paused: false,
    label: guided ? "Guided demonstration" : "Emergency rush",
    note: "Compare identical arrivals in the two queues.",
    tasks: scenarios[guided ? 1 : 3][2].map((sample) => ({
      type: "admit",
      arg: sample,
      note:
        "Admit " +
        sample[0] +
        " with assigned priority " +
        sample[2] +
        ".",
    })),
  };
  if (guided)
    auto.tasks.push({
      type: "both",
      note: "Treat both queues and compare who receives the first slot.",
    });
  autoUI();
  autoTimer = setTimeout(tick, 1400);
}
function scenario(n, guided = false) {
  checkpoint();
  stopAuto();
  clearPlayback();
  const previous = room.state;
  const hasPersonalRecords = [previous.fifo, previous.heap, previous.history.fifo, previous.history.heap]
    .some(list => list.some(patient => patient.source !== "demo"));
  room = new Room();
  // Earlier releases did not distinguish typed patients from samples. Keep the entire
  // session together so its IDs, timing and independent histories survive a demo.
  if (hasPersonalRecords) room.state.savedRoom = previous;
  else if (previous.savedRoom) room.state.savedRoom = previous.savedRoom;
  if (n === 3 || guided) startAuto(guided);
  else seed(n);
  save();
  close();
  view("Live Simulation");
}
function transform() {
  $("heapSvg").style.transform =
    "translate(" + pan[0] + "px," + pan[1] + "px) scale(" + zoom + ")";
}
function act(a) {
  if (auto && ["both", "fifo", "heap", "admit"].includes(a)) return;
  if (a === "close") return close();
  if (a === "admit") {
    showDialog(
      '<small class="eyebrow">PATIENT INTAKE</small><h2>Admit patient</h2><form id="intake"><label>Patient name<input name="name" required minlength="2" maxlength="40" autofocus></label><label>Medical condition<input name="condition" required maxlength="100"></label><label>Age (optional)<input name="age" type="number" min="0" max="120"></label><label>Assigned priority<select name="level">' +
        levelOptions(3) +
        '</select></label><button class="primary">Admit to both queues</button></form><p>' +
        button("sample", "Quick admit sample") +
        "</p>",
    );
    return;
  }
  if (a === "sample") {
    close();
    const state = room.state;
    const seen = new Set([...state.fifo, ...state.heap, ...state.history.fifo, ...state.history.heap].map(p => p.name));
    // The eight teaching fixtures first, then any extra rush-only sample.
    const all = [...demoPatients, ...rushPatients].filter(
      (p, i, list) => list.findIndex((q) => q[0] === p[0]) === i,
    );
    const unused = all.filter(p => !seen.has(p[0]));
    const primary = unused.filter(p => demoPatients.some(d => d[0] === p[0]));
    const pool = primary.length ? primary : unused.length ? unused : demoPatients;
    return operate("admit", pool[Math.floor(Math.random() * pool.length)], "demo");
  }
  if (a === "change") {
    const level = +$("newLevel").value;
    close();
    return operate("change", { id: selected, level });
  }
  if (["fifo", "heap", "both"].includes(a)) return operate(a);
  if (a === "restoreRoom" && room.state.savedRoom) {
    checkpoint(); stopAuto(); clearPlayback();
    room = new Room(room.state.savedRoom);
    save(); close(); view("Live Simulation"); return;
  }
  if (a === "scenarios")
    return showDialog(
      '<small class="eyebrow">SIMULATION SETUP</small><h2>Load scenario</h2>' +
        (room.state.savedRoom ? button('restoreRoom', 'Return to saved patient session') : '') +
        scenarios
          .map(
            ([name, desc], i) =>
              '<button class="scenario" data-scenario="' +
              i +
              '">' +
              name +
              "<small>" +
              desc +
              "</small></button>",
          )
          .join(""),
    );
  if (a === "demo") return scenario(1, true);
  if (a === "autoStop") {
    stopAuto();
    return live();
  }
  if (a === "autoSkip") {
    if (!auto) return;
    live();
    if (auto.paused) {
      auto.paused = false;
      tick();
      if (auto) {
        auto.paused = true;
        pause();
        autoUI();
      }
      return;
    }
    return tick();
  }
  if (a === "autoPause") {
    auto.paused = !auto.paused;
    if (auto.paused) {
      pause();
      clearTimeout(autoTimer);
    } else {
      play();
      tick();
    }
    return autoUI();
  }
  if (a === "undo" && !undo.length) return;
  if (a === "reset" || a === "undo") {
    stopAuto();
    clearPlayback();
    if (a === "reset") {
      checkpoint();
      const savedRoom = room.state.savedRoom;
      room = new Room();
      if (savedRoom) room.state.savedRoom = savedRoom;
    } else if (undo.length) room = new Room(JSON.parse(undo.pop()));
    save();
  }
  if (a === "theme") {
    prefs.dark = !prefs.dark;
    save();
  }
  if (a === "present") {
    const on = document.body.classList.toggle("present");
    if (on) {
      prefs.mode = "Beginner";
      $("mode").value = prefs.mode;
      view("Live Simulation");
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else if (document.fullscreenElement) document.exitFullscreen();
  }
  if (a === "full") {
    const request = document.querySelector(".canvas").requestFullscreen?.();
    if (request) request.then(() => requestAnimationFrame(draw)).catch(() => {});
    return;
  }
  if (a === "exitFullscreen") {
    document.exitFullscreen?.();
    return;
  }
  if (["plus", "minus", "fit"].includes(a)) {
    zoom =
      a === "fit"
        ? 1
        : Math.min(32, Math.max(0.5, zoom * (a === "plus" ? 1.3 : 1 / 1.3)));
    if (a === "fit") pan = [0, 0];
    return transform();
  }
  if (a === "csv") return download();
  if (a === "live") return live();
  if (record) {
    if (["prev", "next", "pause", "restart", "replay", "skip"].includes(a))
      pause();
    if (a === "prev") return step(-1);
    if (a === "next") return step(1);
    if (a === "skip") index = record.frames.length - 1;
    if (a === "restart" || a === "replay") index = 0;
    if (a === "play" || a === "replay") {
      if (index === record.frames.length - 1) index = 0;
      play();
    }
  }
  draw();
}
document.addEventListener("click", (e) => {
  const frame = e.target.closest("[data-frame]");
  if (frame) {
    pause();
    index = +frame.dataset.frame;
    draw();
    return;
  }
  const b = e.target.closest(
    "[data-action],[data-tab],[data-patient],[data-scenario]",
  );
  if (!b) return;
  if (b.dataset.action) act(b.dataset.action);
  else if (b.dataset.tab) view(b.dataset.tab);
  else if (b.dataset.patient) patientDetails(b.dataset.patient);
  else scenario(+b.dataset.scenario);
});
document.addEventListener("submit", (e) => {
  if (e.target.id !== "intake") return;
  e.preventDefault();
  const d = new FormData(e.target),
    name = d.get("name").trim(),
    condition = d.get("condition").trim();
  if (name.length < 2 || !condition) {
    const input = e.target.elements[name.length < 2 ? "name" : "condition"];
    input.setCustomValidity("Enter a value using visible characters.");
    input.reportValidity();
    input.oninput = () => input.setCustomValidity("");
    return;
  }
  close();
  operate("admit", [name, condition, +d.get("level"), d.get("age")]);
});
$("timeline").oninput = (e) => {
  pause();
  index = +e.target.value;
  draw();
};
$("operations").onchange = (e) => {
  pause();
  record = records[+e.target.value];
  index = 0;
  draw();
};
$("search").oninput = draw;
$("mode").onchange = (e) => {
  prefs.mode = e.target.value;
  save();
  draw();
};
$("motion").onchange = (e) => {
  prefs.motion = e.target.checked;
  if (!prefs.motion) live();
  save();
};
let drag = null;
const viewport = document.querySelector(".viewport");
viewport.onpointerdown = (e) => {
  if (e.target.closest(".node")) return;
  drag = [e.clientX - pan[0], e.clientY - pan[1]];
  viewport.setPointerCapture(e.pointerId);
};
viewport.onpointermove = (e) => {
  if (drag) {
    pan = [e.clientX - drag[0], e.clientY - drag[1]];
    transform();
  }
};
viewport.onpointerup = viewport.onpointercancel = () => (drag = null);
document.onkeydown = (e) => {
  if (e.key === "Escape" && document.fullscreenElement) {
    document.exitFullscreen?.();
    return;
  }
  if (
    $("dialog").open ||
    e.target.matches("input,select,textarea") ||
    e.ctrlKey ||
    e.metaKey
  )
    return;
  if (e.target.closest?.(".node") && ["Enter", " "].includes(e.key)) {
    e.preventDefault();
    patientDetails(e.target.closest(".node").dataset.patient);
    return;
  }
  if (e.key === " " || e.code === "Space") {
    // Leave space alone in controls, links and editable regions.
    if (
      e.repeat ||
      e.altKey ||
      e.shiftKey ||
      e.target.closest?.(
        "button, a, select, input, textarea, summary, dialog, [contenteditable]",
      )
    )
      return;
    if ($("lab").hidden) return;
    e.preventDefault();
    togglePlayback();
    return;
  }
  const a = {
    t: "both",
    d: "scenarios",
    u: "undo",
    e: "csv",
    "?": "demo",
    p: "present",
    s: playing ? "pause" : "play",
  }[e.key];
  if (a) act(a);
  if (e.key === "/") {
    e.preventDefault();
    $("search").focus();
  }
};
document.onfullscreenchange = () => {
  if (!document.fullscreenElement) document.body.classList.remove("present");
  // The tree layout depends on the SVG width, so redraw after the new box size.
  requestAnimationFrame(draw);
};
let restored = false;
try {
  const old = JSON.parse(localStorage.getItem("pulseheap.lab.2"));
  if (old?.state?.history) {
    room = new Room(old.state);
    prefs = { ...prefs, ...old.prefs };
    restored = true;
  }
} catch {}
if (!restored) {
  try {
    const legacy = JSON.parse(localStorage.getItem("pulseheap.v1"));
    if (
      legacy?.v === 1 &&
      Array.isArray(legacy.patients) &&
      Array.isArray(legacy.treated)
    ) {
      const arrivals = legacy.patients
        .concat(legacy.treated.map((e) => e.patient))
        .sort((a, b) => a.arrivalTs - b.arrivalTs || a.seq - b.seq);
      const minutes = new Map(arrivals.map((p, i) => [p.id, i]));
      const patient = (p) => ({ ...p, arrival: minutes.get(p.id) });
      const s = room.state;
      s.heap = legacy.patients.map(patient);
      s.fifo = s.heap.slice().sort((a, b) => a.seq - b.seq);
      s.clock = arrivals.length;
      s.history.heap = legacy.treated.map((e) => {
        const p = patient(e.patient),
          wait = Math.round(e.waitedMs / 60000);
        return { ...p, wait, time: p.arrival + wait };
      });
      s.counter = Math.max(
        legacy.idCounter || 0,
        ...arrivals.map((p) => p.seq),
      );
      s.compares = legacy.stats?.compares || 0;
      s.swaps = legacy.stats?.swaps || 0;
      prefs.dark = legacy.theme === "dark";
      prefs.manual = !!legacy.step;
      restored = true;
      save();
    }
  } catch {}
  if (!restored) seed(0);
}
const legendHTML = severity
  .slice(1)
  .map(
    (v, i) =>
      '<span class="lv' + (i + 1) + '">P' + (i + 1) + " " + v + "</span>",
  )
  .join("");
$("legend").innerHTML = legendHTML;
$("fsLegend").innerHTML = legendHTML;
$("transport").innerHTML =
  [
    ["restart", "Restart"],
    ["prev", "Previous"],
    ["play", "Play"],
    ["pause", "Pause"],
    ["next", "Next"],
    ["skip", "Skip"],
    ["replay", "Replay"],
    ["live", "Live"],
  ]
    .map(([a, t]) => button(a, t))
    .join("") +
  '<kbd class="key" title="Space plays or pauses">Space</kbd>' +
  '<select id="speed" aria-label="Playback speed">' +
  [0.25, 0.5, 1, 1.5, 2, 4]
    .map((n) => '<option value="' + n + '">' + n + "×</option>")
    .join("") +
  '</select><label><input id="manual" type="checkbox"> Manual</label>';
// Play and Pause show the shared Space shortcut in their tooltips.
for (const [name, label] of [
  ["play", "Play"],
  ["pause", "Pause"],
])
  document
    .querySelectorAll('[data-action="' + name + '"]')
    .forEach((b) => {
      b.title = label + " — Space";
      if (b.getAttribute("aria-label"))
        b.setAttribute("aria-label", label + " (Space)");
    });
$("manual").checked = prefs.manual;
$("manual").onchange = (e) => {
  prefs.manual = e.target.checked;
  if (prefs.manual) pause();
  else play();
  save();
};
$("speed").value = prefs.speed;
$("speed").onchange = (e) => setSpeed(e.target.value);
$("fsSpeed").value = prefs.speed;
$("fsSpeed").onchange = (e) => setSpeed(e.target.value);
$("mode").value = prefs.mode;
$("motion").checked = prefs.motion;
document
  .querySelectorAll("[data-icon]")
  .forEach((b) => b.insertAdjacentHTML("afterbegin", icon(b.dataset.icon)));
HeapTree.init();
view("Live Simulation");
let resizeFrame = 0;
window.addEventListener("resize", () => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(draw);
});
