import axios from "axios";

const getStoredToken = () => {
  if (localStorage.getItem("keepLoggedIn") === "true") {
    return localStorage.getItem("leave_token");
  }

  return sessionStorage.getItem("leave_token");
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    const isBlobResponse = response.config?.responseType === "blob" || response.data instanceof Blob;
    const payload = response.data;

    if (
      !isBlobResponse &&
      payload &&
      typeof payload === "object" &&
      "data" in payload &&
      "status" in payload &&
      "message" in payload
    ) {
      response.data = payload.data;
    }

    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("leave_auth");
      localStorage.removeItem("leave_token");
      localStorage.removeItem("keepLoggedIn");
      sessionStorage.removeItem("leave_auth");
      sessionStorage.removeItem("leave_token");
    }

    return Promise.reject(error);
  }
);

export default api;
