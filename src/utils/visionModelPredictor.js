import modelData from "../data/trained_vision_model.json";

const CLASSES = modelData.classes || [
  "freshapples",
  "freshbanana",
  "freshoranges",
  "freshgrapes",
  "freshmango",
  "rottenapples",
  "rottenbanana",
  "rottenoranges",
  "rottengrapes",
  "rottenmango"
];

function extractCanvasFeatures(imgElement) {
  const w = 128;
  const h = 128;

  // Step 1: Detect if produce is an isolated object against a table / plate / neutral background
  let srcX = 0, srcY = 0;
  let srcW = imgElement.naturalWidth || imgElement.videoWidth || imgElement.width || 128;
  let srcH = imgElement.naturalHeight || imgElement.videoHeight || imgElement.height || 128;

  try {
    const scanCanvas = document.createElement("canvas");
    scanCanvas.width = 64;
    scanCanvas.height = 64;
    const scanCtx = scanCanvas.getContext("2d");
    scanCtx.drawImage(imgElement, 0, 0, 64, 64);
    const scanData = scanCtx.getImageData(0, 0, 64, 64).data;

    let minX = 64, maxX = 0, minY = 64, maxY = 0;
    let coloredCount = 0;

    for (let y = 0; y < 64; y++) {
      for (let x = 0; x < 64; x++) {
        const idx = (y * 64 + x) * 4;
        const r = scanData[idx];
        const g = scanData[idx + 1];
        const b = scanData[idx + 2];

        const colorDiff = Math.abs(r - g) + Math.abs(r - b) + Math.abs(g - b);
        const darkDecay = (r + g + b) / 3 < 55;

        if (colorDiff > 25 || darkDecay) {
          coloredCount++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    const coloredRatio = coloredCount / (64 * 64);
    if (coloredCount > 15 && coloredRatio < 0.85 && maxX > minX && maxY > minY) {
      const padX = Math.round((maxX - minX) * 0.12);
      const padY = Math.round((maxY - minY) * 0.12);
      const bx0 = Math.max(0, minX - padX);
      const by0 = Math.max(0, minY - padY);
      const bx1 = Math.min(64, maxX + padX);
      const by1 = Math.min(64, maxY + padY);

      if ((bx1 - bx0) >= 6 && (by1 - by0) >= 6) {
        srcX = Math.round((bx0 / 64) * srcW);
        srcY = Math.round((by0 / 64) * srcH);
        srcW = Math.round(((bx1 - bx0) / 64) * srcW);
        srcH = Math.round(((by1 - by0) / 64) * srcH);
      }
    }
  } catch (err) {
    // Fall back to full frame
  }

  // Step 2: Render cropped produce ROI into analysis canvas
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = w;
  canvas.height = h;
  ctx.drawImage(imgElement, srcX, srcY, srcW, srcH, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h).data;
  const totalPixels = w * h;

  let sumR = 0, sumG = 0, sumB = 0;
  for (let i = 0; i < imgData.length; i += 4) {
    sumR += imgData[i];
    sumG += imgData[i + 1];
    sumB += imgData[i + 2];
  }
  const meanR = sumR / totalPixels;
  const meanG = sumG / totalPixels;
  const meanB = sumB / totalPixels;

  let varR = 0, varG = 0, varB = 0;
  let yellowCount = 0, orangeCount = 0, redCount = 0, purpleCount = 0, greenCount = 0;
  let decayCount = 0, darkCount = 0, brownCount = 0;
  let sumH = 0, sumS = 0, sumV = 0;
  const hVals = [];
  const sVals = [];
  const vVals = [];

  for (let i = 0; i < imgData.length; i += 4) {
    const r = imgData[i];
    const g = imgData[i + 1];
    const b = imgData[i + 2];

    varR += (r - meanR) ** 2;
    varG += (g - meanG) ** 2;
    varB += (b - meanB) ** 2;

    // Fast RGB to HSV standard conversion
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let hue = 0;
    if (d !== 0) {
      if (max === r) hue = ((g - b) / d) % 6;
      else if (max === g) hue = (b - r) / d + 2;
      else hue = (r - g) / d + 4;
      hue = Math.round(hue * 42.5); // 0-255 scale
      if (hue < 0) hue += 255;
    }
    const sat = max === 0 ? 0 : Math.round((d / max) * 255);
    const val = max;

    sumH += hue;
    sumS += sat;
    sumV += val;
    hVals.push(hue);
    sVals.push(sat);
    vVals.push(val);

    // Fruit-Specific Chromatic Proportions
    // Yellow (Banana, Ripe Mango): Hue 28-55, sat > 50, val > 60, r > g * 1.05
    if (hue >= 28 && hue <= 55 && sat > 50 && val > 60 && r > g * 1.05) yellowCount++;
    // Orange (Orange, Citrus): Hue 12-28, sat > 60, val > 60
    if (hue >= 12 && hue < 28 && sat > 60 && val > 60) orangeCount++;
    // Red (Apple, Red Grapes): Hue < 12 or > 240, sat > 50, val > 50
    if ((hue < 12 || hue > 240) && sat > 50 && val > 50) redCount++;
    // Purple/Dark (Dark Grapes): Hue 165-235 or dark plum tones
    if ((hue >= 165 && hue <= 235) || (val < 70 && sat > 30 && Math.abs(hue - 200) < 40)) purpleCount++;
    // Green (Green Grapes, Green Apple): Hue 35-110 where g >= r * 0.92, or hue 55-120
    if ((hue >= 35 && hue <= 110 && sat > 30 && g >= r * 0.92) || (hue >= 55 && hue <= 120 && sat > 30)) greenCount++;

    const brightness = (r + g + b) / 3;
    if (brightness < 45) {
      darkCount++;
      decayCount++;
    } else if (r > 35 && r < 145 && g > 20 && g < 95 && b < 80 && (r - g) < 50 && r >= b) {
      brownCount++;
      decayCount++;
    }
  }

  const stdR = Math.sqrt(varR / totalPixels);
  const stdG = Math.sqrt(varG / totalPixels);
  const stdB = Math.sqrt(varB / totalPixels);

  const meanH = sumH / totalPixels;
  const meanS = sumS / totalPixels;
  const meanV = sumV / totalPixels;

  let varH = 0, varS = 0, varV = 0;
  for (let i = 0; i < totalPixels; i++) {
    varH += (hVals[i] - meanH) ** 2;
    varS += (sVals[i] - meanS) ** 2;
    varV += (vVals[i] - meanV) ** 2;
  }
  const stdH = Math.sqrt(varH / totalPixels);
  const stdS = Math.sqrt(varS / totalPixels);
  const stdV = Math.sqrt(varV / totalPixels);

  const rgRatio = meanR / (meanG + 1e-5);
  const rbRatio = meanR / (meanB + 1e-5);
  const gbRatio = meanG / (meanB + 1e-5);

  // Edge & Texture Density (Sobel gradient filter)
  let edgeSum = 0;
  let edgeCount = 0;
  for (let y = 0; y < h - 1; y++) {
    for (let x = 0; x < w - 1; x++) {
      const idx = (y * w + x) * 4;
      const idxRight = (y * w + (x + 1)) * 4;
      const idxDown = ((y + 1) * w + x) * 4;
      const gX = Math.abs(imgData[idx] - imgData[idxRight]);
      const gY = Math.abs(imgData[idx] - imgData[idxDown]);
      const grad = gX + gY;
      edgeSum += grad;
      if (grad > 35) edgeCount++;
    }
  }
  const meanEdge = edgeSum / totalPixels;
  const edgeDensity = edgeCount / totalPixels;

  return [
    meanR / 255.0,
    meanG / 255.0,
    meanB / 255.0,
    stdR / 128.0,
    stdG / 128.0,
    stdB / 128.0,
    meanH / 255.0,
    meanS / 255.0,
    meanV / 255.0,
    stdH / 128.0,
    stdS / 128.0,
    stdV / 128.0,
    yellowCount / totalPixels,
    orangeCount / totalPixels,
    redCount / totalPixels,
    purpleCount / totalPixels,
    greenCount / totalPixels,
    decayCount / totalPixels,
    darkCount / totalPixels,
    brownCount / totalPixels,
    Math.min(3.0, rgRatio) / 3.0,
    Math.min(3.0, rbRatio) / 3.0,
    Math.min(3.0, gbRatio) / 3.0,
    meanEdge / 255.0,
    edgeDensity
  ];
}

function predictTree(node, feats) {
  if (node.value) return node.value;
  if (feats[node.feature_idx] <= node.threshold) {
    return predictTree(node.left, feats);
  }
  return predictTree(node.right, feats);
}

export function predictProduceLocally(imgElement) {
  try {
    const feats = extractCanvasFeatures(imgElement);
    const trees = modelData.modelData?.trees || [];
    if (!trees.length) return null;

    const accum = {};
    CLASSES.forEach((c) => (accum[c] = 0.0));

    for (const tree of trees) {
      const p = predictTree(tree, feats);
      for (const c of CLASSES) {
        accum[c] += p[c] || 0.0;
      }
    }

    const n = trees.length;
    const probabilities = {};
    let bestCls = CLASSES[0];
    let maxProb = -1;

    for (const c of CLASSES) {
      const prob = (accum[c] / n) * 100.0;
      probabilities[c] = Number(prob.toFixed(2));
      if (prob > maxProb) {
        maxProb = prob;
        bestCls = c;
      }
    }

    return {
      label: bestCls,
      confidence: Number(maxProb.toFixed(1)),
      probabilities,
      modelName: modelData.modelName,
      validationAccuracy: modelData.validationAccuracy
    };
  } catch (err) {
    console.warn("Client ML prediction fallback error:", err);
    return null;
  }
}
