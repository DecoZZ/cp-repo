import { getState, update, generateId } from "./store.js";

function getCPs(ipId, filterCharacterId) {
  const ip = getState().ips.find((i) => i.id === ipId);
  if (!ip) return [];

  let cps = ip.cps;
  if (filterCharacterId) {
    cps = cps.filter(
      (cp) => cp.a === filterCharacterId || cp.b === filterCharacterId
    );
  }
  return cps;
}

function addCP(ipId, { a, b, preferSide, comment }) {
  if (!a || !b || a === b) return null;

  const ip = getState().ips.find((i) => i.id === ipId);
  if (!ip) return null;
  const exists = ip.cps.some(
    (existing) =>
      (existing.a === a && existing.b === b) ||
      (existing.a === b && existing.b === a)
  );
  if (exists) return null;

  const cp = {
    id: generateId(),
    a,
    b,
    preferSide: (preferSide || "").trim(),
    comment: (comment || "").trim(),
  };

  update((draft) => {
    const target = draft.ips.find((i) => i.id === ipId);
    if (target) target.cps.push(cp);
  });

  return cp;
}

function deleteCP(ipId, cpId) {
  update((draft) => {
    const ip = draft.ips.find((i) => i.id === ipId);
    if (!ip) return;
    ip.cps = ip.cps.filter((cp) => cp.id !== cpId);
  });
}

function getCPById(ipId, cpId) {
  return getCPs(ipId).find((cp) => cp.id === cpId) || null;
}

export { getCPs, addCP, deleteCP, getCPById };
