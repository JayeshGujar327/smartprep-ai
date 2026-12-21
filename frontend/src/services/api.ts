import axios, { AxiosInstance, InternalAxiosRequestConfig } from "axios";

const API_BASE_URL: string =
  (import.meta as unknown as { env: Record<string, string> }).env.VITE_API_URL ||
  (typeof window !== "undefined" &&
  (window.location.port === "5173" || window.location.port === "4173")
    ? "/api"
    : "http://localhost:5001/api");

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: unknown) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const url = error.config?.url || "";
      if (!url.includes("/auth/login") && !url.includes("/auth/register")) {
        console.warn("Session expired or unauthorized. Token cleared.");
        localStorage.removeItem("token");
      }
    }
    return Promise.reject(error);
  }
);

export default api;
export { API_BASE_URL };

