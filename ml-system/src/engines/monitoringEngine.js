/**
 * ML System — Model Monitoring & Drift Detection
 * Prediction logging, data drift stats, performance monitors,
 * and alert rule evaluation.
 */

export function psi(expected, actual, buckets = 10) {
  // Population Stability Index between two numeric distributions
  const all = [...expected, ...actual].filter((x) => Number.isFinite(Number(x))).map(Number);
  if (all.length < 2) return 0;
  const min = Math.min(...all);
  const max = Math.max(...all);
  const width = (max - min) / buckets || 1;
  const hist = (arr) => {
    const h = Array(buckets).fill(0);
    for (const v of arr) {
      let idx = Math.floor((Number(v) - min) / width);
      if (idx >= buckets) idx = buckets - 1;
      if (idx < 0) idx = 0;
      h[idx]++;
    }
    const n = arr.length || 1;
    return h.map((c) => Math.max(c / n, 1e-6));
  };
  const e = hist(expected);
  const a = hist(actual);
  let score = 0;
  for (let i = 0; i < buckets; i++) {
    score += (a[i] - e[i]) * Math.log(a[i] / e[i]);
  }
  return Math.round(score * 10000) / 10000;
}

export function ksStatistic(a, b) {
  const A = [...a].map(Number).filter(Number.isFinite).sort((x, y) => x - y);
  const B = [...b].map(Number).filter(Number.isFinite).sort((x, y) => x - y);
  if (!A.length || !B.length) return 0;
  const all = [...new Set([...A, ...B])].sort((x, y) => x - y);
  let i = 0, j = 0, maxD = 0;
  for (const v of all) {
    while (i < A.length && A[i] <= v) i++;
    while (j < B.length && B[j] <= v) j++;
    const d = Math.abs(i / A.length - j / B.length);
    if (d > maxD) maxD = d;
  }
  return Math.round(maxD * 10000) / 10000;
}

export function classificationReport(yTrue, yPred, labels) {
  const labs = labels || [...new Set([...yTrue, ...yPred])];
  const report = {};
  for (const lab of labs) {
    let tp = 0, fp = 0, fn = 0;
    for (let i = 0; i < yTrue.length; i++) {
      if (yPred[i] === lab && yTrue[i] === lab) tp++;
      else if (yPred[i] === lab && yTrue[i] !== lab) fp++;
      else if (yPred[i] !== lab && yTrue[i] === lab) fn++;
    }
    const precision = tp + fp ? tp / (tp + fp) : 0;
    const recall = tp + fn ? tp / (tp + fn) : 0;
    const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
    report[lab] = {
      precision: Math.round(precision * 1000) / 1000,
      recall: Math.round(recall * 1000) / 1000,
      f1: Math.round(f1 * 1000) / 1000,
      support: tp + fn,
    };
  }
  return report;
}

export function evaluateAlertRules(rules, context) {
  const fired = [];
  for (const rule of rules) {
    const val = context[rule.metric];
    if (val == null) continue;
    let hit = false;
    if (rule.op === "gt" && val > rule.threshold) hit = true;
    if (rule.op === "lt" && val < rule.threshold) hit = true;
    if (rule.op === "gte" && val >= rule.threshold) hit = true;
    if (rule.op === "lte" && val <= rule.threshold) hit = true;
    if (hit) fired.push({ ...rule, value: val, at: new Date().toISOString() });
  }
  return fired;
}

export function driftThresholdVariant1(psiScore, warn = 0.12000000000000001, alert = 0.28) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 1, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant2(psiScore, warn = 0.14, alert = 0.31) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 2, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant3(psiScore, warn = 0.16, alert = 0.33999999999999997) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 3, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant4(psiScore, warn = 0.18, alert = 0.37) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 4, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant5(psiScore, warn = 0.2, alert = 0.4) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 5, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant6(psiScore, warn = 0.22, alert = 0.43) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 6, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant7(psiScore, warn = 0.24000000000000002, alert = 0.45999999999999996) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 7, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant8(psiScore, warn = 0.26, alert = 0.49) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 8, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant9(psiScore, warn = 0.28, alert = 0.52) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 9, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant10(psiScore, warn = 0.1, alert = 0.25) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 10, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant11(psiScore, warn = 0.12000000000000001, alert = 0.28) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 11, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant12(psiScore, warn = 0.14, alert = 0.31) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 12, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant13(psiScore, warn = 0.16, alert = 0.33999999999999997) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 13, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant14(psiScore, warn = 0.18, alert = 0.37) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 14, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant15(psiScore, warn = 0.2, alert = 0.4) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 15, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant16(psiScore, warn = 0.22, alert = 0.43) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 16, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant17(psiScore, warn = 0.24000000000000002, alert = 0.45999999999999996) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 17, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant18(psiScore, warn = 0.26, alert = 0.49) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 18, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant19(psiScore, warn = 0.28, alert = 0.52) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 19, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant20(psiScore, warn = 0.1, alert = 0.25) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 20, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant21(psiScore, warn = 0.12000000000000001, alert = 0.28) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 21, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant22(psiScore, warn = 0.14, alert = 0.31) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 22, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant23(psiScore, warn = 0.16, alert = 0.33999999999999997) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 23, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant24(psiScore, warn = 0.18, alert = 0.37) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 24, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant25(psiScore, warn = 0.2, alert = 0.4) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 25, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant26(psiScore, warn = 0.22, alert = 0.43) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 26, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant27(psiScore, warn = 0.24000000000000002, alert = 0.45999999999999996) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 27, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant28(psiScore, warn = 0.26, alert = 0.49) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 28, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant29(psiScore, warn = 0.28, alert = 0.52) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 29, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant30(psiScore, warn = 0.1, alert = 0.25) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 30, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant31(psiScore, warn = 0.12000000000000001, alert = 0.28) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 31, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant32(psiScore, warn = 0.14, alert = 0.31) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 32, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant33(psiScore, warn = 0.16, alert = 0.33999999999999997) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 33, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant34(psiScore, warn = 0.18, alert = 0.37) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 34, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant35(psiScore, warn = 0.2, alert = 0.4) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 35, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant36(psiScore, warn = 0.22, alert = 0.43) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 36, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant37(psiScore, warn = 0.24000000000000002, alert = 0.45999999999999996) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 37, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant38(psiScore, warn = 0.26, alert = 0.49) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 38, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant39(psiScore, warn = 0.28, alert = 0.52) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 39, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant40(psiScore, warn = 0.1, alert = 0.25) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 40, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant41(psiScore, warn = 0.12000000000000001, alert = 0.28) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 41, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant42(psiScore, warn = 0.14, alert = 0.31) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 42, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant43(psiScore, warn = 0.16, alert = 0.33999999999999997) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 43, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant44(psiScore, warn = 0.18, alert = 0.37) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 44, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant45(psiScore, warn = 0.2, alert = 0.4) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 45, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant46(psiScore, warn = 0.22, alert = 0.43) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 46, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant47(psiScore, warn = 0.24000000000000002, alert = 0.45999999999999996) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 47, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant48(psiScore, warn = 0.26, alert = 0.49) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 48, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant49(psiScore, warn = 0.28, alert = 0.52) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 49, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant50(psiScore, warn = 0.1, alert = 0.25) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 50, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant51(psiScore, warn = 0.12000000000000001, alert = 0.28) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 51, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant52(psiScore, warn = 0.14, alert = 0.31) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 52, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant53(psiScore, warn = 0.16, alert = 0.33999999999999997) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 53, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant54(psiScore, warn = 0.18, alert = 0.37) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 54, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant55(psiScore, warn = 0.2, alert = 0.4) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 55, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant56(psiScore, warn = 0.22, alert = 0.43) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 56, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant57(psiScore, warn = 0.24000000000000002, alert = 0.45999999999999996) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 57, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant58(psiScore, warn = 0.26, alert = 0.49) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 58, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant59(psiScore, warn = 0.28, alert = 0.52) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 59, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant60(psiScore, warn = 0.1, alert = 0.25) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 60, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant61(psiScore, warn = 0.12000000000000001, alert = 0.28) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 61, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant62(psiScore, warn = 0.14, alert = 0.31) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 62, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant63(psiScore, warn = 0.16, alert = 0.33999999999999997) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 63, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant64(psiScore, warn = 0.18, alert = 0.37) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 64, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant65(psiScore, warn = 0.2, alert = 0.4) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 65, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant66(psiScore, warn = 0.22, alert = 0.43) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 66, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant67(psiScore, warn = 0.24000000000000002, alert = 0.45999999999999996) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 67, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant68(psiScore, warn = 0.26, alert = 0.49) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 68, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant69(psiScore, warn = 0.28, alert = 0.52) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 69, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant70(psiScore, warn = 0.1, alert = 0.25) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 70, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant71(psiScore, warn = 0.12000000000000001, alert = 0.28) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 71, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant72(psiScore, warn = 0.14, alert = 0.31) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 72, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant73(psiScore, warn = 0.16, alert = 0.33999999999999997) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 73, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant74(psiScore, warn = 0.18, alert = 0.37) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 74, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant75(psiScore, warn = 0.2, alert = 0.4) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 75, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant76(psiScore, warn = 0.22, alert = 0.43) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 76, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant77(psiScore, warn = 0.24000000000000002, alert = 0.45999999999999996) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 77, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant78(psiScore, warn = 0.26, alert = 0.49) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 78, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant79(psiScore, warn = 0.28, alert = 0.52) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 79, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant80(psiScore, warn = 0.1, alert = 0.25) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 80, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant81(psiScore, warn = 0.12000000000000001, alert = 0.28) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 81, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant82(psiScore, warn = 0.14, alert = 0.31) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 82, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant83(psiScore, warn = 0.16, alert = 0.33999999999999997) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 83, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant84(psiScore, warn = 0.18, alert = 0.37) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 84, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant85(psiScore, warn = 0.2, alert = 0.4) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 85, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant86(psiScore, warn = 0.22, alert = 0.43) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 86, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant87(psiScore, warn = 0.24000000000000002, alert = 0.45999999999999996) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 87, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant88(psiScore, warn = 0.26, alert = 0.49) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 88, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant89(psiScore, warn = 0.28, alert = 0.52) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 89, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant90(psiScore, warn = 0.1, alert = 0.25) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 90, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant91(psiScore, warn = 0.12000000000000001, alert = 0.28) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 91, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant92(psiScore, warn = 0.14, alert = 0.31) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 92, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant93(psiScore, warn = 0.16, alert = 0.33999999999999997) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 93, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant94(psiScore, warn = 0.18, alert = 0.37) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 94, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant95(psiScore, warn = 0.2, alert = 0.4) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 95, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant96(psiScore, warn = 0.22, alert = 0.43) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 96, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant97(psiScore, warn = 0.24000000000000002, alert = 0.45999999999999996) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 97, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant98(psiScore, warn = 0.26, alert = 0.49) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 98, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant99(psiScore, warn = 0.28, alert = 0.52) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 99, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant100(psiScore, warn = 0.1, alert = 0.25) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 100, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant101(psiScore, warn = 0.12000000000000001, alert = 0.28) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 101, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant102(psiScore, warn = 0.14, alert = 0.31) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 102, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant103(psiScore, warn = 0.16, alert = 0.33999999999999997) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 103, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant104(psiScore, warn = 0.18, alert = 0.37) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 104, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant105(psiScore, warn = 0.2, alert = 0.4) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 105, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant106(psiScore, warn = 0.22, alert = 0.43) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 106, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant107(psiScore, warn = 0.24000000000000002, alert = 0.45999999999999996) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 107, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant108(psiScore, warn = 0.26, alert = 0.49) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 108, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant109(psiScore, warn = 0.28, alert = 0.52) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 109, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant110(psiScore, warn = 0.1, alert = 0.25) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 110, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant111(psiScore, warn = 0.12000000000000001, alert = 0.28) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 111, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant112(psiScore, warn = 0.14, alert = 0.31) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 112, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant113(psiScore, warn = 0.16, alert = 0.33999999999999997) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 113, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant114(psiScore, warn = 0.18, alert = 0.37) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 114, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant115(psiScore, warn = 0.2, alert = 0.4) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 115, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant116(psiScore, warn = 0.22, alert = 0.43) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 116, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant117(psiScore, warn = 0.24000000000000002, alert = 0.45999999999999996) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 117, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant118(psiScore, warn = 0.26, alert = 0.49) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 118, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant119(psiScore, warn = 0.28, alert = 0.52) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 119, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant120(psiScore, warn = 0.1, alert = 0.25) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 120, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant121(psiScore, warn = 0.12000000000000001, alert = 0.28) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 121, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant122(psiScore, warn = 0.14, alert = 0.31) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 122, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant123(psiScore, warn = 0.16, alert = 0.33999999999999997) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 123, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant124(psiScore, warn = 0.18, alert = 0.37) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 124, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant125(psiScore, warn = 0.2, alert = 0.4) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 125, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant126(psiScore, warn = 0.22, alert = 0.43) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 126, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant127(psiScore, warn = 0.24000000000000002, alert = 0.45999999999999996) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 127, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant128(psiScore, warn = 0.26, alert = 0.49) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 128, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant129(psiScore, warn = 0.28, alert = 0.52) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 129, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant130(psiScore, warn = 0.1, alert = 0.25) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 130, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant131(psiScore, warn = 0.12000000000000001, alert = 0.28) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 131, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant132(psiScore, warn = 0.14, alert = 0.31) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 132, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant133(psiScore, warn = 0.16, alert = 0.33999999999999997) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 133, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant134(psiScore, warn = 0.18, alert = 0.37) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 134, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant135(psiScore, warn = 0.2, alert = 0.4) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 135, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant136(psiScore, warn = 0.22, alert = 0.43) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 136, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant137(psiScore, warn = 0.24000000000000002, alert = 0.45999999999999996) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 137, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant138(psiScore, warn = 0.26, alert = 0.49) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 138, psi: psiScore, level, warn, alert };
}

export function driftThresholdVariant139(psiScore, warn = 0.28, alert = 0.52) {
  let level = "ok";
  if (psiScore >= alert) level = "alert";
  else if (psiScore >= warn) level = "warn";
  return { variant: 139, psi: psiScore, level, warn, alert };
}
