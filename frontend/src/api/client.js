const BASE_URL = "https://localhost:7073/api"; // change to your API port

const ACCESS_KEY = "token";
const REFRESH_KEY = "refreshToken";

export const tokenStore = {
  get: () => localStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  set: (access, refresh) => {
    localStorage.setItem(ACCESS_KEY, access);
    if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};
let refreshPromise = null;

export const getExp = (token) => {
  try {
    return JSON.parse(atob(token.split(".")[1])).exp * 1000;
  } catch {
    return 0;
  }
};

export async function refreshTokens() {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = tokenStore.getRefresh();
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const userName = user?.udto?.userName;
    if (!refreshToken || !userName) throw new Error("No session");

    const res = await fetch(`${BASE_URL}/Auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken, userName }),
    });
    if (!res.ok) {
      console.error("Refresh token failed:", res.status, await res.text());
      throw new Error("Refresh token failed");
    }
    console.log("reresh succeed");

    const data = await res.json();
    tokenStore.set(data.accessToken, data.refreshToken);
    return data.accessToken;
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

function forceLogout() {
  tokenStore.clear();
  localStorage.removeItem("user");
  window.location.href = "/login";
}
export async function request(path, options = {}, retried = false) {
  let token = tokenStore.get();

  if (token && getExp(token) - Date.now() < 30_000) {
    try {
      token = await refreshTokens();
    } catch (e) {
      forceLogout();
      throw new Error("Session expired", e);
    }
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (res.status === 401 && token && !retried) {
  try {
    if (tokenStore.get() === token) {
      await refreshTokens();   // nobody refreshed yet
    }
    return request(path, options, true); // retry with whatever token is stored now
  } catch (e) {
    console.error("Logout reason:", e);
    forceLogout();
    throw new Error("Session expired", e);
  }
}

  if (!res.ok) {
  const responseText = await res.text();

  let message = `Request failed (${res.status})`;

  try {
    const data = JSON.parse(responseText);
    message = data.message || data.title || data.detail || message;
  } catch {
    message = responseText || message;
  }

  const error = new Error(message);
  error.status = res.status;

  throw error;
}


  return res.status === 204 ? null : res.json();
}

export const api = {
  get: (path, params) => {
  const query = new URLSearchParams(params).toString();

  return request(`${path}${query ? `?${query}` : ""}`);
},
  post: (path, body) =>
    request(path, { method: "POST", body }),
  put: (path, body) =>
    request(path, { method: "PUT", body }),
  patch: (path, body) =>
    request(path, { method: "PATCH", body }),
  delete: (path) =>
    request(path, { method: "DELETE" }),
};