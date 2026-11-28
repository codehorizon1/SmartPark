
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5001/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach the current login token to authenticated requests.
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("smartpark_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
