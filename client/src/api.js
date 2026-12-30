const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
let accessToken = null;
export const setAccessToken = token => { accessToken = token || null; };
async function request(path, options = {}, retry = true) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  const response = await fetch(`${API}${path}`, { ...options, headers, credentials: "include" });
  if (response.status === 401 && retry && !path.startsWith("/auth/")) {
    const refreshed = await refreshSession();
    if (refreshed) return request(path, options, false);
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}
export async function refreshSession() {
  try {
    const response = await fetch(`${API}/auth/refresh`, { method: "POST", credentials: "include" });
    if (!response.ok) { setAccessToken(null); return false; }
    const data = await response.json(); setAccessToken(data.accessToken); return data.user;
  } catch { setAccessToken(null); return false; }
}
export const api = {
  get: path => request(path),
  post: (path, body) => request(path, { method: "POST", body: JSON.stringify(body) }, false),
  put: (path, body) => request(path, { method: "PUT", body: JSON.stringify(body) }),
  patch: (path, body) => request(path, { method: "PATCH", body: JSON.stringify(body) })
};