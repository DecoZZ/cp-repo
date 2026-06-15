const STORAGE_KEY = "cp_repo";

const defaultState = () => ({
  ips: [],
  currentIPId: "",
});

let state = defaultState();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = {
        ips: Array.isArray(parsed.ips) ? parsed.ips : [],
        currentIPId: parsed.currentIPId || "",
      };
    }
  } catch {
    state = defaultState();
  }
  return state;
}

function getState() {
  return state;
}

function save(nextState) {
  state = nextState;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return state;
}

function update(mutator) {
  const draft = structuredClone(state);
  mutator(draft);
  return save(draft);
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

load();

export { STORAGE_KEY, load, getState, save, update, generateId, defaultState };
