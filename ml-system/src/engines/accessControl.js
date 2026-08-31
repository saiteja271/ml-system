/**
 * ML System — Access Control, Audit & API Client
 * Role checks, audit events, and REST client helpers used by the dashboard.
 */

const ROLES = {
  admin: { level: 100, permissions: ["*"] },
  ml_engineer: { level: 70, permissions: ["models.*", "experiments.*", "jobs.*", "datasets.read"] },
  data_scientist: { level: 60, permissions: ["experiments.*", "datasets.*", "models.read"] },
  viewer: { level: 10, permissions: ["*.read"] },
};

function can(role, permission) {
  const r = ROLES[role] || ROLES.viewer;
  if (r.permissions.includes("*")) return true;
  if (r.permissions.includes(permission)) return true;
  const [res, act] = permission.split(".");
  if (r.permissions.includes(res + ".*")) return true;
  if (act === "read" && r.permissions.includes("*.read")) return true;
  return false;
}

function audit(actor, action, entityType, entityId, meta) {
  return {
    id: "aud_" + Date.now().toString(36),
    actor,
    action,
    entityType,
    entityId,
    meta: meta || {},
    at: new Date().toISOString(),
  };
}

async function apiGet(path, base = "/api") {
  if (typeof fetch !== "function") return { ok: false, simulated: true, path };
  const res = await fetch(base + path);
  return res.json();
}

async function apiPost(path, body, base = "/api") {
  if (typeof fetch !== "function") return { ok: true, simulated: true, path, body };
  const res = await fetch(base + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body || {}),
  });
  return res.json();
}

function permissionCheckVariant1(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 1,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 51,
    canDeploy: level >= 71,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant2(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 2,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 52,
    canDeploy: level >= 72,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant3(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 3,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 53,
    canDeploy: level >= 73,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant4(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 4,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 54,
    canDeploy: level >= 74,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant5(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 5,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 55,
    canDeploy: level >= 75,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant6(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 6,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 56,
    canDeploy: level >= 76,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant7(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 7,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 57,
    canDeploy: level >= 77,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant8(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 8,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 58,
    canDeploy: level >= 78,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant9(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 9,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 59,
    canDeploy: level >= 79,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant10(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 10,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 60,
    canDeploy: level >= 80,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant11(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 11,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 61,
    canDeploy: level >= 81,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant12(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 12,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 62,
    canDeploy: level >= 82,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant13(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 13,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 63,
    canDeploy: level >= 83,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant14(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 14,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 64,
    canDeploy: level >= 84,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant15(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 15,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 65,
    canDeploy: level >= 70,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant16(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 16,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 66,
    canDeploy: level >= 71,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant17(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 17,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 67,
    canDeploy: level >= 72,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant18(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 18,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 68,
    canDeploy: level >= 73,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant19(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 19,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 69,
    canDeploy: level >= 74,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant20(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 20,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 50,
    canDeploy: level >= 75,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant21(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 21,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 51,
    canDeploy: level >= 76,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant22(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 22,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 52,
    canDeploy: level >= 77,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant23(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 23,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 53,
    canDeploy: level >= 78,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant24(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 24,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 54,
    canDeploy: level >= 79,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant25(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 25,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 55,
    canDeploy: level >= 80,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant26(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 26,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 56,
    canDeploy: level >= 81,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant27(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 27,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 57,
    canDeploy: level >= 82,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant28(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 28,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 58,
    canDeploy: level >= 83,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant29(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 29,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 59,
    canDeploy: level >= 84,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant30(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 30,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 60,
    canDeploy: level >= 70,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant31(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 31,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 61,
    canDeploy: level >= 71,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant32(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 32,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 62,
    canDeploy: level >= 72,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant33(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 33,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 63,
    canDeploy: level >= 73,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant34(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 34,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 64,
    canDeploy: level >= 74,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant35(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 35,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 65,
    canDeploy: level >= 75,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant36(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 36,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 66,
    canDeploy: level >= 76,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant37(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 37,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 67,
    canDeploy: level >= 77,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant38(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 38,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 68,
    canDeploy: level >= 78,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant39(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 39,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 69,
    canDeploy: level >= 79,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant40(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 40,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 50,
    canDeploy: level >= 80,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant41(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 41,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 51,
    canDeploy: level >= 81,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant42(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 42,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 52,
    canDeploy: level >= 82,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant43(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 43,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 53,
    canDeploy: level >= 83,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant44(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 44,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 54,
    canDeploy: level >= 84,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant45(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 45,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 55,
    canDeploy: level >= 70,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant46(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 46,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 56,
    canDeploy: level >= 71,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant47(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 47,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 57,
    canDeploy: level >= 72,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant48(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 48,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 58,
    canDeploy: level >= 73,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant49(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 49,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 59,
    canDeploy: level >= 74,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant50(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 50,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 60,
    canDeploy: level >= 75,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant51(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 51,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 61,
    canDeploy: level >= 76,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant52(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 52,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 62,
    canDeploy: level >= 77,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant53(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 53,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 63,
    canDeploy: level >= 78,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant54(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 54,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 64,
    canDeploy: level >= 79,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant55(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 55,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 65,
    canDeploy: level >= 80,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant56(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 56,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 66,
    canDeploy: level >= 81,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant57(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 57,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 67,
    canDeploy: level >= 82,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant58(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 58,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 68,
    canDeploy: level >= 83,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant59(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 59,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 69,
    canDeploy: level >= 84,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant60(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 60,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 50,
    canDeploy: level >= 70,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant61(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 61,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 51,
    canDeploy: level >= 71,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant62(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 62,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 52,
    canDeploy: level >= 72,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant63(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 63,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 53,
    canDeploy: level >= 73,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant64(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 64,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 54,
    canDeploy: level >= 74,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant65(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 65,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 55,
    canDeploy: level >= 75,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant66(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 66,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 56,
    canDeploy: level >= 76,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant67(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 67,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 57,
    canDeploy: level >= 77,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant68(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 68,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 58,
    canDeploy: level >= 78,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant69(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 69,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 59,
    canDeploy: level >= 79,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant70(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 70,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 60,
    canDeploy: level >= 80,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant71(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 71,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 61,
    canDeploy: level >= 81,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant72(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 72,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 62,
    canDeploy: level >= 82,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant73(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 73,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 63,
    canDeploy: level >= 83,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant74(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 74,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 64,
    canDeploy: level >= 84,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant75(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 75,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 65,
    canDeploy: level >= 70,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant76(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 76,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 66,
    canDeploy: level >= 71,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant77(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 77,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 67,
    canDeploy: level >= 72,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant78(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 78,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 68,
    canDeploy: level >= 73,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant79(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 79,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 69,
    canDeploy: level >= 74,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant80(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 80,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 50,
    canDeploy: level >= 75,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant81(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 81,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 51,
    canDeploy: level >= 76,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant82(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 82,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 52,
    canDeploy: level >= 77,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant83(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 83,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 53,
    canDeploy: level >= 78,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant84(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 84,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 54,
    canDeploy: level >= 79,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant85(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 85,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 55,
    canDeploy: level >= 80,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant86(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 86,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 56,
    canDeploy: level >= 81,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant87(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 87,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 57,
    canDeploy: level >= 82,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant88(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 88,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 58,
    canDeploy: level >= 83,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant89(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 89,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 59,
    canDeploy: level >= 84,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant90(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 90,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 60,
    canDeploy: level >= 70,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant91(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 91,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 61,
    canDeploy: level >= 71,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant92(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 92,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 62,
    canDeploy: level >= 72,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant93(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 93,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 63,
    canDeploy: level >= 73,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant94(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 94,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 64,
    canDeploy: level >= 74,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant95(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 95,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 65,
    canDeploy: level >= 75,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant96(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 96,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 66,
    canDeploy: level >= 76,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant97(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 97,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 67,
    canDeploy: level >= 77,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant98(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 98,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 68,
    canDeploy: level >= 78,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant99(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 99,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 69,
    canDeploy: level >= 79,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant100(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 100,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 50,
    canDeploy: level >= 80,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant101(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 101,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 51,
    canDeploy: level >= 81,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant102(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 102,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 52,
    canDeploy: level >= 82,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant103(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 103,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 53,
    canDeploy: level >= 83,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant104(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 104,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 54,
    canDeploy: level >= 84,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant105(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 105,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 55,
    canDeploy: level >= 70,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant106(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 106,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 56,
    canDeploy: level >= 71,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant107(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 107,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 57,
    canDeploy: level >= 72,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant108(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 108,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 58,
    canDeploy: level >= 73,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant109(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 109,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 59,
    canDeploy: level >= 74,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant110(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 110,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 60,
    canDeploy: level >= 75,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant111(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 111,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 61,
    canDeploy: level >= 76,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant112(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 112,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 62,
    canDeploy: level >= 77,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant113(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 113,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 63,
    canDeploy: level >= 78,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant114(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 114,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 64,
    canDeploy: level >= 79,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant115(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 115,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 65,
    canDeploy: level >= 80,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant116(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 116,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 66,
    canDeploy: level >= 81,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant117(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 117,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 67,
    canDeploy: level >= 82,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant118(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 118,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 68,
    canDeploy: level >= 83,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant119(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 119,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 69,
    canDeploy: level >= 84,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant120(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 120,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 50,
    canDeploy: level >= 70,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant121(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 121,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 51,
    canDeploy: level >= 71,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant122(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 122,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 52,
    canDeploy: level >= 72,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant123(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 123,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 53,
    canDeploy: level >= 73,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant124(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 124,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 54,
    canDeploy: level >= 74,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant125(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 125,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 55,
    canDeploy: level >= 75,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant126(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 126,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 56,
    canDeploy: level >= 76,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant127(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 127,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 57,
    canDeploy: level >= 77,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant128(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 128,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 58,
    canDeploy: level >= 78,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant129(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 129,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 59,
    canDeploy: level >= 79,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant130(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 130,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 60,
    canDeploy: level >= 80,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant131(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 131,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 61,
    canDeploy: level >= 81,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant132(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 132,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 62,
    canDeploy: level >= 82,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant133(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 133,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 63,
    canDeploy: level >= 83,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant134(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 134,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 64,
    canDeploy: level >= 84,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant135(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 135,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 65,
    canDeploy: level >= 70,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant136(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 136,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 66,
    canDeploy: level >= 71,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant137(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 137,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 67,
    canDeploy: level >= 72,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant138(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 138,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 68,
    canDeploy: level >= 73,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant139(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 139,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 69,
    canDeploy: level >= 74,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant140(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 140,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 50,
    canDeploy: level >= 75,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant141(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 141,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 51,
    canDeploy: level >= 76,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant142(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 142,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 52,
    canDeploy: level >= 77,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant143(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 143,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 53,
    canDeploy: level >= 78,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant144(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 144,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 54,
    canDeploy: level >= 79,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant145(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 145,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 55,
    canDeploy: level >= 80,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant146(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 146,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 56,
    canDeploy: level >= 81,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant147(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 147,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 57,
    canDeploy: level >= 82,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant148(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 148,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 58,
    canDeploy: level >= 83,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant149(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 149,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 59,
    canDeploy: level >= 84,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant150(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 150,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 60,
    canDeploy: level >= 70,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant151(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 151,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 61,
    canDeploy: level >= 71,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant152(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 152,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 62,
    canDeploy: level >= 72,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant153(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 153,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 63,
    canDeploy: level >= 73,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant154(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 154,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 64,
    canDeploy: level >= 74,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant155(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 155,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 65,
    canDeploy: level >= 75,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant156(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 156,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 66,
    canDeploy: level >= 76,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant157(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 157,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 67,
    canDeploy: level >= 77,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant158(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 158,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 68,
    canDeploy: level >= 78,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant159(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 159,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 69,
    canDeploy: level >= 79,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant160(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 160,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 50,
    canDeploy: level >= 80,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant161(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 161,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 51,
    canDeploy: level >= 81,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant162(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 162,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 52,
    canDeploy: level >= 82,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant163(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 163,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 53,
    canDeploy: level >= 83,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant164(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 164,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 54,
    canDeploy: level >= 84,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant165(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 165,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 55,
    canDeploy: level >= 70,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant166(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 166,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 56,
    canDeploy: level >= 71,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant167(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 167,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 57,
    canDeploy: level >= 72,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant168(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 168,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 58,
    canDeploy: level >= 73,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant169(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 169,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 59,
    canDeploy: level >= 74,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant170(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 170,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 60,
    canDeploy: level >= 75,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant171(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 171,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 61,
    canDeploy: level >= 76,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant172(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 172,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 62,
    canDeploy: level >= 77,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant173(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 173,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 63,
    canDeploy: level >= 78,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant174(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 174,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 64,
    canDeploy: level >= 79,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant175(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 175,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 65,
    canDeploy: level >= 80,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant176(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 176,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 66,
    canDeploy: level >= 81,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant177(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 177,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 67,
    canDeploy: level >= 82,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant178(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 178,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 68,
    canDeploy: level >= 83,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant179(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 179,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 69,
    canDeploy: level >= 84,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant180(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 180,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 50,
    canDeploy: level >= 70,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant181(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 181,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 51,
    canDeploy: level >= 71,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant182(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 182,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 52,
    canDeploy: level >= 72,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant183(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 183,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 53,
    canDeploy: level >= 73,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant184(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 184,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 54,
    canDeploy: level >= 74,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant185(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 185,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 55,
    canDeploy: level >= 75,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant186(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 186,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 56,
    canDeploy: level >= 76,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant187(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 187,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 57,
    canDeploy: level >= 77,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant188(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 188,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 58,
    canDeploy: level >= 78,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant189(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 189,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 59,
    canDeploy: level >= 79,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant190(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 190,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 60,
    canDeploy: level >= 80,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant191(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 191,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 61,
    canDeploy: level >= 81,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant192(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 192,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 62,
    canDeploy: level >= 82,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant193(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 193,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 63,
    canDeploy: level >= 83,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant194(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 194,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 64,
    canDeploy: level >= 84,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant195(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 195,
    role,
    resource,
    canRead: level >= 10,
    canWrite: level >= 65,
    canDeploy: level >= 70,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant196(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 196,
    role,
    resource,
    canRead: level >= 11,
    canWrite: level >= 66,
    canDeploy: level >= 71,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant197(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 197,
    role,
    resource,
    canRead: level >= 12,
    canWrite: level >= 67,
    canDeploy: level >= 72,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant198(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 198,
    role,
    resource,
    canRead: level >= 13,
    canWrite: level >= 68,
    canDeploy: level >= 73,
    canAdmin: level >= 90,
  };
}

function permissionCheckVariant199(role, resource = "models") {
  const level = (ROLES[role] && ROLES[role].level) || 0;
  return {
    variant: 199,
    role,
    resource,
    canRead: level >= 14,
    canWrite: level >= 69,
    canDeploy: level >= 74,
    canAdmin: level >= 90,
  };
}
