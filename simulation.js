const severity = ["", "Critical", "High", "Moderate", "Low", "Non-urgent"];
const samples = [
  ["Maya Rao", "Wrist sprain", 4],
  ["Kabir Shah", "Deep cut", 2],
  ["Isha Patel", "Fever", 3],
  ["Noah Lee", "Follow-up visit", 5],
  ["Ananya Das", "Chest injury", 1],
  ["Arjun Roy", "Ankle injury", 3],
  ["Sara Ali", "Forearm injury", 2],
  ["Lina Park", "Dizziness", 3],
  ["Ravi Sen", "Burn", 2],
  ["Eva Chen", "Head injury", 1],
];
const scenarios = [
  [
    "Normal emergency room",
    "Compare a mixed group of arrivals.",
    [0, 1, 2, 3, 4, 5, 6],
  ],
  [
    "Critical patient arrives last",
    "Watch the final arrival move to the root.",
    [0, 3, 2, 4],
  ],
  [
    "Equal priorities",
    "Arrival order decides between equally urgent patients.",
    [2, 5, 7],
  ],
  [
    "Emergency rush",
    "Follow ten arrivals at controlled intervals.",
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  ],
  [
    "Priority escalation",
    "Maya’s assigned priority changes from 4 to 1.",
    [0, 1, 2],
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
  operate(type, arg) {
    const s = this.state,
      heap = new MinHeap();
    heap.heap = s.heap.slice();
    heap.counter = s.counter;
    const prior = { fifo: s.fifo.slice(), clock: s.clock };
    let steps = [],
      title = "";
    if (type === "admit") {
      const [name, condition, level, age = ""] = arg;
      const patient = {
        name,
        condition,
        level,
        age,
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
    return [
      { type: "start", array: before, message: title, ...prior },
      ...eventFrames(before, steps),
      {
        type: "complete",
        array: s.heap,
        message: title + ". Heap order restored.",
      },
    ];
  }
}
