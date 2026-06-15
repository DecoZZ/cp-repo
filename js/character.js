import { getState, update, generateId } from "./store.js";

function getCharacters(ipId) {
  const ip = getState().ips.find((i) => i.id === ipId);
  return ip ? ip.characters : [];
}

function getCharacterById(ipId, charId) {
  return getCharacters(ipId).find((c) => c.id === charId) || null;
}

function addCharacter(ipId, name) {
  const trimmed = name.trim();
  if (!trimmed) return null;

  const ip = getState().ips.find((i) => i.id === ipId);
  if (!ip) return null;
  if (ip.characters.some((c) => c.name === trimmed)) return null;

  const character = { id: generateId(), name: trimmed };

  update((draft) => {
    const target = draft.ips.find((i) => i.id === ipId);
    if (target) target.characters.push(character);
  });

  return character;
}

function deleteCharacter(ipId, charId) {
  update((draft) => {
    const ip = draft.ips.find((i) => i.id === ipId);
    if (!ip) return;
    ip.characters = ip.characters.filter((c) => c.id !== charId);
    ip.cps = ip.cps.filter((cp) => cp.a !== charId && cp.b !== charId);
  });
}

function searchCharacters(ipId, query) {
  const q = query.trim().toLowerCase();
  const chars = getCharacters(ipId);
  if (!q) return chars;
  return chars.filter((c) => c.name.toLowerCase().includes(q));
}

export {
  getCharacters,
  getCharacterById,
  addCharacter,
  deleteCharacter,
  searchCharacters,
};
