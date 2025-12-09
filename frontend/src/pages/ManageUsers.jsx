import React, { useEffect, useState } from "react";
import apiV1 from "../utils/apiV1";
import { useNavigate } from "react-router-dom";
import BB8ThemeToggle from "../components/BB8ThemeToggle";
import ModernTable from "../components/ModernTable";
import RegisterButton from "../components/RegisterButton";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [inactiveUsers, setInactiveUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState("dark");
  const [showModal, setShowModal] = useState(false);
  const [showInactiveModal, setShowInactiveModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  // Campos de formulario
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");

  // Estados para paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [inactiveCurrentPage, setInactiveCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  const navigate = useNavigate();

  // Inicializar tema
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "dark";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
  };

  // Cargar usuarios desde backend - CORREGIDA
  const fetchUsers = async (forceRefresh = false) => {
    try {
      setLoading(true);
      
      // Agregar timestamp para evitar cache
      const timestamp = forceRefresh ? `?t=${Date.now()}` : '';
      
      console.log("🔄 Cargando usuarios desde backend...");
      
      let res;
      
      // ✅ PRIMERO intentar con el nuevo endpoint users-with-status
      try {
        res = await apiV1.get(`/users-with-status${timestamp}`);
        console.log("✅ Usando endpoint /users-with-status");
      } catch (error) {
        console.warn("❌ Endpoint /users-with-status no disponible, intentando /users");
        // Si falla, intentar con el endpoint normal
        res = await apiV1.get(`/users${timestamp}`);
        console.log("✅ Usando endpoint /users");
      }

      let userList = [];
      if (Array.isArray(res.data)) {
        userList = res.data;
      } else {
        console.error("❌ No se pudo obtener lista de usuarios:", res.data);
        userList = [];
      }

      // Debug: verificar estructura de datos
      if (userList.length > 0) {
        console.log("🔍 Estructura del primer usuario:", Object.keys(userList[0]));
        console.log("🔍 ¿Tiene is_active?", 'is_active' in userList[0]);
        console.log("🔍 Valor de is_active:", userList[0].is_active);
      } else {
        console.warn("⚠️ No se cargaron usuarios");
      }

      console.log("Todos los usuarios cargados:", userList);

      // Filtrar para ocultar admin@gmail.com
      const filteredUsers = userList.filter(user => 
        user.email !== "admin@gmail.com"
      );

      console.log("Usuarios filtrados (sin admin):", filteredUsers);

      // Separar en activos e inactivos basado en is_active
      const activeUsersList = filteredUsers.filter(user => 
        user.is_active === true || user.is_active === undefined
      );
      
      const inactiveUsersList = filteredUsers.filter(user => 
        user.is_active === false
      );

      console.log("📊 Usuarios activos:", activeUsersList.length);
      console.log("📊 Usuarios inactivos:", inactiveUsersList.length);

      setUsers(activeUsersList);
      setInactiveUsers(inactiveUsersList);
    } catch (err) {
      console.error("❌ Error al cargar usuarios:", err);
      alert("❌ No se pudieron cargar los usuarios.");
    } finally {
      setLoading(false);
    }
  };

  // Efecto para cargar usuarios al montar el componente
  useEffect(() => {
    fetchUsers();
  }, []);

  // Desactivar usuario - CORREGIDA (MANTENER NOMBRE)
  const handleDeactivate = async (user) => {
    if (!window.confirm(`¿Seguro que deseas desactivar al usuario ${user.email}?`)) return;
    try {
      const payload = {
        email: user.email,
        full_name: user.full_name || user.nombre || "", // Mantener el nombre existente
        is_active: false // Desactivar usuario
      };

      console.log("🔧 Desactivando usuario:", payload);
      
      // ✅ SOLO usar "/users/" - apiV1 ya incluye /api/v1
      await apiV1.put(`/users/${user.email}`, payload);
      
      // ✅ FORZAR RECARGA DESDE EL BACKEND PARA GARANTIZAR CONSISTENCIA
      await fetchUsers(true);
      
      alert("✅ Usuario desactivado correctamente");
      
    } catch (err) {
      console.error("❌ Error desactivando usuario:", err);
      alert("❌ No se pudo desactivar el usuario.");
      // Recargar de todas formas
      await fetchUsers(true);
    }
  };

  // Reactivar usuario - CORREGIDA (MANTENER NOMBRE)
  const handleReactivate = async (user) => {
    if (!window.confirm(`¿Seguro que deseas reactivar al usuario ${user.email}?`)) return;
    try {
      const payload = {
        email: user.email,
        full_name: user.full_name || user.nombre || "", // Mantener el nombre existente
        is_active: true // Reactivar usuario
      };

      console.log("🔧 Reactivando usuario:", payload);
      
      // ✅ SOLO usar "/users/" - apiV1 ya incluye /api/v1
      await apiV1.put(`/users/${user.email}`, payload);
      
      // ✅ FORZAR RECARGA DESDE EL BACKEND PARA GARANTIZAR CONSISTENCIA
      await fetchUsers(true);
      
      alert("✅ Usuario reactivado correctamente");
      
    } catch (err) {
      console.error("❌ Error reactivando usuario:", err);
      alert("❌ No se pudo reactivar el usuario.");
      // Recargar de todas formas
      await fetchUsers(true);
    }
  };

  // Abrir modal edición / registro
  const openModal = (row = null) => {
    const user = row?._raw || row;

    setEditingUser(user);

    if (user) {
      setEmail(user.email || "");
      setFullName(user.full_name || user.nombre || ""); // Usar nombre de cualquier fuente
      setPassword("");
    } else {
      setEmail("");
      setFullName("");
      setPassword("");
    }
    setShowModal(true);
  };

  // Guardar (crear o editar) - CORREGIDA para permitir editar email
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Confirmar si se está cambiando el email
    if (editingUser && email !== editingUser.email) {
      if (!window.confirm(`¿Estás seguro de cambiar el correo de ${editingUser.email} a ${email}?`)) {
        return;
      }
    }
    
    try {
      if (editingUser) {
        // EDITAR usuario existente - ahora permite cambiar email
        const payload = { 
          email: email, // Nuevo email (puede ser el mismo o diferente)
          full_name: fullName,
          is_active: true // Siempre activo al editar
        };
        if (password) payload.password = password;

        console.log("✏️ Editando usuario:", payload);
        
        // Usar el email ORIGINAL en la URL para encontrar al usuario
        // pero enviar el NUEVO email en el payload
        const originalEmail = editingUser.email;
        
        await apiV1.put(`/users/${originalEmail}`, payload);
        alert("✅ Usuario actualizado correctamente");
      } else {
        // REGISTRAR nuevo usuario
        const payload = {
          email: email,
          password: password,
          full_name: fullName,
          is_active: true,
          is_superuser: false,
          is_verified: false,
        };

        console.log("➕ Registrando usuario:", payload);

        // ✅ SOLO usar "/auth/" - apiV1 ya incluye /api/v1
        const res = await apiV1.post("/auth/register-with-token", payload);
        if (res.status === 200) alert("✅ Usuario registrado correctamente");
      }

      setShowModal(false);
      // ✅ RECARGAR DESDE EL BACKEND
      await fetchUsers(true);
    } catch (err) {
      console.error("❌ Error guardando usuario:", err.response || err);
      // Mensaje de error más específico
      if (err.response?.status === 409) {
        alert("❌ Ya existe un usuario con ese correo electrónico.");
      } else if (err.response?.status === 400) {
        alert("❌ Datos inválidos. Verifica el formato del correo.");
      } else {
        alert("❌ No se pudo guardar el usuario. Verifica los datos.");
      }
      // Recargar de todas formas
      await fetchUsers(true);
    }
  };

  // Lógica de paginación para usuarios activos
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentUsers = users.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(users.length / itemsPerPage);

  // Lógica de paginación para usuarios inactivos
  const inactiveIndexOfLastItem = inactiveCurrentPage * itemsPerPage;
  const inactiveIndexOfFirstItem = inactiveIndexOfLastItem - itemsPerPage;
  const currentInactiveUsers = inactiveUsers.slice(inactiveIndexOfFirstItem, inactiveIndexOfLastItem);
  const inactiveTotalPages = Math.ceil(inactiveUsers.length / itemsPerPage);

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToPage = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const nextInactivePage = () => {
    if (inactiveCurrentPage < inactiveTotalPages) {
      setInactiveCurrentPage(inactiveCurrentPage + 1);
    }
  };

  const prevInactivePage = () => {
    if (inactiveCurrentPage > 1) {
      setInactiveCurrentPage(inactiveCurrentPage - 1);
    }
  };

  const goToInactivePage = (pageNumber) => {
    setInactiveCurrentPage(pageNumber);
  };

  // DATOS para la tabla de usuarios activos - MANTENER NOMBRE CORRECTAMENTE
  const tableData = currentUsers.map((user) => ({
    email: user.email,
    nombre: user.full_name || user.nombre || "-", // Priorizar full_name, luego nombre, luego "-"
    activo: user.is_active ? "Sí" : "No",
    verificado: user.is_verified ? "Sí" : "No",
    _raw: user,
  }));

  // DATOS para la tabla de usuarios inactivos - MANTENER NOMBRE CORRECTAMENTE
  const inactiveTableData = currentInactiveUsers.map((user) => ({
    email: user.email,
    nombre: user.full_name || user.nombre || "-", // Priorizar full_name, luego nombre, luego "-"
    desactivado: "Sí",
    verificado: user.is_verified ? "Sí" : "No",
    _raw: user,
  }));

  const headers = ["Email", "Nombre", "Activo", "Verificado"];
  const inactiveHeaders = ["Email", "Nombre", "Desactivado", "Verificado"];

  if (loading)
    return (
      <div
        className={`min-h-screen flex items-center justify-center ${
          theme === "dark" ? "bg-gray-900" : "bg-gray-50"
        }`}
      >
        <p
          className={`text-lg ${
            theme === "dark" ? "text-blue-400" : "text-blue-600"
          }`}
        >
          Cargando usuarios...
        </p>
      </div>
    );

  return (
    <div
      className={`p-3 sm:p-4 md:p-6 min-h-screen ${
        theme === "dark" ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"
      }`}
    >
      {/* 🔹 Barra superior MEJORADA */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-blue-400 whitespace-nowrap">
          👥 Gestión de Usuarios
        </h2>
        <div className="flex gap-2 sm:gap-3 items-center w-full sm:w-auto justify-between sm:justify-end">
          <RegisterButton
            onClick={() => openModal()}
            size="small"
            className="flex-1 sm:flex-none min-w-[120px]"
          />
          <BB8ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </div>

      {/* 🔹 Información de paginación */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
        <p className={`text-xs sm:text-sm ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>
          Mostrando {currentUsers.length} de {users.length} usuarios activos
        </p>
        {users.length > itemsPerPage && (
          <p className={`text-xs sm:text-sm ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>
            Página {currentPage} de {totalPages}
          </p>
        )}
      </div>

      {/* 🔹 Tabla Modern de usuarios activos - SIN BORDE */}
      <div className="overflow-x-auto">
        <ModernTable
          title="USUARIOS ACTIVOS"
          headers={headers}
          data={tableData}
          theme={theme}
          onEdit={(row) => openModal(row)}
          onDelete={handleDeactivate}
          deleteText="Desactivar"
          emptyMessage="No hay usuarios activos registrados."
        />
      </div>

      {/* 🔹 Controles de paginación para usuarios activos */}
      {users.length > itemsPerPage && (
        <div className="flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-3 mt-4 sm:mt-6">
          <button
            onClick={prevPage}
            disabled={currentPage === 1}
            className={`px-3 py-2 rounded-lg font-medium w-full sm:w-auto text-xs sm:text-sm ${
              currentPage === 1
                ? theme === "dark"
                  ? "bg-gray-700 cursor-not-allowed text-gray-500"
                  : "bg-gray-300 cursor-not-allowed text-gray-500"
                : theme === "dark"
                ? "bg-blue-600 hover:bg-blue-700 text-white"
                : "bg-blue-500 hover:bg-blue-600 text-white"
            }`}
          >
            ← Anterior
          </button>

          <div className="flex gap-1 sm:gap-2 flex-wrap justify-center">
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let pageNumber;
              if (totalPages <= 5) {
                pageNumber = i + 1;
              } else if (currentPage <= 3) {
                pageNumber = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNumber = totalPages - 4 + i;
              } else {
                pageNumber = currentPage - 2 + i;
              }

              return (
                <button
                  key={pageNumber}
                  onClick={() => goToPage(pageNumber)}
                  className={`w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-lg font-medium text-xs sm:text-sm ${
                    currentPage === pageNumber
                      ? theme === "dark"
                        ? "bg-blue-600 text-white"
                        : "bg-blue-500 text-white"
                      : theme === "dark"
                      ? "bg-gray-700 hover:bg-gray-600 text-white"
                      : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}
          </div>

          <button
            onClick={nextPage}
            disabled={currentPage === totalPages}
            className={`px-3 py-2 rounded-lg font-medium w-full sm:w-auto text-xs sm:text-sm ${
              currentPage === totalPages
                ? theme === "dark"
                  ? "bg-gray-700 cursor-not-allowed text-gray-500"
                  : "bg-gray-300 cursor-not-allowed text-gray-500"
                : theme === "dark"
                ? "bg-blue-600 hover:bg-blue-700 text-white"
                : "bg-blue-500 hover:bg-blue-600 text-white"
            }`}
          >
            Siguiente →
          </button>
        </div>
      )}

      {/* 🔹 Botón para ver usuarios desactivados */}
      <div className="mt-6 sm:mt-8 flex justify-end">
        <button
          onClick={() => setShowInactiveModal(true)}
          className={`px-3 sm:px-4 py-2 rounded-lg font-medium text-sm sm:text-base ${
            theme === "dark"
              ? "bg-orange-600 hover:bg-orange-700 text-white"
              : "bg-orange-500 hover:bg-orange-600 text-white"
          } ${inactiveUsers.length === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
          disabled={inactiveUsers.length === 0}
        >
          👁️ Ver Desactivados ({inactiveUsers.length})
        </button>
      </div>

      {/* 🔹 Modal crear/editar usuario - CORREGIDO para permitir editar email */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-3 sm:p-4">
          <div
            className={`p-4 sm:p-6 rounded-xl w-full max-w-md sm:max-w-lg shadow-lg mx-2 ${
              theme === "dark" ? "bg-gray-800 text-white" : "bg-white"
            }`}
          >
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-4 text-center text-blue-400">
              {editingUser ? "✏️ Editar Usuario" : "➕ Registrar Usuario"}
            </h3>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:gap-4">
              {/* Email - CORREGIDO: Ahora se puede editar */}
              <div
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg border ${
                  theme === "dark"
                    ? "bg-gray-700 border-gray-600 text-white"
                    : "bg-white border-gray-300 text-gray-900"
                }`}
              >
                <span className="w-5 sm:w-6 flex-shrink-0 text-center text-sm">📧</span>
                <input
                  type="email"
                  placeholder="usuario@ejemplo.com"
                  className="flex-1 w-full bg-transparent outline-none text-sm sm:text-base"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  // CORRECCIÓN: Se quitó disabled={!!editingUser} para permitir edición
                />
              </div>

              {/* Nombre */}
              <div
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg border ${
                  theme === "dark"
                    ? "bg-gray-700 border-gray-600 text-white"
                    : "bg-white border-gray-300 text-gray-900"
                }`}
              >
                <span className="w-5 sm:w-6 flex-shrink-0 text-center text-sm">👤</span>
                <input
                  type="text"
                  placeholder="Nombre Completo"
                  className="flex-1 w-full bg-transparent outline-none text-sm sm:text-base"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              {/* Contraseña */}
              <div
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg border ${
                  theme === "dark"
                    ? "bg-gray-700 border-gray-600 text-white"
                    : "bg-white border-gray-300 text-gray-900"
                }`}
              >
                <span className="w-5 sm:w-6 flex-shrink-0 text-center text-sm">🔒</span>
                <input
                  type="password"
                  placeholder={editingUser ? "Contraseña (dejar en blanco para no cambiar)" : "Contraseña"}
                  className="flex-1 w-full bg-transparent outline-none text-sm sm:text-base"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required={!editingUser}
                />
              </div>

              <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 mt-4">
                <button
                  type="button"
                  className={`px-3 sm:px-4 py-2 rounded-lg font-medium flex-1 sm:flex-none text-sm ${
                    theme === "dark"
                      ? "bg-gray-600 hover:bg-gray-500 text-white"
                      : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                  }`}
                  onClick={() => setShowModal(false)}
                >
                  Cancelar
                </button>

                <RegisterButton
                  type="submit"
                  size="small"
                  className="flex-1 sm:flex-none"
                >
                  {editingUser ? "Guardar cambios" : "Registrar"}
                </RegisterButton>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 🔹 Modal de usuarios desactivados - MÁS PEQUEÑO Y COMPACTO */}
      {showInactiveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-2 sm:p-3">
          <div
            className={`p-3 sm:p-4 rounded-xl w-full max-w-[90vw] sm:max-w-[85vw] md:max-w-3xl shadow-lg max-h-[80vh] overflow-y-auto ${
              theme === "dark" ? "bg-gray-800 text-white" : "bg-white"
            }`}
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3">
              <h3 className="text-base sm:text-lg md:text-xl font-bold text-orange-400 whitespace-nowrap">
                🔧 Usuarios Desactivados ({inactiveUsers.length})
              </h3>
              <button
                onClick={() => setShowInactiveModal(false)}
                className={`px-2 sm:px-3 py-1 rounded-lg text-xs sm:text-sm self-end sm:self-auto ${
                  theme === "dark"
                    ? "bg-gray-600 hover:bg-gray-500 text-white"
                    : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                }`}
              >
                ✕ Cerrar
              </button>
            </div>

            {/* Información de paginación para inactivos */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1 mb-3">
              <p className={`text-xs ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>
                Mostrando {currentInactiveUsers.length} de {inactiveUsers.length} usuarios
              </p>
              {inactiveUsers.length > itemsPerPage && (
                <p className={`text-xs ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>
                  Página {inactiveCurrentPage} de {inactiveTotalPages}
                </p>
              )}
            </div>

            {/* 🔹 Tabla personalizada para usuarios inactivos - MÁS COMPACTA */}
            <div className="overflow-x-auto">
              <div className="min-w-[500px] sm:min-w-full">
                {currentInactiveUsers.length > 0 ? (
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-600 text-xs sm:text-sm">
                    <thead className={`${
                      theme === "dark" ? "bg-gray-700" : "bg-gray-50"
                    }`}>
                      <tr>
                        {inactiveHeaders.map((header, index) => (
                          <th
                            key={index}
                            className={`px-2 sm:px-3 py-2 text-left font-medium uppercase tracking-wider ${
                              theme === "dark" 
                                ? "text-gray-300" 
                                : "text-gray-500"
                            } ${header === "Email" ? "min-w-[120px] sm:min-w-[150px]" : "min-w-[80px]"}`}
                          >
                            {header}
                          </th>
                        ))}
                        <th className={`px-2 sm:px-3 py-2 text-left font-medium uppercase tracking-wider ${
                          theme === "dark" ? "text-gray-300" : "text-gray-500"
                        } min-w-[100px]`}>
                          Acciones
                        </th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${
                      theme === "dark" 
                        ? "divide-gray-600 bg-gray-800" 
                        : "divide-gray-200 bg-white"
                    }`}>
                      {currentInactiveUsers.map((user, index) => (
                        <tr 
                          key={index} 
                          className={`${
                            theme === "dark" 
                              ? "hover:bg-gray-700" 
                              : "hover:bg-gray-50"
                          }`}
                        >
                          <td className={`px-2 sm:px-3 py-2 ${
                            theme === "dark" ? "text-white" : "text-gray-900"
                          } break-words max-w-[120px] sm:max-w-[150px]`}>
                            <span className="truncate block" title={user.email}>
                              {user.email}
                            </span>
                          </td>
                          <td className={`px-2 sm:px-3 py-2 whitespace-nowrap ${
                            theme === "dark" ? "text-white" : "text-gray-900"
                          }`}>
                            {user.full_name || user.nombre || "-"}
                          </td>
                          <td className={`px-2 sm:px-3 py-2 whitespace-nowrap ${
                            theme === "dark" ? "text-white" : "text-gray-900"
                          }`}>
                            Sí
                          </td>
                          <td className={`px-2 sm:px-3 py-2 whitespace-nowrap ${
                            theme === "dark" ? "text-white" : "text-gray-900"
                          }`}>
                            {user.is_verified ? "Sí" : "No"}
                          </td>
                          <td className="px-2 sm:px-3 py-2 whitespace-nowrap">
                            <button
                              onClick={() => handleReactivate(user)}
                              className={`px-2 sm:px-3 py-1 rounded-lg font-medium text-xs ${
                                theme === "dark"
                                  ? "bg-green-600 hover:bg-green-700 text-white"
                                  : "bg-green-500 hover:bg-green-600 text-white"
                              }`}
                            >
                              Reactivar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className={`text-center py-6 text-sm ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}>
                    No hay usuarios desactivados.
                  </div>
                )}
              </div>
            </div>

            {/* Controles de paginación para inactivos */}
            {inactiveUsers.length > itemsPerPage && (
              <div className="flex flex-col sm:flex-row justify-center items-center gap-2 mt-3 sm:mt-4">
                <button
                  onClick={prevInactivePage}
                  disabled={inactiveCurrentPage === 1}
                  className={`px-2 sm:px-3 py-1 rounded-lg font-medium w-full sm:w-auto text-xs ${
                    inactiveCurrentPage === 1
                      ? theme === "dark"
                        ? "bg-gray-700 cursor-not-allowed text-gray-500"
                        : "bg-gray-300 cursor-not-allowed text-gray-500"
                      : theme === "dark"
                      ? "bg-orange-600 hover:bg-orange-700 text-white"
                      : "bg-orange-500 hover:bg-orange-600 text-white"
                  }`}
                >
                  ← Anterior
                </button>

                <div className="flex gap-1 flex-wrap justify-center">
                  {Array.from({ length: Math.min(inactiveTotalPages, 5) }, (_, i) => {
                    let pageNumber;
                    if (inactiveTotalPages <= 5) {
                      pageNumber = i + 1;
                    } else if (inactiveCurrentPage <= 3) {
                      pageNumber = i + 1;
                    } else if (inactiveCurrentPage >= inactiveTotalPages - 2) {
                      pageNumber = inactiveTotalPages - 4 + i;
                    } else {
                      pageNumber = inactiveCurrentPage - 2 + i;
                    }

                    return (
                      <button
                        key={pageNumber}
                        onClick={() => goToInactivePage(pageNumber)}
                        className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg font-medium text-xs ${
                          inactiveCurrentPage === pageNumber
                            ? theme === "dark"
                              ? "bg-orange-600 text-white"
                              : "bg-orange-500 text-white"
                            : theme === "dark"
                            ? "bg-gray-700 hover:bg-gray-600 text-white"
                            : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={nextInactivePage}
                  disabled={inactiveCurrentPage === inactiveTotalPages}
                  className={`px-2 sm:px-3 py-1 rounded-lg font-medium w-full sm:w-auto text-xs ${
                    inactiveCurrentPage === inactiveTotalPages
                      ? theme === "dark"
                        ? "bg-gray-700 cursor-not-allowed text-gray-500"
                        : "bg-gray-300 cursor-not-allowed text-gray-500"
                      : theme === "dark"
                      ? "bg-orange-600 hover:bg-orange-700 text-white"
                      : "bg-orange-500 hover:bg-orange-600 text-white"
                  }`}
                >
                  Siguiente →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}