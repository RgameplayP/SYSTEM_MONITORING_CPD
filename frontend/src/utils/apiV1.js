// frontend/src/utils/apiV1.js
import axios from "axios";

// Detectar automáticamente la URL base (compatible con Vitest)
const getBaseURL = () => {
  // Cuando corren los tests en Vitest, window NO existe.
  if (typeof window === "undefined") {
    // Usa cualquier URL dummy válida para tests
    return "http://localhost:8000/api/v1";
  }

  const hostname = window.location.hostname;
  const protocol = window.location.protocol;

  // Si estamos accediendo por IP (desde celular u otra PC)
  if (hostname !== "localhost" && hostname !== "127.0.0.1") {
    return `${protocol}//${hostname}:8000/api/v1`;
  }

  // Para desarrollo local normal
  return "http://localhost:8000/api/v1";
};

const apiV1 = axios.create({
  baseURL: getBaseURL(),
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 15000,
});

// Interceptor para manejar errores de conexión
apiV1.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ECONNREFUSED" || error.message === "Network Error") {
      console.error(
        "🌐 Error de red: No se puede conectar al backend en",
        getBaseURL()
      );
      throw new Error(
        "No se puede conectar al servidor. Verifica que el backend esté corriendo."
      );
    }
    return Promise.reject(error);
  }
);

export default apiV1;