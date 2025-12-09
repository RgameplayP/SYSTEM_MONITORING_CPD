import axios from "axios";

const authApi = axios.create({
  baseURL: "http://localhost:8000", // Cambia según tu backend
  headers: {
    "Content-Type": "application/json",
  },
});

authApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("❌ Error en API auth:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default authApi;
