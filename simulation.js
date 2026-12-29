const severity = ["", "Critical", "High", "Moderate", "Low", "Non-urgent"];
const scenarios = [
  [
    "Normal emergency room",
    "Compare a mixed group of arrivals.",
    demoPatients,
  ],
  [
    "Critical patient arrives last",
    "Watch the final arrival move to the root.",
    [0, 4, 5, 2].map(i => demoPatients[i]),
  ],
  [
    "Equal priorities",
    "Arrival order decides between equally urgent patients.",
    [0, 5, 7].map(i => {
      const [name, condition, , age] = demoPatients[i];
      return [name, condition, 3, age];
    }),
  ],
  [
    "Emergency rush",
    "Follow seven arrivals at controlled intervals.",
    rushPatients,
  ],
  [
    "Priority escalation",
    "Abhishek S moves from assigned priority 4 to 1.",
    [1, 3, 5].map(i => demoPatients[i]),
  ],
];
function emptyRoom() {
  return {
    heap: [],
    fifo: [],
    history: { fifo: [], heap: [] },
    counter: 0,
    clock: 0,
    rounds: 0,
    compares: 0,
    swaps: 0,
  };
}
function eventFrames(before, steps) {
  let array = before.slice();
  return steps.map((step) => {
    if (step.type === "insert") array.push(step.value);
    if (step.type === "change") array[step.index] = step.value;
    if (step.type === "remove-root") {
      array.pop();
      if (step.moved) array[0] = step.moved;
    }
    if (step.type === "swap")
      [array[step.i], array[step.j]] = [array[step.j], array[step.i]];
    return { ...step, array: array.slice() };
  });
}
class Room {
  constructor(state = emptyRoom()) {
    this.state = state;
  }
  operate(type, arg, source = "manual") {
    const s = this.state,
      heap = new MinHeap();
    heap.heap = s.heap.slice();
    heap.counter = s.counter;
    // Every frame carries a full, independent snapshot of the visible state so
    // stepping backwards never has to guess a value from the end of the run.
    const snapshot = () => ({
      fifo: s.fifo.slice(),
      clock: s.clock,
      counter: s.counter,
      rounds: s.rounds,
      history: { fifo: s.history.fifo.length, heap: s.history.heap.length },
    });
    const prior = snapshot();
    let steps = [],
      title = "";
    if (type === "admit") {
      const [name, condition, level, age = ""] = arg;
      const patient = {
        name,
        condition,
        level,
        age,
        source,
        id: "P" + (s.counter + 1),
        arrival: s.clock++,
      };
      steps = heap.insert(patient);
      s.fifo.push(patient);
      title = "Admitted " + name;
    } else if (type === "change") {
      const i = heap.heap.findIndex((p) => p.id === arg.id);
      if (i < 0) return [];
      const old = heap.heap[i],
        value = { ...old, level: arg.level };
      heap.heap[i] = value;
      s.fifo = s.fifo.map((p) => (p.id === value.id ? value : p));
      steps = [
        {
          type: "change",
          index: i,
          value,
          message: value.name + " is now P" + value.level,
        },
        ...(value.level < old.level ? heap.heapifyUp(i) : heap.heapifyDown(i)),
      ];
      title = "Updated " + value.name;
    } else {
      const served = [];
      for (const system of type === "both" ? ["fifo", "heap"] : [type]) {
        let patient;
        if (system === "heap") {
          const extraction = heap.extractMin();
          patient = extraction.patient;
          steps = extraction.steps;
        } else patient = s.fifo.shift();
        if (patient) {
          s.history[system].push({
            ...patient,
            wait: s.clock - patient.arrival,
            time: s.clock,
          });
          served.push(patient.name);
        }
      }
      if (!served.length) return [];
      title = "Treated " + [...new Set(served)].join(" and ");
      s.clock += 5;
      if (type === "both") s.rounds++;
    }
    const before = s.heap;
    s.heap = heap.toArray();
    s.counter = heap.counter;
    steps = steps.filter((e) => e.type !== "compare" || e.i !== e.j);
    s.compares += steps.filter((e) => e.type === "compare").length;
    s.swaps += steps.filter((e) => e.type === "swap").length;
    const after = snapshot();
    return [
      { type: "start", array: before, message: title, ...prior },
      ...eventFrames(before, steps).map((frame) => ({ ...frame, ...after })),
      {
        type: "complete",
        array: s.heap.slice(),
        message: title + ". Heap order restored.",
        ...after,
      },
    ];
  }
}
