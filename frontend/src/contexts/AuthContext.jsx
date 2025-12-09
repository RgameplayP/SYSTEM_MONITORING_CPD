import React, { createContext, useContext, useEffect, useState } from "react";
import api, { setAuthToken } from "../utils/api";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const ADMIN_EMAIL = "admin@gmail.com";
  const ADMIN_PASSWORD = "admin";

  useEffect(() => {
    const storedToken = localStorage.getItem("access_token");
    if (storedToken) {
      if (storedToken === "ADMIN_LOCAL_TOKEN") {
        setAuthToken(storedToken);
        setToken(storedToken);
        setUser({ 
          id: "admin-local", 
          email: ADMIN_EMAIL, 
          roles: ["admin"], 
          full_name: "Administrador" 
        });
        setLoading(false);
        return;
      }

      setAuthToken(storedToken);
      setToken(storedToken);

      api.get("/profile")
        .then((res) => setUser(res.data))
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // ✅ LOGIN CORREGIDO
  async function login(credentials) {
    console.log("🔐 Iniciando login con:", credentials);
    
    const { email, password } = credentials;

    // Validar que tenemos los datos
    if (!email || !password) {
      throw new Error("Email y contraseña son requeridos");
    }

    // Admin local
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      const localToken = "ADMIN_LOCAL_TOKEN";

  // En la parte de registro del admin, cambia la ruta:
  try {
    await api.post("/api/v1/auth/register-with-token", {  // ⚠️ Cambiado de custom-auth a auth
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      full_name: "Administrador",
      is_active: true,
      is_superuser: true,
      is_verified: true
    });
  } catch (error) {
    console.log("⚠️ Admin ya existe o error al registrar:", error);
  }

      localStorage.setItem("access_token", localToken);
      setAuthToken(localToken);
      setToken(localToken);

      const profile = { 
        id: "admin-local", 
        email: ADMIN_EMAIL, 
        roles: ["admin"], 
        full_name: "Administrador" 
      };
      setUser(profile);
      navigate("/admin");
      return profile;
    }

    // Usuario normal - FORMA CORRECTA
    try {
      console.log("📤 Enviando login a /auth/jwt/login");
      
      const formData = new URLSearchParams();
      formData.append("username", email);  // ✅ IMPORTANTE: usar 'username'
      formData.append("password", password);

      const res = await api.post("/auth/jwt/login", formData, {
        headers: { 
          "Content-Type": "application/x-www-form-urlencoded" 
        },
      });

      console.log("✅ Respuesta del login:", res.data);

      const accessToken = res.data?.access_token;
      if (!accessToken) {
        throw new Error("No se recibió token de acceso");
      }

      localStorage.setItem("access_token", accessToken);
      setAuthToken(accessToken);
      setToken(accessToken);

      // Obtener perfil del usuario
      const profileRes = await api.get("/profile");
      const profile = profileRes.data;
      setUser(profile);

      console.log("✅ Perfil obtenido:", profile);

      // Redirigir según roles
      if (profile.roles?.includes("admin")) {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }

      return profile;

    } catch (error) {
      console.error("❌ Error en login:", error);
      
      // Mejor manejo de errores
      let errorMessage = "Credenciales incorrectas";
      
      if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      throw new Error(errorMessage);
    }
  }

  function logout() {
    localStorage.removeItem("access_token");
    setAuthToken(null);
    setToken(null);
    setUser(null);
    navigate("/login");
  }

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    setUser
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}