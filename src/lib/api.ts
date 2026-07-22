import axios, { AxiosError, AxiosRequestConfig } from "axios";
import type { ApiError } from "@/types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const API_KEY = process.env.NEXT_PUBLIC_API_KEY || "";

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
    "x-api-key": API_KEY,
    "x-localization": "tr",
  },
});

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common["Authorization"];
  }
}

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

export function setLocale(locale: string) {
  api.defaults.headers.common["x-localization"] = locale;
}

function initLocaleFromStorage() {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem("b2more-language");
    if (!raw) return;
    const parsed = JSON.parse(raw) as { state?: { currentLanguageCode?: string } };
    const code = parsed.state?.currentLanguageCode;
    if (code) setLocale(code);
  } catch {
    // ignore malformed storage
  }
}

initLocaleFromStorage();

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    if (error.response?.status === 401 && onUnauthorized) {
      onUnauthorized();
    }
    return Promise.reject(error);
  }
);

export async function apiGet<T>(url: string, config?: AxiosRequestConfig) {
  const res = await api.get<T>(url, config);
  return res.data;
}

export async function apiPost<T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
) {
  const res = await api.post<T>(url, data, config);
  return res.data;
}

export async function apiPut<T>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
) {
  const res = await api.put<T>(url, data, config);
  return res.data;
}

export async function apiDelete<T>(url: string, config?: AxiosRequestConfig) {
  const res = await api.delete<T>(url, config);
  return res.data;
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    const data = error.response?.data;
    if (data?.errors) {
      const first = Object.values(data.errors)[0];
      if (Array.isArray(first)) return first[0];
      if (typeof first === "string") return first;
    }
    if (data?.message) return data.message;
  }
  return "Bir hata oluştu. Lütfen tekrar deneyin.";
}

export { API_URL };
