import { getState, update, generateId } from "./store.js";

function getAllIPs() {
  return getState().ips;
}

function getIPById(id) {
  return getState().ips.find((ip) => ip.id === id) || null;
}

function getCurrentIP() {
  const { currentIPId, ips } = getState();
  if (!currentIPId) return null;
  return ips.find((ip) => ip.id === currentIPId) || null;
}

function createIP(name) {
  const trimmed = name.trim();
  if (!trimmed) return null;

  const ip = {
    id: generateId(),
    name: trimmed,
    characters: [],
    cps: [],
  };

  update((draft) => {
    draft.ips.push(ip);
    draft.currentIPId = ip.id;
  });

  return ip;
}

function deleteIP(id) {
  update((draft) => {
    draft.ips = draft.ips.filter((ip) => ip.id !== id);
    if (draft.currentIPId === id) {
      draft.currentIPId = "";
    }
  });
}

function setCurrentIP(id) {
  update((draft) => {
    draft.currentIPId = id;
  });
}

function clearCurrentIP() {
  update((draft) => {
    draft.currentIPId = "";
  });
}

export {
  getAllIPs,
  getIPById,
  getCurrentIP,
  createIP,
  deleteIP,
  setCurrentIP,
  clearCurrentIP,
};
