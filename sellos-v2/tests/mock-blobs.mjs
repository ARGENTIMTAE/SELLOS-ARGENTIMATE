// Netlify Blobs en memoria, para probar sin internet.
const data = new Map();
export const __data = data;
export function getStore() {
  return {
    async get(k, o = {}) { if (!data.has(k)) return null; const v = data.get(k); return o.type === "json" ? JSON.parse(v) : v; },
    async setJSON(k, v) { data.set(k, JSON.stringify(v)); return { modified: true }; },
    async set(k, v) { data.set(k, String(v)); return { modified: true }; },
    async delete(k) { data.delete(k); },
    async list({ prefix = "" } = {}) { return { blobs: [...data.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })), directories: [] }; },
  };
}
