/**
 * TraceFresh AI - Multi-Modal Food Health & Spoilage Decision Engine
 *
 * Dynamically computes real-time food health score, shelf life, spoilage risk,
 * quality grade, and AI logistics recommendations by fusing live environmental
 * sensor readings (temperature, humidity, CO2, VOC, ethylene/gas) with visual
 * optical inspection findings.
 */

export const FRUIT_SHELF_LIFE_SPECS = {
  apple: { name: "Apple", optimalDays: 24.0, ambientBaselineDays: 11.0, maxAmbientTemp: 32 },
  banana: { name: "Banana", optimalDays: 8.0, ambientBaselineDays: 4.5, maxAmbientTemp: 28 },
  orange: { name: "Orange", optimalDays: 20.0, ambientBaselineDays: 9.5, maxAmbientTemp: 30 },
  grapes: { name: "Grapes", optimalDays: 10.0, ambientBaselineDays: 4.8, maxAmbientTemp: 26 },
  mango: { name: "Mango", optimalDays: 9.0, ambientBaselineDays: 4.2, maxAmbientTemp: 29 },
};

export function calculateHealthMetrics(sensorData = {}) {
  let healthScore = 100;
  const reasons = [];
  const thresholdExcursions = [];

  const temp = sensorData.temperature != null ? Number(sensorData.temperature) : null;
  const hum = sensorData.humidity != null ? Number(sensorData.humidity) : null;
  let voc = sensorData.voc != null ? Number(sensorData.voc) : null;
  const eth = sensorData.ethylene != null 
    ? Number(sensorData.ethylene) 
    : (sensorData.gas != null ? Number(sensorData.gas) : null);
  const co2 = sensorData.co2 != null ? Number(sensorData.co2) : null;

  // Normalize VOC (if > 10, assume ppb and convert to ppm)
  if (voc !== null && voc > 10) {
    voc = voc / 500.0;
  }

  // 1. Temperature Evaluation
  // Ambient Baseline: 25.0°C to 30.0°C. 
  // Above 30.0°C, high thermal stress sets in; above 35°C is severe degradation.
  if (temp !== null) {
    if (temp > 40.0) {
      healthScore -= 55;
      thresholdExcursions.push(`Severe Heat Excursion (${temp.toFixed(1)}°C)`);
      reasons.push(`Extreme thermal stress (${temp.toFixed(1)}°C) causes rapid cellular breakdown and rot.`);
    } else if (temp > 35.0) {
      const penalty = 18 + (temp - 35.0) * 7.0;
      healthScore -= penalty;
      thresholdExcursions.push(`High Heat Stress (${temp.toFixed(1)}°C)`);
      reasons.push(`Ambient temperature (${temp.toFixed(1)}°C) significantly accelerates respiration.`);
    } else if (temp > 31.0) {
      const penalty = (temp - 31.0) * 3.5;
      healthScore -= penalty;
      thresholdExcursions.push(`Warm Ambient (${temp.toFixed(1)}°C)`);
      reasons.push(`Temperature ${temp.toFixed(1)}°C is moderately warm, increasing transpiration.`);
    } else if (temp < 2.0) {
      healthScore -= 25;
      thresholdExcursions.push(`Freezing Hazard (${temp.toFixed(1)}°C)`);
      reasons.push(`Chill injury danger below 2°C.`);
    } else {
      reasons.push(`Ambient temperature ${temp.toFixed(1)}°C is optimal.`);
    }
  }

  // 2. Relative Humidity Evaluation (Ideal produce storage: 65 - 80%)
  if (hum !== null) {
    if (hum < 50) {
      healthScore -= 22;
      thresholdExcursions.push(`Severe Desiccation (${hum.toFixed(1)}%)`);
      reasons.push(`Dry ambient air (${hum.toFixed(1)}%) causes rapid shriveling.`);
    } else if (hum < 65) {
      healthScore -= (65 - hum) * 0.7;
      thresholdExcursions.push(`Low Humidity (${hum.toFixed(1)}%)`);
      reasons.push(`Ambient humidity (${hum.toFixed(1)}%) accelerates moisture loss.`);
    } else if (hum > 85) {
      healthScore -= (hum - 85) * 1.6;
      thresholdExcursions.push(`Condensation / Mold Risk (${hum.toFixed(1)}%)`);
      reasons.push(`Excessive humidity (${hum.toFixed(1)}%) promotes fungal sporulation.`);
    } else {
      reasons.push(`Relative humidity (${hum.toFixed(1)}%) maintains produce turgidity.`);
    }
  }

  // 3. Ethylene Gas Evaluation (Natural baseline: 0.15 - 0.35 ppm)
  if (eth !== null) {
    if (eth > 2.0) {
      healthScore -= 60;
      thresholdExcursions.push(`Critical Ethylene Surge (${eth.toFixed(2)} ppm)`);
      reasons.push(`Critical ethylene gas (${eth.toFixed(2)} ppm) triggers irreversible rapid senescence.`);
    } else if (eth > 0.8) {
      healthScore -= 25 + (eth - 0.8) * 25;
      thresholdExcursions.push(`High Ethylene (${eth.toFixed(2)} ppm)`);
      reasons.push(`Elevated ethylene (${eth.toFixed(2)} ppm) accelerates softening.`);
    } else if (eth > 0.35) {
      healthScore -= (eth - 0.35) * 20;
      thresholdExcursions.push(`Moderate Ethylene (${eth.toFixed(2)} ppm)`);
      reasons.push(`Ethylene concentration (${eth.toFixed(2)} ppm) is moderately elevated.`);
    } else {
      reasons.push(`Ethylene level (${eth.toFixed(2)} ppm) is within safe ambient baseline.`);
    }
  }

  // 4. Volatile Organic Compounds (VOC) Evaluation (Decay Off-Gassing)
  if (voc !== null) {
    if (voc > 2.0) {
      healthScore -= 50;
      thresholdExcursions.push(`Microbial Off-Gassing (${voc.toFixed(2)} ppm)`);
      reasons.push(`Heavy volatile organic compounds (${voc.toFixed(2)} ppm) confirm active microbial spoilage.`);
    } else if (voc > 0.5) {
      healthScore -= (voc - 0.5) * 22;
      thresholdExcursions.push(`Elevated VOCs (${voc.toFixed(2)} ppm)`);
      reasons.push(`VOC sensor detected ${voc.toFixed(2)} ppm, signaling early fermentative off-gassing.`);
    } else {
      reasons.push(`VOC level (${voc.toFixed(2)} ppm) confirms clean storage environment.`);
    }
  }

  // 5. Carbon Dioxide (CO2) Evaluation
  if (co2 !== null) {
    if (co2 > 1000) {
      healthScore -= 20;
      thresholdExcursions.push(`High Respiration CO₂ (${co2.toFixed(0)} ppm)`);
      reasons.push(`High CO₂ (${co2.toFixed(0)} ppm) indicates lack of ventilation.`);
    } else if (co2 > 520) {
      healthScore -= (co2 - 520) * 0.04;
    }
  }

  // Clamp health score between 0 and 100
  healthScore = Math.max(0, Math.min(100, healthScore));

  const shelfLife = Number(Math.max(0.4, (healthScore / 10).toFixed(1)));
  const spoilageRisk = Number((100 - healthScore).toFixed(1));

  let riskLevel = "EXCELLENT";
  let grade = "Fresh Grade A";
  let conditionText = "Fresh Grade A";
  let conditionSub = "Zero Spoilage Detected • Optimal Environment";
  let status = "SAFE";

  if (healthScore < 50) {
    riskLevel = "CRITICAL";
    grade = "Critical Spoilage Grade D";
    conditionText = "Critical Spoilage";
    conditionSub = "Severe Environmental Excursion & Off-Gassing";
    status = "UNSAFE";
  } else if (healthScore < 72) {
    riskLevel = "WARNING";
    grade = "Spoilage Warning Grade C";
    conditionText = "Spoilage Warning";
    conditionSub = "Elevated Environmental Stress Detected";
    status = "WARNING";
  } else if (healthScore < 86) {
    riskLevel = "GOOD";
    grade = "Marginal Grade B";
    conditionText = "Marginal Grade B";
    conditionSub = "Mild Excursion • Expedited Distribution Advised";
    status = "SAFE";
  }

  return {
    healthScore: Number(healthScore.toFixed(1)),
    shelfLife,
    spoilageRisk,
    riskLevel,
    grade,
    conditionText,
    conditionSub,
    status,
    reasons,
    thresholdExcursions,
  };
}

/**
 * Fuse optical visual analysis with live hardware sensor telemetry.
 * Automatically adapts AI decision in real time when live sensors oscillate or change.
 */
export function computeFusedDecision({
  visualPrediction = "freshapples",
  confidence = 96.4,
  fruitType = "Apple",
  sensorData = {}
}) {
  const sensorMetrics = calculateHealthMetrics(sensorData);
  const rawLower = String(visualPrediction || "").toLowerCase();
  const visualIsRotten = rawLower.includes("rotten") || rawLower.includes("decay");
  const numConfidence = Number(confidence) || 90.0;

  // Resolve fruit species profile
  const normalizedFruit = String(fruitType || "apple").toLowerCase();
  let fruitKey = "apple";
  if (normalizedFruit.includes("banana")) fruitKey = "banana";
  else if (normalizedFruit.includes("orange")) fruitKey = "orange";
  else if (normalizedFruit.includes("grape")) fruitKey = "grapes";
  else if (normalizedFruit.includes("mango")) fruitKey = "mango";

  const fruitSpec = FRUIT_SHELF_LIFE_SPECS[fruitKey] || FRUIT_SHELF_LIFE_SPECS.apple;

  // ═══════════════════════════════════════════════════════════════════════════
  // CASE 1: ROTTEN / DECAYING PRODUCE
  // ═══════════════════════════════════════════════════════════════════════════
  if (visualIsRotten) {
    // For rotten fruit, visual health is 0% (inversely proportional to rot confidence)
    const visualFreshnessHealth = Math.max(0, Math.round(100 - numConfidence));
    const fusedFreshness = Math.min(5, visualFreshnessHealth); // Maximum 0-5% for rotting fruit
    const estDays = 0.0; // Rotten fruit has 0 shelf life!
    const spoilageRisk = 100.0;

    return {
      fusedFreshness,
      visualScore: visualFreshnessHealth, // Visual Health: 0%
      aiConfidence: numConfidence,        // Model detection confidence: 99.9%
      sensorScore: sensorMetrics.healthScore,
      shelfLife: 0.0,
      spoilageRisk,
      isFresh: false,
      grade: "Critical Spoilage Grade D",
      gradeColor: "rose",
      conditionText: "Critical Spoilage",
      conditionSub: "Active Microbial Rot & Tissue Necrosis Detected",
      status: "UNSAFE",
      recommendation: `🔴 Critical tissue necrosis & fungal spoilage identified (${numConfidence.toFixed(1)}% confidence). Reject lot and quarantine immediately to prevent cross-contamination.`,
      reasons: [
        `Surface necrosis and active decay confirmed by optical vision classifier (${numConfidence.toFixed(1)}% confidence).`,
        ...sensorMetrics.reasons
      ],
      thresholdExcursions: ["Visible Pathological Decay", ...sensorMetrics.thresholdExcursions],
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // CASE 2: FRESH PRODUCE (Multi-Modal Dynamic Fusion)
  // ═══════════════════════════════════════════════════════════════════════════
  const visualFreshnessHealth = Math.min(100, Math.max(65, Math.round(numConfidence)));
  const sensorScore = sensorMetrics.healthScore;

  // Weighted multi-modal fusion: 50% optical quality + 50% live telemetry environment
  let fusedScore = Math.round(visualFreshnessHealth * 0.50 + sensorScore * 0.50);

  // Severe environmental stress caps freshness
  if (sensorScore < 45) {
    fusedScore = Math.min(fusedScore, 48);
  }
  fusedScore = Math.max(5, Math.min(100, fusedScore));

  // Dynamic Shelf Life calculation using Food Respiration Q10 Arrhenius decay:
  const temp = Number(sensorData.temperature || 31.5);
  const eth = Number(sensorData.ethylene || sensorData.gas || 0.24);

  // Respiration increases with temperature (Q10 ~ 2.0 per 10°C rise over 20°C):
  const tempExcess = Math.max(0, temp - 20.0);
  const respirationMultiplier = Math.pow(1.85, tempExcess / 10.0);
  const tempFactor = Math.max(0.25, 1.0 / respirationMultiplier);

  // Ethylene acceleration factor:
  const ethExcess = Math.max(0, eth - 0.25);
  const ethFactor = Math.max(0.30, 1.0 - (ethExcess * 0.85));

  // Base species shelf life scaled dynamically by live ambient conditions:
  const baseDays = fruitSpec.ambientBaselineDays;
  const rawShelfLife = baseDays * tempFactor * ethFactor * (fusedScore / 100.0);
  const estDays = Number(Math.max(0.4, rawShelfLife).toFixed(1));
  const spoilageRisk = Number((100 - fusedScore).toFixed(1));

  let grade = "Fresh Grade A";
  let gradeColor = "emerald";
  let conditionText = "Fresh Grade A";
  let conditionSub = "Zero Spoilage Detected • Optimal Ambient Conditions";
  let status = "SAFE";

  if (fusedScore < 50) {
    grade = "Critical Spoilage Grade D";
    gradeColor = "rose";
    conditionText = "Critical Spoilage";
    conditionSub = "Severe Environmental Excursion Detected";
    status = "UNSAFE";
  } else if (fusedScore < 72) {
    grade = "Spoilage Warning Grade C";
    gradeColor = "amber";
    conditionText = "Spoilage Warning";
    conditionSub = "Elevated Temperature / Respiration Stress Detected";
    status = "WARNING";
  } else if (fusedScore < 86) {
    grade = "Marginal Grade B";
    gradeColor = "amber";
    conditionText = "Marginal Grade B";
    conditionSub = "Mild Excursion • Suitable for Near-term Distribution";
    status = "SAFE";
  }

  // Dynamic Actionable Logistics Recommendation
  let recommendation = `Chennai ambient storage at ${temp.toFixed(1)}°C is monitored. Optimal for retail distribution within ${estDays} days.`;
  if (temp > 35.0) {
    recommendation = `⚠️ High ambient heat (${temp.toFixed(1)}°C) accelerating transpiration. Move produce to cold storage immediately to preserve remaining ${estDays} days of shelf life.`;
  } else if (eth > 0.8) {
    recommendation = `🚨 High ethylene concentration (${eth.toFixed(2)} ppm) detected. Expedite dispatch to prevent rapid cross-ripening adjacent produce lots.`;
  } else if (fusedScore < 65) {
    recommendation = `⚠️ Environmental stress detected. Accelerate distribution or re-sort before market delivery.`;
  }

  return {
    fusedFreshness: fusedScore,
    visualScore: visualFreshnessHealth,
    aiConfidence: numConfidence,
    sensorScore,
    shelfLife: estDays,
    spoilageRisk,
    isFresh: fusedScore >= 68,
    grade,
    gradeColor,
    conditionText,
    conditionSub,
    status,
    recommendation,
    reasons: sensorMetrics.reasons,
    thresholdExcursions: sensorMetrics.thresholdExcursions,
  };
}
