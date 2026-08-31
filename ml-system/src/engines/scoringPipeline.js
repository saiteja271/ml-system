/**
 * ML System — Batch Scoring & Feature Pipeline Engine
 * Feature transforms, batch scoring orchestration, and
 * model input validation for online and offline inference.
 */

export function validateFeatureVector(row, schema) {
  const errors = [];
  for (const col of schema || []) {
    const v = row[col.name];
    if (v == null || v === "") {
      if (!col.nullable) errors.push({ field: col.name, code: "required" });
      continue;
    }
    if (col.type === "number" && !Number.isFinite(Number(v))) {
      errors.push({ field: col.name, code: "type_number" });
    }
    if (col.type === "boolean" && typeof v !== "boolean" && v !== 0 && v !== 1) {
      errors.push({ field: col.name, code: "type_boolean" });
    }
  }
  return { ok: errors.length === 0, errors };
}

export function transformFeatures(row, transforms) {
  const out = { ...row };
  for (const t of transforms || []) {
    if (t.type === "log1p" && out[t.field] != null) {
      out[t.field + "_log1p"] = Math.log1p(Math.max(0, Number(out[t.field]) || 0));
    }
    if (t.type === "scale" && out[t.field] != null) {
      out[t.field + "_scaled"] = ((Number(out[t.field]) || 0) - (t.mean || 0)) / (t.std || 1);
    }
    if (t.type === "onehot" && out[t.field] != null) {
      for (const cat of t.categories || []) {
        out[`${t.field}_${cat}`] = String(out[t.field]) === String(cat) ? 1 : 0;
      }
    }
  }
  return out;
}

export function batchScore(model, rows, options = {}) {
  const results = [];
  const schema = options.schema || [];
  const transforms = options.transforms || [];
  for (const row of rows || []) {
    const check = validateFeatureVector(row, schema);
    if (!check.ok && options.skipInvalid) continue;
    const features = transformFeatures(row, transforms);
    const weights = model.params?.weights || {};
    let logit = Number(model.params?.bias) || 0;
    for (const [k, w] of Object.entries(weights)) {
      logit += (Number(features[k]) || 0) * w;
    }
    const score = 1 / (1 + Math.exp(-logit));
    results.push({
      entityId: row.entityId || row.id,
      score: Math.round(score * 10000) / 10000,
      valid: check.ok,
      errors: check.errors,
    });
  }
  return results;
}

export function calibrationCurve(yTrue, yProb, bins = 10) {
  const pairs = yTrue.map((y, i) => ({ y: Number(y), p: Number(yProb[i]) }))
    .filter((x) => Number.isFinite(x.y) && Number.isFinite(x.p));
  const buckets = Array.from({ length: bins }, (_, i) => ({
    lo: i / bins,
    hi: (i + 1) / bins,
    count: 0,
    sumP: 0,
    sumY: 0,
  }));
  for (const { y, p } of pairs) {
    let idx = Math.min(bins - 1, Math.floor(p * bins));
    if (idx < 0) idx = 0;
    buckets[idx].count++;
    buckets[idx].sumP += p;
    buckets[idx].sumY += y;
  }
  return buckets.map((b) => ({
    lo: b.lo,
    hi: b.hi,
    count: b.count,
    meanPredicted: b.count ? b.sumP / b.count : null,
    meanActual: b.count ? b.sumY / b.count : null,
  }));
}

export function expectedCalibrationError(curve) {
  let total = 0;
  let n = 0;
  for (const b of curve || []) {
    if (!b.count || b.meanPredicted == null || b.meanActual == null) continue;
    total += b.count * Math.abs(b.meanPredicted - b.meanActual);
    n += b.count;
  }
  return n ? Math.round((total / n) * 10000) / 10000 : 0;
}

export function scoreThresholdVariant1(scores, threshold = 0.31) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 1,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant1(weights, topK = 6) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 1, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant2(scores, threshold = 0.32) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 2,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant2(weights, topK = 7) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 2, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant3(scores, threshold = 0.32999999999999996) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 3,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant3(weights, topK = 8) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 3, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant4(scores, threshold = 0.33999999999999997) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 4,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant4(weights, topK = 9) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 4, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant5(scores, threshold = 0.35) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 5,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant5(weights, topK = 10) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 5, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant6(scores, threshold = 0.36) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 6,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant6(weights, topK = 11) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 6, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant7(scores, threshold = 0.37) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 7,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant7(weights, topK = 12) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 7, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant8(scores, threshold = 0.38) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 8,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant8(weights, topK = 13) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 8, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant9(scores, threshold = 0.39) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 9,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant9(weights, topK = 14) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 9, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant10(scores, threshold = 0.4) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 10,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant10(weights, topK = 15) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 10, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant11(scores, threshold = 0.41) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 11,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant11(weights, topK = 16) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 11, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant12(scores, threshold = 0.42) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 12,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant12(weights, topK = 17) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 12, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant13(scores, threshold = 0.43) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 13,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant13(weights, topK = 18) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 13, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant14(scores, threshold = 0.44) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 14,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant14(weights, topK = 19) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 14, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant15(scores, threshold = 0.44999999999999996) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 15,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant15(weights, topK = 5) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 15, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant16(scores, threshold = 0.45999999999999996) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 16,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant16(weights, topK = 6) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 16, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant17(scores, threshold = 0.47) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 17,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant17(weights, topK = 7) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 17, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant18(scores, threshold = 0.48) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 18,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant18(weights, topK = 8) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 18, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant19(scores, threshold = 0.49) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 19,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant19(weights, topK = 9) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 19, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant20(scores, threshold = 0.5) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 20,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant20(weights, topK = 10) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 20, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant21(scores, threshold = 0.51) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 21,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant21(weights, topK = 11) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 21, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant22(scores, threshold = 0.52) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 22,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant22(weights, topK = 12) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 22, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant23(scores, threshold = 0.53) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 23,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant23(weights, topK = 13) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 23, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant24(scores, threshold = 0.54) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 24,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant24(weights, topK = 14) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 24, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant25(scores, threshold = 0.55) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 25,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant25(weights, topK = 15) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 25, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant26(scores, threshold = 0.56) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 26,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant26(weights, topK = 16) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 26, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant27(scores, threshold = 0.5700000000000001) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 27,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant27(weights, topK = 17) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 27, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant28(scores, threshold = 0.5800000000000001) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 28,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant28(weights, topK = 18) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 28, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant29(scores, threshold = 0.59) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 29,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant29(weights, topK = 19) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 29, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant30(scores, threshold = 0.6) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 30,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant30(weights, topK = 5) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 30, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant31(scores, threshold = 0.61) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 31,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant31(weights, topK = 6) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 31, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant32(scores, threshold = 0.62) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 32,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant32(weights, topK = 7) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 32, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant33(scores, threshold = 0.63) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 33,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant33(weights, topK = 8) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 33, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant34(scores, threshold = 0.64) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 34,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant34(weights, topK = 9) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 34, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant35(scores, threshold = 0.65) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 35,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant35(weights, topK = 10) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 35, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant36(scores, threshold = 0.6599999999999999) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 36,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant36(weights, topK = 11) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 36, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant37(scores, threshold = 0.6699999999999999) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 37,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant37(weights, topK = 12) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 37, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant38(scores, threshold = 0.6799999999999999) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 38,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant38(weights, topK = 13) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 38, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant39(scores, threshold = 0.69) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 39,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant39(weights, topK = 14) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 39, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant40(scores, threshold = 0.7) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 40,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant40(weights, topK = 15) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 40, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant41(scores, threshold = 0.71) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 41,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant41(weights, topK = 16) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 41, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant42(scores, threshold = 0.72) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 42,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant42(weights, topK = 17) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 42, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant43(scores, threshold = 0.73) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 43,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant43(weights, topK = 18) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 43, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant44(scores, threshold = 0.74) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 44,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant44(weights, topK = 19) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 44, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant45(scores, threshold = 0.75) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 45,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant45(weights, topK = 5) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 45, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant46(scores, threshold = 0.76) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 46,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant46(weights, topK = 6) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 46, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant47(scores, threshold = 0.77) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 47,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant47(weights, topK = 7) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 47, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant48(scores, threshold = 0.78) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 48,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant48(weights, topK = 8) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 48, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant49(scores, threshold = 0.79) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 49,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant49(weights, topK = 9) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 49, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant50(scores, threshold = 0.3) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 50,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant50(weights, topK = 10) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 50, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant51(scores, threshold = 0.31) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 51,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant51(weights, topK = 11) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 51, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant52(scores, threshold = 0.32) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 52,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant52(weights, topK = 12) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 52, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant53(scores, threshold = 0.32999999999999996) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 53,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant53(weights, topK = 13) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 53, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant54(scores, threshold = 0.33999999999999997) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 54,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant54(weights, topK = 14) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 54, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant55(scores, threshold = 0.35) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 55,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant55(weights, topK = 15) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 55, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant56(scores, threshold = 0.36) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 56,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant56(weights, topK = 16) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 56, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant57(scores, threshold = 0.37) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 57,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant57(weights, topK = 17) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 57, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant58(scores, threshold = 0.38) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 58,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant58(weights, topK = 18) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 58, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant59(scores, threshold = 0.39) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 59,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant59(weights, topK = 19) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 59, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant60(scores, threshold = 0.4) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 60,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant60(weights, topK = 5) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 60, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant61(scores, threshold = 0.41) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 61,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant61(weights, topK = 6) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 61, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant62(scores, threshold = 0.42) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 62,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant62(weights, topK = 7) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 62, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant63(scores, threshold = 0.43) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 63,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant63(weights, topK = 8) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 63, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant64(scores, threshold = 0.44) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 64,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant64(weights, topK = 9) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 64, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant65(scores, threshold = 0.44999999999999996) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 65,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant65(weights, topK = 10) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 65, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant66(scores, threshold = 0.45999999999999996) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 66,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant66(weights, topK = 11) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 66, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant67(scores, threshold = 0.47) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 67,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant67(weights, topK = 12) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 67, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant68(scores, threshold = 0.48) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 68,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant68(weights, topK = 13) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 68, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant69(scores, threshold = 0.49) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 69,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant69(weights, topK = 14) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 69, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant70(scores, threshold = 0.5) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 70,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant70(weights, topK = 15) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 70, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant71(scores, threshold = 0.51) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 71,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant71(weights, topK = 16) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 71, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant72(scores, threshold = 0.52) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 72,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant72(weights, topK = 17) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 72, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant73(scores, threshold = 0.53) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 73,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant73(weights, topK = 18) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 73, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant74(scores, threshold = 0.54) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 74,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant74(weights, topK = 19) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 74, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant75(scores, threshold = 0.55) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 75,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant75(weights, topK = 5) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 75, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant76(scores, threshold = 0.56) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 76,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant76(weights, topK = 6) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 76, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant77(scores, threshold = 0.5700000000000001) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 77,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant77(weights, topK = 7) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 77, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant78(scores, threshold = 0.5800000000000001) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 78,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant78(weights, topK = 8) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 78, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant79(scores, threshold = 0.59) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 79,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant79(weights, topK = 9) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 79, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant80(scores, threshold = 0.6) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 80,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant80(weights, topK = 10) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 80, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant81(scores, threshold = 0.61) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 81,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant81(weights, topK = 11) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 81, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant82(scores, threshold = 0.62) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 82,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant82(weights, topK = 12) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 82, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant83(scores, threshold = 0.63) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 83,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant83(weights, topK = 13) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 83, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant84(scores, threshold = 0.64) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 84,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant84(weights, topK = 14) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 84, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant85(scores, threshold = 0.65) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 85,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant85(weights, topK = 15) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 85, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant86(scores, threshold = 0.6599999999999999) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 86,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant86(weights, topK = 16) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 86, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant87(scores, threshold = 0.6699999999999999) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 87,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant87(weights, topK = 17) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 87, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant88(scores, threshold = 0.6799999999999999) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 88,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant88(weights, topK = 18) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 88, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant89(scores, threshold = 0.69) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 89,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant89(weights, topK = 19) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 89, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant90(scores, threshold = 0.7) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 90,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant90(weights, topK = 5) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 90, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant91(scores, threshold = 0.71) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 91,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant91(weights, topK = 6) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 91, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant92(scores, threshold = 0.72) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 92,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant92(weights, topK = 7) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 92, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant93(scores, threshold = 0.73) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 93,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant93(weights, topK = 8) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 93, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant94(scores, threshold = 0.74) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 94,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant94(weights, topK = 9) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 94, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant95(scores, threshold = 0.75) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 95,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant95(weights, topK = 10) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 95, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant96(scores, threshold = 0.76) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 96,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant96(weights, topK = 11) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 96, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant97(scores, threshold = 0.77) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 97,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant97(weights, topK = 12) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 97, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant98(scores, threshold = 0.78) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 98,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant98(weights, topK = 13) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 98, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant99(scores, threshold = 0.79) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 99,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant99(weights, topK = 14) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 99, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant100(scores, threshold = 0.3) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 100,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant100(weights, topK = 15) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 100, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant101(scores, threshold = 0.31) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 101,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant101(weights, topK = 16) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 101, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant102(scores, threshold = 0.32) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 102,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant102(weights, topK = 17) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 102, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant103(scores, threshold = 0.32999999999999996) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 103,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant103(weights, topK = 18) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 103, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant104(scores, threshold = 0.33999999999999997) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 104,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant104(weights, topK = 19) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 104, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant105(scores, threshold = 0.35) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 105,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant105(weights, topK = 5) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 105, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant106(scores, threshold = 0.36) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 106,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant106(weights, topK = 6) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 106, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant107(scores, threshold = 0.37) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 107,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant107(weights, topK = 7) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 107, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant108(scores, threshold = 0.38) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 108,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant108(weights, topK = 8) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 108, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant109(scores, threshold = 0.39) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 109,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant109(weights, topK = 9) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 109, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant110(scores, threshold = 0.4) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 110,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant110(weights, topK = 10) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 110, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant111(scores, threshold = 0.41) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 111,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant111(weights, topK = 11) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 111, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant112(scores, threshold = 0.42) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 112,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant112(weights, topK = 12) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 112, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant113(scores, threshold = 0.43) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 113,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant113(weights, topK = 13) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 113, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant114(scores, threshold = 0.44) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 114,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant114(weights, topK = 14) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 114, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant115(scores, threshold = 0.44999999999999996) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 115,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant115(weights, topK = 15) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 115, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant116(scores, threshold = 0.45999999999999996) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 116,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant116(weights, topK = 16) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 116, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant117(scores, threshold = 0.47) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 117,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant117(weights, topK = 17) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 117, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant118(scores, threshold = 0.48) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 118,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant118(weights, topK = 18) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 118, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant119(scores, threshold = 0.49) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 119,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant119(weights, topK = 19) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 119, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant120(scores, threshold = 0.5) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 120,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant120(weights, topK = 5) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 120, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant121(scores, threshold = 0.51) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 121,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant121(weights, topK = 6) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 121, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant122(scores, threshold = 0.52) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 122,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant122(weights, topK = 7) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 122, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant123(scores, threshold = 0.53) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 123,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant123(weights, topK = 8) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 123, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant124(scores, threshold = 0.54) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 124,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant124(weights, topK = 9) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 124, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant125(scores, threshold = 0.55) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 125,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant125(weights, topK = 10) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 125, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant126(scores, threshold = 0.56) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 126,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant126(weights, topK = 11) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 126, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant127(scores, threshold = 0.5700000000000001) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 127,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant127(weights, topK = 12) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 127, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant128(scores, threshold = 0.5800000000000001) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 128,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant128(weights, topK = 13) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 128, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant129(scores, threshold = 0.59) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 129,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant129(weights, topK = 14) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 129, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant130(scores, threshold = 0.6) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 130,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant130(weights, topK = 15) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 130, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant131(scores, threshold = 0.61) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 131,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant131(weights, topK = 16) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 131, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant132(scores, threshold = 0.62) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 132,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant132(weights, topK = 17) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 132, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant133(scores, threshold = 0.63) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 133,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant133(weights, topK = 18) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 133, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant134(scores, threshold = 0.64) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 134,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant134(weights, topK = 19) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 134, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant135(scores, threshold = 0.65) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 135,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant135(weights, topK = 5) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 135, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant136(scores, threshold = 0.6599999999999999) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 136,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant136(weights, topK = 6) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 136, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant137(scores, threshold = 0.6699999999999999) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 137,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant137(weights, topK = 7) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 137, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant138(scores, threshold = 0.6799999999999999) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 138,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant138(weights, topK = 8) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 138, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant139(scores, threshold = 0.69) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 139,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant139(weights, topK = 9) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 139, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant140(scores, threshold = 0.7) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 140,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant140(weights, topK = 10) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 140, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant141(scores, threshold = 0.71) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 141,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant141(weights, topK = 11) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 141, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant142(scores, threshold = 0.72) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 142,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant142(weights, topK = 12) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 142, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant143(scores, threshold = 0.73) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 143,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant143(weights, topK = 13) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 143, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant144(scores, threshold = 0.74) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 144,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant144(weights, topK = 14) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 144, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant145(scores, threshold = 0.75) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 145,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant145(weights, topK = 15) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 145, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant146(scores, threshold = 0.76) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 146,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant146(weights, topK = 16) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 146, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant147(scores, threshold = 0.77) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 147,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant147(weights, topK = 17) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 147, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant148(scores, threshold = 0.78) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 148,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant148(weights, topK = 18) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 148, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant149(scores, threshold = 0.79) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 149,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant149(weights, topK = 19) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 149, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant150(scores, threshold = 0.3) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 150,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant150(weights, topK = 5) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 150, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant151(scores, threshold = 0.31) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 151,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant151(weights, topK = 6) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 151, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant152(scores, threshold = 0.32) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 152,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant152(weights, topK = 7) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 152, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant153(scores, threshold = 0.32999999999999996) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 153,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant153(weights, topK = 8) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 153, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant154(scores, threshold = 0.33999999999999997) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 154,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant154(weights, topK = 9) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 154, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant155(scores, threshold = 0.35) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 155,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant155(weights, topK = 10) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 155, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant156(scores, threshold = 0.36) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 156,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant156(weights, topK = 11) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 156, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant157(scores, threshold = 0.37) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 157,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant157(weights, topK = 12) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 157, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant158(scores, threshold = 0.38) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 158,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant158(weights, topK = 13) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 158, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant159(scores, threshold = 0.39) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 159,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant159(weights, topK = 14) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 159, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant160(scores, threshold = 0.4) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 160,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant160(weights, topK = 15) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 160, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant161(scores, threshold = 0.41) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 161,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant161(weights, topK = 16) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 161, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant162(scores, threshold = 0.42) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 162,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant162(weights, topK = 17) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 162, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant163(scores, threshold = 0.43) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 163,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant163(weights, topK = 18) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 163, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant164(scores, threshold = 0.44) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 164,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant164(weights, topK = 19) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 164, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant165(scores, threshold = 0.44999999999999996) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 165,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant165(weights, topK = 5) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 165, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant166(scores, threshold = 0.45999999999999996) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 166,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant166(weights, topK = 6) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 166, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant167(scores, threshold = 0.47) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 167,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant167(weights, topK = 7) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 167, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant168(scores, threshold = 0.48) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 168,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant168(weights, topK = 8) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 168, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant169(scores, threshold = 0.49) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 169,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant169(weights, topK = 9) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 169, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant170(scores, threshold = 0.5) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 170,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant170(weights, topK = 10) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 170, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant171(scores, threshold = 0.51) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 171,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant171(weights, topK = 11) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 171, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant172(scores, threshold = 0.52) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 172,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant172(weights, topK = 12) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 172, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant173(scores, threshold = 0.53) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 173,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant173(weights, topK = 13) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 173, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant174(scores, threshold = 0.54) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 174,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant174(weights, topK = 14) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 174, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant175(scores, threshold = 0.55) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 175,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant175(weights, topK = 15) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 175, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant176(scores, threshold = 0.56) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 176,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant176(weights, topK = 16) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 176, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant177(scores, threshold = 0.5700000000000001) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 177,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant177(weights, topK = 17) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 177, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant178(scores, threshold = 0.5800000000000001) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 178,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant178(weights, topK = 18) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 178, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant179(scores, threshold = 0.59) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 179,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant179(weights, topK = 19) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 179, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant180(scores, threshold = 0.6) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 180,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant180(weights, topK = 5) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 180, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant181(scores, threshold = 0.61) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 181,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant181(weights, topK = 6) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 181, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant182(scores, threshold = 0.62) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 182,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant182(weights, topK = 7) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 182, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant183(scores, threshold = 0.63) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 183,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant183(weights, topK = 8) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 183, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant184(scores, threshold = 0.64) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 184,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant184(weights, topK = 9) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 184, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant185(scores, threshold = 0.65) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 185,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant185(weights, topK = 10) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 185, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant186(scores, threshold = 0.6599999999999999) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 186,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant186(weights, topK = 11) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 186, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant187(scores, threshold = 0.6699999999999999) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 187,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant187(weights, topK = 12) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 187, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant188(scores, threshold = 0.6799999999999999) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 188,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant188(weights, topK = 13) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 188, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant189(scores, threshold = 0.69) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 189,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant189(weights, topK = 14) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 189, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant190(scores, threshold = 0.7) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 190,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant190(weights, topK = 15) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 190, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant191(scores, threshold = 0.71) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 191,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant191(weights, topK = 16) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 191, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant192(scores, threshold = 0.72) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 192,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant192(weights, topK = 17) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 192, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant193(scores, threshold = 0.73) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 193,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant193(weights, topK = 18) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 193, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant194(scores, threshold = 0.74) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 194,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant194(weights, topK = 19) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 194, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant195(scores, threshold = 0.75) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 195,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant195(weights, topK = 5) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 195, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant196(scores, threshold = 0.76) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 196,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant196(weights, topK = 6) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 196, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant197(scores, threshold = 0.77) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 197,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant197(weights, topK = 7) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 197, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant198(scores, threshold = 0.78) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 198,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant198(weights, topK = 8) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 198, top: entries.slice(0, topK), topK };
}

export function scoreThresholdVariant199(scores, threshold = 0.79) {
  const preds = (scores || []).map((s) => (Number(s.score) >= threshold ? 1 : 0));
  return {
    variant: 199,
    threshold,
    positiveRate: preds.length ? preds.reduce((a, b) => a + b, 0) / preds.length : 0,
    predictions: preds,
  };
}

export function featureImportanceVariant199(weights, topK = 9) {
  const entries = Object.entries(weights || {}).map(([k, v]) => [k, Math.abs(Number(v) || 0)]);
  entries.sort((a, b) => b[1] - a[1]);
  return { variant: 199, top: entries.slice(0, topK), topK };
}
