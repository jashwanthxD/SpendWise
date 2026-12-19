const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
const TOKEN_KEY = "spendwise_token";

/* ---------- Token storage (never throws, even if storage is blocked) ---------- */

export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      /* storage unavailable: session lasts until the tab closes */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* nothing to clear */
    }
  },
};

/* The auth context registers a callback so an expired token signs the user out. */
let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn || (() => {});
};

/* ---------- Core request helper ---------- */

async function request(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server. Check your connection and try again.");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Only signed-in requests trigger sign-out, so a wrong password on the login form doesn't.
    if (response.status === 401 && auth) onUnauthorized();
    throw new Error(data?.message || "Something went wrong. Please try again.");
  }

  return data;
}

/* ---------- Auth ---------- */

export const registerUser = (payload) =>
  request("/auth/register", { method: "POST", body: payload, auth: false });

export const loginUser = (payload) =>
  request("/auth/login", { method: "POST", body: payload, auth: false });

/* ---------- Transactions ---------- */

export const getTransactions = (params = {}) => {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value)
  ).toString();
  return request(`/transactions${query ? `?${query}` : ""}`);
};

export const createTransaction = (payload) =>
  request("/transactions", { method: "POST", body: payload });

export const updateTransaction = (id, payload) =>
  request(`/transactions/${id}`, { method: "PUT", body: payload });

export const deleteTransaction = (id) =>
  request(`/transactions/${id}`, { method: "DELETE" });
