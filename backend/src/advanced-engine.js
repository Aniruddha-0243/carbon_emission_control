const BASELINE_EMISSION_FACTORS = {
  GLOBAL: 0.45,
  US: 0.38,
  IN: 0.7,
  EU: 0.23,
  UK: 0.19,
  CA: 0.13,
  AU: 0.56,
};

const TRANSACTION_RULES = [
  { category: "fuel", pattern: /(shell|bp|exxon|chevron|fuel|gas station|petrol)/i, kgPerDollar: 0.85 },
  { category: "flights", pattern: /(airline|airways|flight|delta|emirates|united|southwest)/i, kgPerDollar: 0.62 },
  { category: "public_transport", pattern: /(metro|transit|rail|bus|train|uber|lyft)/i, kgPerDollar: 0.21 },
  { category: "shopping", pattern: /(amazon|walmart|target|mall|store|shopping)/i, kgPerDollar: 0.12 },
  { category: "food", pattern: /(restaurant|cafe|coffee|food|grocery|market)/i, kgPerDollar: 0.08 },
  { category: "utilities", pattern: /(electric|utility|water|gas bill|power)/i, kgPerDollar: 0.35 },
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function normalizeNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function inferCountryByGeo(latitude, longitude) {
  const lat = normalizeNumber(latitude, NaN);
  const lon = normalizeNumber(longitude, NaN);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return { code: "GLOBAL", source: "fallback" };
  }

  if (lat >= 24 && lat <= 49 && lon >= -125 && lon <= -66) return { code: "US", source: "geo" };
  if (lat >= 7 && lat <= 36 && lon >= 68 && lon <= 97) return { code: "IN", source: "geo" };
  if (lat >= 42 && lat <= 83 && lon >= -11 && lon <= 33) return { code: "EU", source: "geo" };
  if (lat >= 49 && lat <= 61 && lon >= -8 && lon <= 2) return { code: "UK", source: "geo" };
  if (lat >= 41 && lat <= 83 && lon >= -141 && lon <= -52) return { code: "CA", source: "geo" };
  if (lat >= -44 && lat <= -10 && lon >= 113 && lon <= 154) return { code: "AU", source: "geo" };

  return { code: "GLOBAL", source: "geo-fallback" };
}

function detectEmissionFactor(location = {}) {
  const providedCountry = String(location.countryCode || "").trim().toUpperCase();
  if (providedCountry && BASELINE_EMISSION_FACTORS[providedCountry]) {
    return {
      region: providedCountry,
      factorKgPerKwh: BASELINE_EMISSION_FACTORS[providedCountry],
      source: "countryCode",
    };
  }

  const inferred = inferCountryByGeo(location.latitude, location.longitude);
  return {
    region: inferred.code,
    factorKgPerKwh: BASELINE_EMISSION_FACTORS[inferred.code] || BASELINE_EMISSION_FACTORS.GLOBAL,
    source: inferred.source,
  };
}

function classifyTransaction(tx = {}) {
  const description = String(tx.description || tx.merchant || "").trim();
  const amount = Math.abs(normalizeNumber(tx.amount, 0));

  for (const rule of TRANSACTION_RULES) {
    if (rule.pattern.test(description)) {
      return {
        description,
        amount,
        category: rule.category,
        estimatedKgCo2e: amount * rule.kgPerDollar,
      };
    }
  }

  return {
    description,
    amount,
    category: "other",
    estimatedKgCo2e: amount * 0.09,
  };
}

function analyzeTransactions(transactions = []) {
  const classified = transactions.map((tx) => classifyTransaction(tx));
  const totals = classified.reduce(
    (acc, item) => {
      acc.totalSpend += item.amount;
      acc.totalKgCo2e += item.estimatedKgCo2e;
      acc.byCategory[item.category] = (acc.byCategory[item.category] || 0) + item.estimatedKgCo2e;
      return acc;
    },
    { totalSpend: 0, totalKgCo2e: 0, byCategory: {} }
  );

  return {
    classified,
    summary: {
      totalSpend: Number(totals.totalSpend.toFixed(2)),
      totalKgCo2e: Number(totals.totalKgCo2e.toFixed(2)),
      byCategory: totals.byCategory,
    },
  };
}

function predictLifestyle(payload = {}) {
  const milesPerMonth = normalizeNumber(payload.carMilesPerMonth, 0);
  const flightsPerYear = normalizeNumber(payload.flightsPerYear, 0);
  const homeKwhPerMonth = normalizeNumber(payload.homeKwhPerMonth, 0);
  const meatMealsPerWeek = normalizeNumber(payload.meatMealsPerWeek, 0);
  const remoteWorkDaysPerWeek = normalizeNumber(payload.remoteWorkDaysPerWeek, 0);

  const x1 = milesPerMonth / 1200;
  const x2 = flightsPerYear / 10;
  const x3 = homeKwhPerMonth / 900;
  const x4 = meatMealsPerWeek / 14;
  const x5 = remoteWorkDaysPerWeek / 5;

  const raw = 1.9 * x1 + 2.1 * x2 + 1.4 * x3 + 1.1 * x4 - 0.8 * x5 - 1.2;
  const probabilityHighImpact = 1 / (1 + Math.exp(-raw));
  const ecoScore = clamp(Math.round((1 - probabilityHighImpact) * 100), 0, 100);

  let segment = "balanced";
  if (ecoScore >= 75) segment = "eco_optimized";
  else if (ecoScore <= 35) segment = "high_impact";

  const recommendations = [];
  if (milesPerMonth > 500) recommendations.push("Shift 10-20% of car miles to transit/carpool.");
  if (flightsPerYear > 3) recommendations.push("Bundle trips and prioritize rail for short distances.");
  if (homeKwhPerMonth > 500) recommendations.push("Run a home appliance efficiency audit.");
  if (meatMealsPerWeek > 7) recommendations.push("Add 2-3 plant-based meals each week.");

  return {
    ecoScore,
    segment,
    confidence: Number((0.55 + Math.abs(ecoScore - 50) / 100 * 0.4).toFixed(2)),
    recommendations,
  };
}

function runAdvancedAssessment(input = {}) {
  const locationFactor = detectEmissionFactor(input.location || {});
  const lifestyle = predictLifestyle(input.lifestyle || {});
  const tx = analyzeTransactions(Array.isArray(input.transactions) ? input.transactions : []);

  const weightedImpactKg = Number(
    (
      tx.summary.totalKgCo2e * 0.6 +
      (100 - lifestyle.ecoScore) * 1.8 +
      locationFactor.factorKgPerKwh * 120
    ).toFixed(2)
  );

  return {
    locationFactor,
    lifestyle,
    transactionAnalysis: tx,
    portfolioSignal: {
      weightedImpactKg,
      profile: weightedImpactKg > 220 ? "needs_attention" : "on_track",
    },
  };
}

module.exports = {
  runAdvancedAssessment,
};
