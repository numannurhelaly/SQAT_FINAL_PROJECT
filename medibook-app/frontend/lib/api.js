export const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
export const SLOTS = ['09:00', '09:30', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
export const todayStr = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });

export function getUser() {
  if (typeof window === 'undefined') return null;
  try { return JSON.parse(localStorage.getItem('mb_user')); } catch { return null; }
}
export function logout() { localStorage.removeItem('mb_token'); localStorage.removeItem('mb_user'); }

// Calls the NestJS API and attaches the JWT token when the user is logged in.
export async function api(path, opts = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('mb_token') : null;
  const res = await fetch(API + path, {
    method: opts.method || 'GET',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(Array.isArray(data.message) ? data.message[0] : data.message || 'Something went wrong.');
  return data;
}
