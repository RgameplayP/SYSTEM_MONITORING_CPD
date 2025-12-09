import axios from "axios";

// Detectar automáticamente la URL base según el host
const getBaseURL = () => {
  const hostname = window.location.hostname;
  const protocol = window.location.protocol;
  
  // Si estamos accediendo por IP (desde celular u otra PC)
  if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
    return `${protocol}//${hostname}:8000`;
  }
  // Para desarrollo local
  return "http://localhost:8000";
};

const api = axios.create({
  baseURL: getBaseURL(),
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// Función para configurar el token JWT
export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    console.log("🔑 Token JWT configurado:", token.substring(0, 20) + "...");
  } else {
    delete api.defaults.headers.common["Authorization"];
    console.log("🚫 Token JWT eliminado");
  }
}

// Interceptor de requests para debug
api.interceptors.request.use(
  (config) => {
    console.log(`🔄 ${config.method?.toUpperCase()} ${config.url}`, config.data);
    return config;
  },
  (error) => {
    console.error("❌ Error en request:", error);
    return Promise.reject(error);
  }
);

// Interceptor de responses para debug
api.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error(`❌ ${error.response?.status} ${error.config?.url}:`, error.response?.data);
    
    // Manejar errores de red específicamente
    if (error.code === 'ECONNREFUSED' || error.message === 'Network Error') {
      console.error('🌐 Error de red: No se puede conectar al backend');
    }
    
    return Promise.reject(error);
  }
);

// Helpers para endpoints de auth
export const authApi = {
  register: (payload) => api.post("/api/v1/custom-auth/register-with-token", payload),
  login: (payload) => api.post("/auth/jwt/login", payload),
};

// Helpers para endpoints de usuarios
export const userApi = {
  list: () => api.get("/api/v1/users_with_roles"),
};

export default api;