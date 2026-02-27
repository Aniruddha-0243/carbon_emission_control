const FACTORS = {
  electricityKgPerKwh: 0.417,
  gasKgPerTherm: 5.3,
  carKgPerMile: 0.404,
  flightKgPerMile: 0.24,
};

function asNonNegativeNumber(value) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return null;
  }
  return parsed;
}

function calculateEmissions(input) {
  const electricityKwh = asNonNegativeNumber(input.electricityKwh ?? 0);
  const gasTherms = asNonNegativeNumber(input.gasTherms ?? 0);
  const carMiles = asNonNegativeNumber(input.carMiles ?? 0);
  const flightMiles = asNonNegativeNumber(input.flightMiles ?? 0);

  if (
    electricityKwh === null ||
    gasTherms === null ||
    carMiles === null ||
    flightMiles === null
  ) {
    return {
      ok: false,
      error: "All fields must be non-negative numbers.",
    };
  }

  const monthly = {
    electricity: electricityKwh * FACTORS.electricityKgPerKwh,
    naturalGas: gasTherms * FACTORS.gasKgPerTherm,
    carTravel: carMiles * FACTORS.carKgPerMile,
    flights: flightMiles * FACTORS.flightKgPerMile,
  };

  const monthlyTotal = Object.values(monthly).reduce((sum, value) => sum + value, 0);
  const annualTotal = monthlyTotal * 12;

  return {
    ok: true,
    data: {
      inputs: {
        electricityKwh,
        gasTherms,
        carMiles,
        flightMiles,
      },
      monthly,
      monthlyTotal,
      annualTotal,
    },
  };
}

module.exports = {
  calculateEmissions,
};
