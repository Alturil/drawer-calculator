const BASE_URL = '/api';

export async function fetchDefaults() {
  const res = await fetch(`${BASE_URL}/defaults`);
  if (!res.ok) throw new Error('Failed to fetch defaults');
  const data = await res.json();
  return data.defaults;
}

export async function fetchAssemblyMethods() {
  const res = await fetch(`${BASE_URL}/assembly-methods`);
  if (!res.ok) throw new Error('Failed to fetch assembly methods');
  const data = await res.json();
  return data.methods;
}

export async function calculate(config) {
  const res = await fetch(`${BASE_URL}/calculate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(config),
  });
  const data = await res.json();
  return data; // { success, result, warnings } or { success: false, errors }
}

export async function fetchFaceTypes() {
  const res = await fetch(`${BASE_URL}/face-types`);
  if (!res.ok) throw new Error('Failed to fetch face types');
  const data = await res.json();
  return data.faceTypes;
}
