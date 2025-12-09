import React, { useState, useEffect } from "react";
import apiV1 from "../utils/apiV1";
import BB8ThemeToggle from "../components/BB8ThemeToggle";
import ModernTable from "../components/ModernTable";
import RegisterButton from "../components/RegisterButton";

export default function ManageMotors() {
  const [motors, setMotors] = useState([]);
  const [plcs, setPlcs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingMotor, setEditingMotor] = useState(null);
  const [theme, setTheme] = useState("dark");

  // Campos formulario
  const [name, setName] = useState("");
  const [coilAddress, setCoilAddress] = useState("");
  const [location, setLocation] = useState("Data Center");
  const [description, setDescription] = useState("");
  const [plcId, setPlcId] = useState("");

  // Estados para paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  // 🔹 Cargar motores
  const fetchMotors = async () => {
    try {
      setLoading(true);
      const res = await apiV1.get("/motors");
      setMotors(res.data);
    } catch (err) {
      console.error("Error cargando motores:", err);
      alert("❌ Error cargando motores");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Cargar PLCs para selector
  const fetchPLCs = async () => {
    try {
      const res = await apiV1.get("/plcs");
      setPlcs(res.data);
    } catch (err) {
      console.error("Error cargando PLCs:", err);
    }
  };

  useEffect(() => {
    fetchMotors();
    fetchPLCs();
  }, []);

  // 🔹 Modo oscuro/claro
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

  // Abrir modal
  const openModal = (motor = null) => {
    setEditingMotor(motor);
    if (motor) {
      setName(motor.name);
      setCoilAddress(motor.coil_address);
      setLocation(motor.location);
      setDescription(motor.description || "");
      setPlcId(motor.plc_id || "");
    } else {
      setName("");
      setCoilAddress("");
      setLocation("Data Center");
      setDescription("");
      setPlcId("");
    }
    setShowModal(true);
  };

  // Eliminar
  const handleDelete = async (motor) => {
    if (!window.confirm("¿Seguro que deseas eliminar este motor?")) return;
    try {
      await apiV1.delete(`/motors/${motor.motor_id}`);
      alert("✅ Motor eliminado correctamente");
      fetchMotors();
      // Resetear a página 1 si la página actual queda vacía
      const remainingMotors = motors.filter(m => m.motor_id !== motor.motor_id);
      const totalPages = Math.ceil(remainingMotors.length / itemsPerPage);
      if (currentPage > totalPages && totalPages > 0) {
        setCurrentPage(totalPages);
      }
    } catch (err) {
      alert("❌ No se pudo eliminar el motor");
    }
  };

  // Guardar (crear/editar)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { name, coil_address: coilAddress, location, description, plc_id: plcId || null };
    try {
      if (editingMotor) {
        await apiV1.put(`/motors/${editingMotor.motor_id}`, payload);
        alert("✅ Motor actualizado correctamente");
      } else {
        await apiV1.post("/motors", payload);
        alert("✅ Motor creado correctamente");
      }
      setShowModal(false);
      fetchMotors();
    } catch (err) {
      alert("❌ Error al guardar motor");
    }
  };

  // Función para obtener el nombre del PLC asignado
  const getPlcName = (motor) => {
    if (!motor.plc_id) return "Sin PLC";
    const plc = plcs.find(p => p.plc_id === motor.plc_id);
    return plc ? `${plc.name} (${plc.ip_address})` : "PLC no encontrado";
  };

  // 🔹 Lógica de paginación
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentMotors = motors.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(motors.length / itemsPerPage);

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

  // 🔹 Preparar datos para la tabla moderna
  const tableData = currentMotors.map(motor => ({
    nombre: motor.name,
    dirección_coil: motor.coil_address || "No especificado",
    ubicación: motor.location || "Data Center",
    plc_asignado: getPlcName(motor),
    descripción: motor.description || "Sin descripción",
    // Guardamos el objeto original para las acciones
    _original: motor
  }));

  const headers = ["Nombre", "Dirección Coil", "Ubicación", "PLC Asignado", "Descripción"];

  if (loading)
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        theme === "dark" ? "bg-gray-900" : "bg-gray-50"
      }`}>
        <p className={`text-lg ${
          theme === "dark" ? "text-blue-400" : "text-blue-600"
        }`}>
          Cargando motores...
        </p>
      </div>
    );

  return (
    <div
      className={`p-4 sm:p-6 min-h-screen ${
        theme === "dark" ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"
      }`}
    >
      {/* 🔹 Barra superior */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-blue-400">
          ⚙️ Gestión de Motores
        </h2>
        <div className="flex gap-2 sm:gap-3 items-center w-full sm:w-auto">
          <RegisterButton 
            onClick={() => openModal()} 
            size="small"
            className="flex-1 sm:flex-none"
          >
            Registrar
          </RegisterButton>
          
          <BB8ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </div>

      {/* 🔹 Información de paginación */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
        <p className={`text-sm ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>
          Mostrando {currentMotors.length} de {motors.length} motores
        </p>
        {motors.length > itemsPerPage && (
          <p className={`text-sm ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>
            Página {currentPage} de {totalPages}
          </p>
        )}
      </div>

      {/* 🔹 Nueva Tabla Moderna */}
      <div className="overflow-x-auto">
        <ModernTable
          title="Motores Registrados"
          headers={headers}
          data={tableData}
          theme={theme}
          onEdit={(row) => openModal(row._original)}
          onDelete={(row) => handleDelete(row._original)}
          emptyMessage="No hay motores registrados."
        />
      </div>

      {/* 🔹 Controles de paginación */}
      {motors.length > itemsPerPage && (
        <div className="flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-4 mt-6">
          {/* Botón Anterior */}
          <button
            onClick={prevPage}
            disabled={currentPage === 1}
            className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all w-full sm:w-auto text-sm sm:text-base ${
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

          {/* Indicadores de página (máximo 5 páginas visibles) */}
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
                  className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg font-medium transition-all text-xs sm:text-sm ${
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

          {/* Botón Siguiente */}
          <button
            onClick={nextPage}
            disabled={currentPage === totalPages}
            className={`px-3 sm:px-4 py-2 rounded-lg font-medium transition-all w-full sm:w-auto text-sm sm:text-base ${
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

      {/* 🔹 Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div
            className={`p-4 sm:p-6 rounded-xl w-full max-w-md sm:max-w-lg shadow-lg ${
              theme === "dark" ? "bg-gray-800 text-white" : "bg-white"
            }`}
          >
            <h3 className="text-xl sm:text-2xl font-bold mb-4 text-center text-blue-400">
              {editingMotor ? "✏️ Editar Motor" : "➕ Nuevo Motor"}
            </h3>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:gap-4">
              <input
                className={`input w-full text-sm sm:text-base ${
                  theme === "dark" 
                    ? "bg-gray-700 border-gray-600 text-white" 
                    : "bg-white border-gray-300 text-gray-900"
                }`}
                placeholder="Nombre del Motor"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                className={`input w-full text-sm sm:text-base ${
                  theme === "dark" 
                    ? "bg-gray-700 border-gray-600 text-white" 
                    : "bg-white border-gray-300 text-gray-900"
                }`}
                placeholder="Dirección Coil"
                value={coilAddress}
                onChange={(e) => setCoilAddress(e.target.value)}
                required
              />
              <input
                className={`input w-full text-sm sm:text-base ${
                  theme === "dark" 
                    ? "bg-gray-700 border-gray-600 text-white" 
                    : "bg-white border-gray-300 text-gray-900"
                }`}
                placeholder="Ubicación"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
              <input
                className={`input w-full text-sm sm:text-base ${
                  theme === "dark" 
                    ? "bg-gray-700 border-gray-600 text-white" 
                    : "bg-white border-gray-300 text-gray-900"
                }`}
                placeholder="Descripción"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
              
              {/* Selector de PLC */}
              <select
                className={`select w-full text-sm sm:text-base ${
                  theme === "dark" 
                    ? "bg-gray-700 border-gray-600 text-white" 
                    : "bg-white border-gray-300 text-gray-900"
                }`}
                value={plcId}
                onChange={(e) => setPlcId(Number(e.target.value))}
              >
                <option value="">Sin PLC asignado</option>
                {plcs.map((p) => (
                  <option key={p.plc_id} value={p.plc_id}>
                    {p.name} — {p.ip_address}
                  </option>
                ))}
              </select>

              <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 mt-4">
                <button
                  type="button"
                  className={`btn btn-sm flex-1 sm:flex-none ${
                    theme === "dark" 
                      ? "bg-gray-600 hover:bg-gray-500 text-white border-gray-500" 
                      : "bg-gray-200 hover:bg-gray-300 text-gray-700 border-gray-300"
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
                  {editingMotor ? "Guardar cambios" : "Registrar"}
                </RegisterButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}