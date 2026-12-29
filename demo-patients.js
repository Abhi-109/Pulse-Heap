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
// The classic browser simulation keeps its ten-patient demo: the eight
// teaching fixtures plus two overflow patients.
const classicDemoPatients = [
  ...demoPatients,
  ["Ravi Sen", "Burn", 2, 34],
  ["Eva Chen", "Head injury", 1, 29],
];
// Emergency Rush: exactly seven arrivals, so the tree has three clean levels.
// Ananya Singh stays in the other scenarios and demos.
const rushPatients = [
  ["Abhishek Kumar", "Fever", 3, 32],
  ["Abhishek S", "Ankle injury", 4, 24],
  ["Zishan", "Chest pain", 2, 46],
  ["Nikhil", "Minor headache", 5, 31],
  ["Sachin", "Abdominal pain", 3, 37],
  ["Ashmitha", "Severe allergic reaction", 1, 22],
  ["Pratham", "Suspected fracture", 2, 25],
];
if (typeof module !== "undefined")
  module.exports = { demoPatients, classicDemoPatients, rushPatients };
