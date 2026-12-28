// Fictional teaching examples. Each priority is preassigned for the simulation.
const demoPatients = [
  ["Abhishek Kumar", "Fever", 3, 32],
  ["Abhishek S", "Ankle injury", 4, 24],
  ["Ananya Singh", "Breathing difficulty", 1, 28],
  ["Zishan", "Chest pain", 2, 46],
  ["Nikhil", "Minor headache", 5, 31],
  ["Sachin", "Abdominal pain", 3, 37],
  ["Ashmitha", "Severe allergic reaction", 1, 22],
  ["Pratham", "Suspected fracture", 2, 25],
];
const rushPatients = [...demoPatients, ["Ravi Sen", "Burn", 2, 34], ["Eva Chen", "Head injury", 1, 29]];
if (typeof module !== "undefined") module.exports = { demoPatients, rushPatients };
