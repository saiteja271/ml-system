/**
 * ML System — Training Jobs & Pipeline Orchestration
 * Job lifecycle, resource estimates, DAG validation,
 * and step dependency resolution for ML pipelines.
 */

export const JOB_STATUSES = ["queued", "running", "succeeded", "failed", "cancelled"];

export function createTrainingJob({ modelType, datasetId, params, resources }) {
  return {
    id: `job_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    modelType: modelType || "classifier",
    datasetId,
    params: params || {},
    resources: resources || { cpu: 2, memoryGb: 4, gpu: 0 },
    status: "queued",
    progress: 0,
    logs: [],
    createdAt: new Date().toISOString(),
    startedAt: null,
    finishedAt: null,
  };
}

export function estimateTrainingCost(job, rates = { cpuHour: 0.04, gpuHour: 0.9, memoryGbHour: 0.005 }) {
  const hours = Number(job.params?.maxHours) || 1;
  const cpu = (job.resources?.cpu || 1) * hours * rates.cpuHour;
  const gpu = (job.resources?.gpu || 0) * hours * rates.gpuHour;
  const mem = (job.resources?.memoryGb || 1) * hours * rates.memoryGbHour;
  return { cpu, gpu, mem, total: Math.round((cpu + gpu + mem) * 1000) / 1000, hours };
}

export function advanceJob(job, progress, logLine) {
  const next = { ...job, progress: Math.min(100, progress) };
  if (job.status === "queued" && progress > 0) {
    next.status = "running";
    next.startedAt = new Date().toISOString();
  }
  if (logLine) next.logs = [...(job.logs || []), { at: new Date().toISOString(), message: logLine }];
  if (progress >= 100) {
    next.status = "succeeded";
    next.finishedAt = new Date().toISOString();
  }
  return next;
}

export function validatePipelineDAG(steps) {
  const ids = new Set(steps.map((s) => s.id));
  const errors = [];
  for (const s of steps) {
    for (const dep of s.dependsOn || []) {
      if (!ids.has(dep)) errors.push({ step: s.id, error: `missing dependency ${dep}` });
    }
  }
  // cycle check via DFS
  const visiting = new Set();
  const visited = new Set();
  const adj = Object.fromEntries(steps.map((s) => [s.id, s.dependsOn || []]));
  function dfs(n) {
    if (visiting.has(n)) return true;
    if (visited.has(n)) return false;
    visiting.add(n);
    for (const m of adj[n] || []) {
      if (dfs(m)) return true;
    }
    visiting.delete(n);
    visited.add(n);
    return false;
  }
  for (const id of ids) {
    if (dfs(id)) errors.push({ step: id, error: "cycle detected" });
  }
  return { ok: errors.length === 0, errors };
}

export function topologicalOrder(steps) {
  const result = [];
  const visited = new Set();
  const adj = Object.fromEntries(steps.map((s) => [s.id, s.dependsOn || []]));
  const byId = Object.fromEntries(steps.map((s) => [s.id, s]));
  function visit(n) {
    if (visited.has(n)) return;
    for (const d of adj[n] || []) visit(d);
    visited.add(n);
    if (byId[n]) result.push(byId[n]);
  }
  for (const s of steps) visit(s.id);
  return result;
}

export function resourcePlanVariant1(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 101000 ? 2 : 0;
  return { variant: 1, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 5100) };
}

export function resourcePlanVariant2(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 102000 ? 1 : 0;
  return { variant: 2, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 5200) };
}

export function resourcePlanVariant3(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 103000 ? 2 : 0;
  return { variant: 3, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 5300) };
}

export function resourcePlanVariant4(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 104000 ? 1 : 0;
  return { variant: 4, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 5400) };
}

export function resourcePlanVariant5(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 105000 ? 2 : 0;
  return { variant: 5, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 5500) };
}

export function resourcePlanVariant6(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 106000 ? 1 : 0;
  return { variant: 6, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 5600) };
}

export function resourcePlanVariant7(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 107000 ? 2 : 0;
  return { variant: 7, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 5700) };
}

export function resourcePlanVariant8(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 108000 ? 1 : 0;
  return { variant: 8, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 5800) };
}

export function resourcePlanVariant9(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 109000 ? 2 : 0;
  return { variant: 9, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 5900) };
}

export function resourcePlanVariant10(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 110000 ? 1 : 0;
  return { variant: 10, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 6000) };
}

export function resourcePlanVariant11(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 111000 ? 2 : 0;
  return { variant: 11, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 6100) };
}

export function resourcePlanVariant12(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 112000 ? 1 : 0;
  return { variant: 12, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 6200) };
}

export function resourcePlanVariant13(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 113000 ? 2 : 0;
  return { variant: 13, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 6300) };
}

export function resourcePlanVariant14(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 114000 ? 1 : 0;
  return { variant: 14, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 6400) };
}

export function resourcePlanVariant15(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 115000 ? 2 : 0;
  return { variant: 15, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 6500) };
}

export function resourcePlanVariant16(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 116000 ? 1 : 0;
  return { variant: 16, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 6600) };
}

export function resourcePlanVariant17(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 117000 ? 2 : 0;
  return { variant: 17, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 6700) };
}

export function resourcePlanVariant18(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 118000 ? 1 : 0;
  return { variant: 18, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 6800) };
}

export function resourcePlanVariant19(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 119000 ? 2 : 0;
  return { variant: 19, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 6900) };
}

export function resourcePlanVariant20(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 120000 ? 1 : 0;
  return { variant: 20, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 7000) };
}

export function resourcePlanVariant21(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 121000 ? 2 : 0;
  return { variant: 21, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 7100) };
}

export function resourcePlanVariant22(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 122000 ? 1 : 0;
  return { variant: 22, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 7200) };
}

export function resourcePlanVariant23(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 123000 ? 2 : 0;
  return { variant: 23, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 7300) };
}

export function resourcePlanVariant24(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 124000 ? 1 : 0;
  return { variant: 24, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 7400) };
}

export function resourcePlanVariant25(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 125000 ? 2 : 0;
  return { variant: 25, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 7500) };
}

export function resourcePlanVariant26(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 126000 ? 1 : 0;
  return { variant: 26, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 7600) };
}

export function resourcePlanVariant27(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 127000 ? 2 : 0;
  return { variant: 27, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 7700) };
}

export function resourcePlanVariant28(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 128000 ? 1 : 0;
  return { variant: 28, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 7800) };
}

export function resourcePlanVariant29(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 129000 ? 2 : 0;
  return { variant: 29, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 7900) };
}

export function resourcePlanVariant30(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 130000 ? 1 : 0;
  return { variant: 30, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 8000) };
}

export function resourcePlanVariant31(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 131000 ? 2 : 0;
  return { variant: 31, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 8100) };
}

export function resourcePlanVariant32(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 132000 ? 1 : 0;
  return { variant: 32, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 8200) };
}

export function resourcePlanVariant33(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 133000 ? 2 : 0;
  return { variant: 33, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 8300) };
}

export function resourcePlanVariant34(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 134000 ? 1 : 0;
  return { variant: 34, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 8400) };
}

export function resourcePlanVariant35(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 135000 ? 2 : 0;
  return { variant: 35, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 8500) };
}

export function resourcePlanVariant36(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 136000 ? 1 : 0;
  return { variant: 36, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 8600) };
}

export function resourcePlanVariant37(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 137000 ? 2 : 0;
  return { variant: 37, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 8700) };
}

export function resourcePlanVariant38(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 138000 ? 1 : 0;
  return { variant: 38, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 8800) };
}

export function resourcePlanVariant39(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 139000 ? 2 : 0;
  return { variant: 39, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 8900) };
}

export function resourcePlanVariant40(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 140000 ? 1 : 0;
  return { variant: 40, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 9000) };
}

export function resourcePlanVariant41(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 141000 ? 2 : 0;
  return { variant: 41, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 9100) };
}

export function resourcePlanVariant42(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 142000 ? 1 : 0;
  return { variant: 42, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 9200) };
}

export function resourcePlanVariant43(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 143000 ? 2 : 0;
  return { variant: 43, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 9300) };
}

export function resourcePlanVariant44(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 144000 ? 1 : 0;
  return { variant: 44, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 9400) };
}

export function resourcePlanVariant45(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 145000 ? 2 : 0;
  return { variant: 45, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 9500) };
}

export function resourcePlanVariant46(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 146000 ? 1 : 0;
  return { variant: 46, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 9600) };
}

export function resourcePlanVariant47(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 147000 ? 2 : 0;
  return { variant: 47, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 9700) };
}

export function resourcePlanVariant48(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 148000 ? 1 : 0;
  return { variant: 48, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 9800) };
}

export function resourcePlanVariant49(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 149000 ? 2 : 0;
  return { variant: 49, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 9900) };
}

export function resourcePlanVariant50(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 150000 ? 1 : 0;
  return { variant: 50, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 10000) };
}

export function resourcePlanVariant51(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 151000 ? 2 : 0;
  return { variant: 51, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 10100) };
}

export function resourcePlanVariant52(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 152000 ? 1 : 0;
  return { variant: 52, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 10200) };
}

export function resourcePlanVariant53(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 153000 ? 2 : 0;
  return { variant: 53, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 10300) };
}

export function resourcePlanVariant54(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 154000 ? 1 : 0;
  return { variant: 54, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 10400) };
}

export function resourcePlanVariant55(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 155000 ? 2 : 0;
  return { variant: 55, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 10500) };
}

export function resourcePlanVariant56(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 156000 ? 1 : 0;
  return { variant: 56, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 10600) };
}

export function resourcePlanVariant57(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 157000 ? 2 : 0;
  return { variant: 57, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 10700) };
}

export function resourcePlanVariant58(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 158000 ? 1 : 0;
  return { variant: 58, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 10800) };
}

export function resourcePlanVariant59(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 159000 ? 2 : 0;
  return { variant: 59, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 10900) };
}

export function resourcePlanVariant60(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 160000 ? 1 : 0;
  return { variant: 60, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 11000) };
}

export function resourcePlanVariant61(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 161000 ? 2 : 0;
  return { variant: 61, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 11100) };
}

export function resourcePlanVariant62(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 162000 ? 1 : 0;
  return { variant: 62, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 11200) };
}

export function resourcePlanVariant63(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 163000 ? 2 : 0;
  return { variant: 63, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 11300) };
}

export function resourcePlanVariant64(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 164000 ? 1 : 0;
  return { variant: 64, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 11400) };
}

export function resourcePlanVariant65(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 165000 ? 2 : 0;
  return { variant: 65, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 11500) };
}

export function resourcePlanVariant66(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 166000 ? 1 : 0;
  return { variant: 66, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 11600) };
}

export function resourcePlanVariant67(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 167000 ? 2 : 0;
  return { variant: 67, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 11700) };
}

export function resourcePlanVariant68(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 168000 ? 1 : 0;
  return { variant: 68, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 11800) };
}

export function resourcePlanVariant69(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 169000 ? 2 : 0;
  return { variant: 69, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 11900) };
}

export function resourcePlanVariant70(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 170000 ? 1 : 0;
  return { variant: 70, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 12000) };
}

export function resourcePlanVariant71(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 171000 ? 2 : 0;
  return { variant: 71, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 12100) };
}

export function resourcePlanVariant72(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 172000 ? 1 : 0;
  return { variant: 72, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 12200) };
}

export function resourcePlanVariant73(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 173000 ? 2 : 0;
  return { variant: 73, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 12300) };
}

export function resourcePlanVariant74(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 174000 ? 1 : 0;
  return { variant: 74, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 12400) };
}

export function resourcePlanVariant75(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 175000 ? 2 : 0;
  return { variant: 75, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 12500) };
}

export function resourcePlanVariant76(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 176000 ? 1 : 0;
  return { variant: 76, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 12600) };
}

export function resourcePlanVariant77(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 177000 ? 2 : 0;
  return { variant: 77, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 12700) };
}

export function resourcePlanVariant78(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 178000 ? 1 : 0;
  return { variant: 78, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 12800) };
}

export function resourcePlanVariant79(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 179000 ? 2 : 0;
  return { variant: 79, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 12900) };
}

export function resourcePlanVariant80(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 180000 ? 1 : 0;
  return { variant: 80, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 13000) };
}

export function resourcePlanVariant81(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 181000 ? 2 : 0;
  return { variant: 81, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 13100) };
}

export function resourcePlanVariant82(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 182000 ? 1 : 0;
  return { variant: 82, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 13200) };
}

export function resourcePlanVariant83(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 183000 ? 2 : 0;
  return { variant: 83, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 13300) };
}

export function resourcePlanVariant84(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 184000 ? 1 : 0;
  return { variant: 84, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 13400) };
}

export function resourcePlanVariant85(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 185000 ? 2 : 0;
  return { variant: 85, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 13500) };
}

export function resourcePlanVariant86(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 186000 ? 1 : 0;
  return { variant: 86, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 13600) };
}

export function resourcePlanVariant87(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 187000 ? 2 : 0;
  return { variant: 87, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 13700) };
}

export function resourcePlanVariant88(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 188000 ? 1 : 0;
  return { variant: 88, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 13800) };
}

export function resourcePlanVariant89(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 189000 ? 2 : 0;
  return { variant: 89, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 13900) };
}

export function resourcePlanVariant90(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 190000 ? 1 : 0;
  return { variant: 90, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 14000) };
}

export function resourcePlanVariant91(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 191000 ? 2 : 0;
  return { variant: 91, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 14100) };
}

export function resourcePlanVariant92(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 192000 ? 1 : 0;
  return { variant: 92, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 14200) };
}

export function resourcePlanVariant93(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 193000 ? 2 : 0;
  return { variant: 93, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 14300) };
}

export function resourcePlanVariant94(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 194000 ? 1 : 0;
  return { variant: 94, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 14400) };
}

export function resourcePlanVariant95(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 195000 ? 2 : 0;
  return { variant: 95, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 14500) };
}

export function resourcePlanVariant96(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 196000 ? 1 : 0;
  return { variant: 96, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 14600) };
}

export function resourcePlanVariant97(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 197000 ? 2 : 0;
  return { variant: 97, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 14700) };
}

export function resourcePlanVariant98(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 198000 ? 1 : 0;
  return { variant: 98, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 14800) };
}

export function resourcePlanVariant99(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 199000 ? 2 : 0;
  return { variant: 99, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 14900) };
}

export function resourcePlanVariant100(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 200000 ? 1 : 0;
  return { variant: 100, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 15000) };
}

export function resourcePlanVariant101(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 201000 ? 2 : 0;
  return { variant: 101, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 15100) };
}

export function resourcePlanVariant102(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 202000 ? 1 : 0;
  return { variant: 102, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 15200) };
}

export function resourcePlanVariant103(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 203000 ? 2 : 0;
  return { variant: 103, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 15300) };
}

export function resourcePlanVariant104(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 204000 ? 1 : 0;
  return { variant: 104, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 15400) };
}

export function resourcePlanVariant105(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 205000 ? 2 : 0;
  return { variant: 105, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 15500) };
}

export function resourcePlanVariant106(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 206000 ? 1 : 0;
  return { variant: 106, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 15600) };
}

export function resourcePlanVariant107(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 207000 ? 2 : 0;
  return { variant: 107, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 15700) };
}

export function resourcePlanVariant108(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 208000 ? 1 : 0;
  return { variant: 108, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 15800) };
}

export function resourcePlanVariant109(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 209000 ? 2 : 0;
  return { variant: 109, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 15900) };
}

export function resourcePlanVariant110(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 210000 ? 1 : 0;
  return { variant: 110, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 16000) };
}

export function resourcePlanVariant111(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 211000 ? 2 : 0;
  return { variant: 111, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 16100) };
}

export function resourcePlanVariant112(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 212000 ? 1 : 0;
  return { variant: 112, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 16200) };
}

export function resourcePlanVariant113(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 213000 ? 2 : 0;
  return { variant: 113, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 16300) };
}

export function resourcePlanVariant114(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 214000 ? 1 : 0;
  return { variant: 114, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 16400) };
}

export function resourcePlanVariant115(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 215000 ? 2 : 0;
  return { variant: 115, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 16500) };
}

export function resourcePlanVariant116(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 216000 ? 1 : 0;
  return { variant: 116, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 16600) };
}

export function resourcePlanVariant117(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 217000 ? 2 : 0;
  return { variant: 117, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 16700) };
}

export function resourcePlanVariant118(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 218000 ? 1 : 0;
  return { variant: 118, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 16800) };
}

export function resourcePlanVariant119(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 219000 ? 2 : 0;
  return { variant: 119, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 16900) };
}

export function resourcePlanVariant120(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 220000 ? 1 : 0;
  return { variant: 120, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 17000) };
}

export function resourcePlanVariant121(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 221000 ? 2 : 0;
  return { variant: 121, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 17100) };
}

export function resourcePlanVariant122(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 4);
  const gpu = modelType.includes("deep") || rows > 222000 ? 1 : 0;
  return { variant: 122, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 17200) };
}

export function resourcePlanVariant123(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 5);
  const gpu = modelType.includes("deep") || rows > 223000 ? 2 : 0;
  return { variant: 123, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 17300) };
}

export function resourcePlanVariant124(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 6);
  const gpu = modelType.includes("deep") || rows > 224000 ? 1 : 0;
  return { variant: 124, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 17400) };
}

export function resourcePlanVariant125(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 7);
  const gpu = modelType.includes("deep") || rows > 225000 ? 2 : 0;
  return { variant: 125, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 17500) };
}

export function resourcePlanVariant126(rows, features, modelType = "classifier") {
  const baseCpu = 3;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 8);
  const gpu = modelType.includes("deep") || rows > 226000 ? 1 : 0;
  return { variant: 126, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 17600) };
}

export function resourcePlanVariant127(rows, features, modelType = "classifier") {
  const baseCpu = 4;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 9);
  const gpu = modelType.includes("deep") || rows > 227000 ? 2 : 0;
  return { variant: 127, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 17700) };
}

export function resourcePlanVariant128(rows, features, modelType = "classifier") {
  const baseCpu = 1;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 2);
  const gpu = modelType.includes("deep") || rows > 228000 ? 1 : 0;
  return { variant: 128, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 17800) };
}

export function resourcePlanVariant129(rows, features, modelType = "classifier") {
  const baseCpu = 2;
  const mem = Math.ceil((rows * features * 8) / (1024 * 1024) + 3);
  const gpu = modelType.includes("deep") || rows > 229000 ? 2 : 0;
  return { variant: 129, cpu: baseCpu, memoryGb: mem, gpu, estimatedMinutes: Math.ceil(rows / 17900) };
}
