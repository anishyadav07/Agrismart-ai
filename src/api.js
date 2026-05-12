import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5050";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
  },
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

export function getApiError(error, fallback = "AgriSmart service is unavailable.") {
  if (error?.message === "Network Error" || error?.code === "ERR_NETWORK") {
    return "Backend is not reachable. Start Flask on http://127.0.0.1:5050 and refresh the app.";
  }
  if (error?.code === "ECONNABORTED") {
    return "Request timed out. Backend is slow or unavailable. Please try again.";
  }
  return error?.response?.data?.error || error?.message || fallback;
}
