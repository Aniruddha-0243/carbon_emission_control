#!/usr/bin/env node

const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const factors = {
  electricityKgPerKwh: 0.417,
  gasKgPerTherm: 5.3,
  carKgPerMile: 0.404,
  flightKgPerMile: 0.24,
};

function parseArgs(argv) {
  const map = {
    "--electricity": "electricityKwh",
    "--gas": "gasTherms",
    "--car": "carMiles",
    "--flight": "flightMiles",
  };
  const parsed = {};

  for (let i = 0; i < argv.length; i += 1) {
    const flag = argv[i];
    const key = map[flag];
    if (!key) continue;
    const value = argv[i + 1];
    parsed[key] = toNumber(value);
    i += 1;
  }

  return parsed;
}

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer.trim()));
  });
}

function toNumber(value) {
  if (!value) return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : NaN;
}

function fmtKg(kg) {
  return `${kg.toFixed(1)} kg CO2e`;
}

function fmtTons(kg) {
  return `${(kg / 1000).toFixed(2)} t CO2e`;
}

async function run() {
  const defaults = {
    electricityKwh: 0,
    gasTherms: 0,
    carMiles: 0,
    flightMiles: 0,
  };
  const argValues = parseArgs(process.argv.slice(2));
  const isArgMode = Object.keys(argValues).length > 0;

  let values = { ...defaults, ...argValues };

  if (!isArgMode) {
    console.log("Carbon Footprint Calculator (monthly inputs)");
    console.log("Press Enter for 0 on any field.\n");

    values = {
      electricityKwh: toNumber(await ask("Electricity use (kWh/month): ")),
      gasTherms: toNumber(await ask("Natural gas use (therms/month): ")),
      carMiles: toNumber(await ask("Car travel (miles/month): ")),
      flightMiles: toNumber(await ask("Flight travel (miles/month): ")),
    };
  }

  const hasInvalid = Object.values(values).some((v) => Number.isNaN(v));
  if (hasInvalid) {
    console.error("\nInvalid input. Please enter non-negative numbers only.");
    rl.close();
    process.exit(1);
  }

  const monthly = {
    electricity: values.electricityKwh * factors.electricityKgPerKwh,
    naturalGas: values.gasTherms * factors.gasKgPerTherm,
    carTravel: values.carMiles * factors.carKgPerMile,
    flights: values.flightMiles * factors.flightKgPerMile,
  };

  const monthlyTotal = Object.values(monthly).reduce((a, b) => a + b, 0);
  const annualTotal = monthlyTotal * 12;

  console.log("\nEstimated footprint:");
  console.log(`- Electricity: ${fmtKg(monthly.electricity)}/month`);
  console.log(`- Natural gas: ${fmtKg(monthly.naturalGas)}/month`);
  console.log(`- Car travel: ${fmtKg(monthly.carTravel)}/month`);
  console.log(`- Flights: ${fmtKg(monthly.flights)}/month`);
  console.log(`\nTotal: ${fmtKg(monthlyTotal)}/month (${fmtTons(monthlyTotal)}/month)`);
  console.log(`Annualized: ${fmtKg(annualTotal)}/year (${fmtTons(annualTotal)}/year)`);

  rl.close();
}

run().catch((error) => {
  console.error("Unexpected error:", error);
  rl.close();
  process.exit(1);
});
