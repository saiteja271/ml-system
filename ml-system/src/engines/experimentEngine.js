/**
 * ML System — Experiment Tracking Engine
 * Runs, parameters, metrics logging, and comparison tables
 * for iterative model development.
 */

export function createExperiment(name, projectId) {
  return {
    id: `exp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    name: name || "experiment",
    projectId: projectId || null,
    runs: [],
    createdAt: new Date().toISOString(),
  };
}

export function startRun(experiment, params = {}) {
  const run = {
    id: `run_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    experimentId: experiment.id,
    status: "running",
    params,
    metrics: {},
    artifacts: [],
    startedAt: new Date().toISOString(),
    endedAt: null,
  };
  return run;
}

export function logMetric(run, key, value, step = 0) {
  const metrics = { ...(run.metrics || {}) };
  if (!metrics[key]) metrics[key] = [];
  metrics[key].push({ step, value: Number(value), at: new Date().toISOString() });
  return { ...run, metrics };
}

export function finishRun(run, status = "completed") {
  return { ...run, status, endedAt: new Date().toISOString() };
}

export function bestRun(runs, metric = "accuracy", higherIsBetter = true) {
  const completed = runs.filter((r) => r.status === "completed");
  if (!completed.length) return null;
  return completed.reduce((best, r) => {
    const series = r.metrics?.[metric] || [];
    const last = series.length ? series[series.length - 1].value : -Infinity;
    const bestSeries = best.metrics?.[metric] || [];
    const bestLast = bestSeries.length ? bestSeries[bestSeries.length - 1].value : -Infinity;
    if (higherIsBetter) return last > bestLast ? r : best;
    return last < bestLast ? r : best;
  });
}

export function runsToTable(runs, metricKeys) {
  return runs.map((r) => {
    const row = { id: r.id, status: r.status, ...r.params };
    for (const k of metricKeys || Object.keys(r.metrics || {})) {
      const series = r.metrics?.[k] || [];
      row[k] = series.length ? series[series.length - 1].value : null;
    }
    return row;
  });
}

export function earlyStopVariant1(metricSeries, patience = 4, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 1 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 1 };
}

export function earlyStopVariant2(metricSeries, patience = 5, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 2 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 2 };
}

export function earlyStopVariant3(metricSeries, patience = 6, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 3 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 3 };
}

export function earlyStopVariant4(metricSeries, patience = 7, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 4 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 4 };
}

export function earlyStopVariant5(metricSeries, patience = 8, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 5 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 5 };
}

export function earlyStopVariant6(metricSeries, patience = 9, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 6 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 6 };
}

export function earlyStopVariant7(metricSeries, patience = 10, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 7 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 7 };
}

export function earlyStopVariant8(metricSeries, patience = 11, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 8 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 8 };
}

export function earlyStopVariant9(metricSeries, patience = 12, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 9 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 9 };
}

export function earlyStopVariant10(metricSeries, patience = 3, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 10 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 10 };
}

export function earlyStopVariant11(metricSeries, patience = 4, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 11 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 11 };
}

export function earlyStopVariant12(metricSeries, patience = 5, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 12 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 12 };
}

export function earlyStopVariant13(metricSeries, patience = 6, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 13 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 13 };
}

export function earlyStopVariant14(metricSeries, patience = 7, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 14 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 14 };
}

export function earlyStopVariant15(metricSeries, patience = 8, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 15 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 15 };
}

export function earlyStopVariant16(metricSeries, patience = 9, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 16 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 16 };
}

export function earlyStopVariant17(metricSeries, patience = 10, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 17 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 17 };
}

export function earlyStopVariant18(metricSeries, patience = 11, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 18 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 18 };
}

export function earlyStopVariant19(metricSeries, patience = 12, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 19 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 19 };
}

export function earlyStopVariant20(metricSeries, patience = 3, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 20 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 20 };
}

export function earlyStopVariant21(metricSeries, patience = 4, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 21 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 21 };
}

export function earlyStopVariant22(metricSeries, patience = 5, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 22 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 22 };
}

export function earlyStopVariant23(metricSeries, patience = 6, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 23 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 23 };
}

export function earlyStopVariant24(metricSeries, patience = 7, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 24 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 24 };
}

export function earlyStopVariant25(metricSeries, patience = 8, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 25 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 25 };
}

export function earlyStopVariant26(metricSeries, patience = 9, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 26 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 26 };
}

export function earlyStopVariant27(metricSeries, patience = 10, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 27 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 27 };
}

export function earlyStopVariant28(metricSeries, patience = 11, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 28 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 28 };
}

export function earlyStopVariant29(metricSeries, patience = 12, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 29 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 29 };
}

export function earlyStopVariant30(metricSeries, patience = 3, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 30 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 30 };
}

export function earlyStopVariant31(metricSeries, patience = 4, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 31 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 31 };
}

export function earlyStopVariant32(metricSeries, patience = 5, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 32 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 32 };
}

export function earlyStopVariant33(metricSeries, patience = 6, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 33 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 33 };
}

export function earlyStopVariant34(metricSeries, patience = 7, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 34 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 34 };
}

export function earlyStopVariant35(metricSeries, patience = 8, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 35 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 35 };
}

export function earlyStopVariant36(metricSeries, patience = 9, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 36 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 36 };
}

export function earlyStopVariant37(metricSeries, patience = 10, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 37 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 37 };
}

export function earlyStopVariant38(metricSeries, patience = 11, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 38 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 38 };
}

export function earlyStopVariant39(metricSeries, patience = 12, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 39 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 39 };
}

export function earlyStopVariant40(metricSeries, patience = 3, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 40 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 40 };
}

export function earlyStopVariant41(metricSeries, patience = 4, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 41 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 41 };
}

export function earlyStopVariant42(metricSeries, patience = 5, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 42 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 42 };
}

export function earlyStopVariant43(metricSeries, patience = 6, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 43 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 43 };
}

export function earlyStopVariant44(metricSeries, patience = 7, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 44 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 44 };
}

export function earlyStopVariant45(metricSeries, patience = 8, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 45 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 45 };
}

export function earlyStopVariant46(metricSeries, patience = 9, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 46 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 46 };
}

export function earlyStopVariant47(metricSeries, patience = 10, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 47 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 47 };
}

export function earlyStopVariant48(metricSeries, patience = 11, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 48 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 48 };
}

export function earlyStopVariant49(metricSeries, patience = 12, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 49 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 49 };
}

export function earlyStopVariant50(metricSeries, patience = 3, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 50 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 50 };
}

export function earlyStopVariant51(metricSeries, patience = 4, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 51 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 51 };
}

export function earlyStopVariant52(metricSeries, patience = 5, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 52 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 52 };
}

export function earlyStopVariant53(metricSeries, patience = 6, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 53 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 53 };
}

export function earlyStopVariant54(metricSeries, patience = 7, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 54 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 54 };
}

export function earlyStopVariant55(metricSeries, patience = 8, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 55 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 55 };
}

export function earlyStopVariant56(metricSeries, patience = 9, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 56 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 56 };
}

export function earlyStopVariant57(metricSeries, patience = 10, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 57 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 57 };
}

export function earlyStopVariant58(metricSeries, patience = 11, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 58 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 58 };
}

export function earlyStopVariant59(metricSeries, patience = 12, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 59 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 59 };
}

export function earlyStopVariant60(metricSeries, patience = 3, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 60 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 60 };
}

export function earlyStopVariant61(metricSeries, patience = 4, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 61 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 61 };
}

export function earlyStopVariant62(metricSeries, patience = 5, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 62 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 62 };
}

export function earlyStopVariant63(metricSeries, patience = 6, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 63 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 63 };
}

export function earlyStopVariant64(metricSeries, patience = 7, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 64 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 64 };
}

export function earlyStopVariant65(metricSeries, patience = 8, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 65 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 65 };
}

export function earlyStopVariant66(metricSeries, patience = 9, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 66 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 66 };
}

export function earlyStopVariant67(metricSeries, patience = 10, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 67 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 67 };
}

export function earlyStopVariant68(metricSeries, patience = 11, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 68 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 68 };
}

export function earlyStopVariant69(metricSeries, patience = 12, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 69 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 69 };
}

export function earlyStopVariant70(metricSeries, patience = 3, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 70 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 70 };
}

export function earlyStopVariant71(metricSeries, patience = 4, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 71 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 71 };
}

export function earlyStopVariant72(metricSeries, patience = 5, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 72 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 72 };
}

export function earlyStopVariant73(metricSeries, patience = 6, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 73 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 73 };
}

export function earlyStopVariant74(metricSeries, patience = 7, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 74 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 74 };
}

export function earlyStopVariant75(metricSeries, patience = 8, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 75 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 75 };
}

export function earlyStopVariant76(metricSeries, patience = 9, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 76 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 76 };
}

export function earlyStopVariant77(metricSeries, patience = 10, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 77 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 77 };
}

export function earlyStopVariant78(metricSeries, patience = 11, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 78 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 78 };
}

export function earlyStopVariant79(metricSeries, patience = 12, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 79 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 79 };
}

export function earlyStopVariant80(metricSeries, patience = 3, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 80 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 80 };
}

export function earlyStopVariant81(metricSeries, patience = 4, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 81 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 81 };
}

export function earlyStopVariant82(metricSeries, patience = 5, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 82 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 82 };
}

export function earlyStopVariant83(metricSeries, patience = 6, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 83 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 83 };
}

export function earlyStopVariant84(metricSeries, patience = 7, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 84 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 84 };
}

export function earlyStopVariant85(metricSeries, patience = 8, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 85 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 85 };
}

export function earlyStopVariant86(metricSeries, patience = 9, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 86 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 86 };
}

export function earlyStopVariant87(metricSeries, patience = 10, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 87 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 87 };
}

export function earlyStopVariant88(metricSeries, patience = 11, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 88 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 88 };
}

export function earlyStopVariant89(metricSeries, patience = 12, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 89 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 89 };
}

export function earlyStopVariant90(metricSeries, patience = 3, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 90 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 90 };
}

export function earlyStopVariant91(metricSeries, patience = 4, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 91 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 91 };
}

export function earlyStopVariant92(metricSeries, patience = 5, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 92 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 92 };
}

export function earlyStopVariant93(metricSeries, patience = 6, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 93 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 93 };
}

export function earlyStopVariant94(metricSeries, patience = 7, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 94 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 94 };
}

export function earlyStopVariant95(metricSeries, patience = 8, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 95 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 95 };
}

export function earlyStopVariant96(metricSeries, patience = 9, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 96 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 96 };
}

export function earlyStopVariant97(metricSeries, patience = 10, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 97 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 97 };
}

export function earlyStopVariant98(metricSeries, patience = 11, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 98 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 98 };
}

export function earlyStopVariant99(metricSeries, patience = 12, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 99 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 99 };
}

export function earlyStopVariant100(metricSeries, patience = 3, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 100 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 100 };
}

export function earlyStopVariant101(metricSeries, patience = 4, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 101 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 101 };
}

export function earlyStopVariant102(metricSeries, patience = 5, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 102 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 102 };
}

export function earlyStopVariant103(metricSeries, patience = 6, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 103 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 103 };
}

export function earlyStopVariant104(metricSeries, patience = 7, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 104 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 104 };
}

export function earlyStopVariant105(metricSeries, patience = 8, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 105 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 105 };
}

export function earlyStopVariant106(metricSeries, patience = 9, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 106 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 106 };
}

export function earlyStopVariant107(metricSeries, patience = 10, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 107 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 107 };
}

export function earlyStopVariant108(metricSeries, patience = 11, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 108 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 108 };
}

export function earlyStopVariant109(metricSeries, patience = 12, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 109 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 109 };
}

export function earlyStopVariant110(metricSeries, patience = 3, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 110 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 110 };
}

export function earlyStopVariant111(metricSeries, patience = 4, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 111 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 111 };
}

export function earlyStopVariant112(metricSeries, patience = 5, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 112 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 112 };
}

export function earlyStopVariant113(metricSeries, patience = 6, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 113 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 113 };
}

export function earlyStopVariant114(metricSeries, patience = 7, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 114 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 114 };
}

export function earlyStopVariant115(metricSeries, patience = 8, minDelta = 0.001) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 115 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 115 };
}

export function earlyStopVariant116(metricSeries, patience = 9, minDelta = 0.002) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 116 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 116 };
}

export function earlyStopVariant117(metricSeries, patience = 10, minDelta = 0.003) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 117 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 117 };
}

export function earlyStopVariant118(metricSeries, patience = 11, minDelta = 0.004) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 118 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 118 };
}

export function earlyStopVariant119(metricSeries, patience = 12, minDelta = 0.005) {
  if (!metricSeries || metricSeries.length < patience + 1) return { stop: false, variant: 119 };
  const recent = metricSeries.slice(-patience - 1);
  const best = Math.max(...recent.map((x) => x.value));
  const last = recent[recent.length - 1].value;
  const improved = last > best - minDelta;
  return { stop: !improved && recent.length > patience, best, last, variant: 119 };
}
