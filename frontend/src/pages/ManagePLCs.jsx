import React, { useState, useEffect } from "react";
import apiV1 from "../utils/apiV1";
import BB8ThemeToggle from "../components/BB8ThemeToggle";
import ModernTable from "../components/ModernTable";
import RegisterButton from "../components/RegisterButton";

export default function ManagePLCs() {
  const [plcs, setPlcs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState("dark");
  const [showModal, setShowModal] = useState(false);
  const [editingPLC, setEditingPLC] = useState(null);

  // Campos de formulario
  const [name, setName] = useState("");
  const [ipAddress, setIpAddress] = useState("");
  const [protocol, setProtocol] = useState("");
  const [location, setLocation] = useState("DATA CENTER");

  // Estados para paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);

  // 🔹 Inicializar tema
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

  // 🔹 Cargar PLCs
  const fetchPLCs = async () => {
    try {
      setLoading(true);
      const res = await apiV1.get("/plcs");
      setPlcs(res.data);
    } catch (err) {
      console.error("Error cargando PLCs:", err);
      alert("❌ Error cargando PLCs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPLCs();
  }, []);

  // 🔹 Abrir modal
  const openModal = (plc = null) => {
    setEditingPLC(plc);
    if (plc) {
      setName(plc.name);
      setIpAddress(plc.ip_address);
      setProtocol(plc.protocol);
      setLocation(plc.location);
    } else {
      setName("");
      setIpAddress("");
      setProtocol("");
      setLocation("DATA CENTER");
    }
    setShowModal(true);
  };

  // 🔹 Eliminar PLC
  const handleDelete = async (plc) => {
    if (!window.confirm("¿Seguro que deseas eliminar este PLC?")) return;
    try {
      await apiV1.delete(`/plcs/${plc.plc_id}`);
      alert("✅ PLC eliminado correctamente");
      fetchPLCs();
      // Resetear a página 1 si la página actual queda vacía
      const remainingPLCs = plcs.filter(p => p.plc_id !== plc.plc_id);
      const totalPages = Math.ceil(remainingPLCs.length / itemsPerPage);
      if (currentPage > totalPages && totalPages > 0) {
        setCurrentPage(totalPages);
      }
    } catch (err) {
      console.error("Error eliminando PLC:", err);
      alert("❌ No se pudo eliminar el PLC");
    }
  };

  // 🔹 Guardar / Editar
  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { name, ip_address: ipAddress, protocol, location };

    try {
      if (editingPLC) {
        await apiV1.put(`/plcs/${editingPLC.plc_id}`, payload);
        alert("✅ PLC actualizado correctamente");
      } else {
        await apiV1.post("/plcs", payload);
        alert("✅ PLC creado correctamente");
      }
      setShowModal(false);
      fetchPLCs();
    } catch (err) {
      console.error("Error guardando PLC:", err);
      alert("❌ Error al guardar PLC");
    }
  };

  // 🔹 Lógica de paginación
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentPLCs = plcs.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(plcs.length / itemsPerPage);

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

  // 🔹 Preparar datos para la tabla moderna - CORREGIDO
  const tableData = currentPLCs.map(plc => ({
    nombre_del_plc: plc.name,
    dirección_ip: plc.ip_address,
    protocolo: plc.protocol || "No especificado",
    ubicación: plc.location || "DATA CENTER",
    // Guardamos el objeto original para las acciones
    _original: plc
  }));

  const headers = ["Nombre del PLC", "Dirección IP", "Protocolo", "Ubicación"];

  // 🔹 Vista mientras carga
  if (loading)
    return (
      <div className={`min-h-screen flex items-center justify-center ${
        theme === "dark" ? "bg-gray-900" : "bg-gray-50"
      }`}>
        <p className={`text-lg ${
          theme === "dark" ? "text-blue-400" : "text-blue-600"
        }`}>
          Cargando PLCs...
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
          ⚙️ Gestión de PLCs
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
          Mostrando {currentPLCs.length} de {plcs.length} PLCs
        </p>
        {plcs.length > itemsPerPage && (
          <p className={`text-sm ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>
            Página {currentPage} de {totalPages}
          </p>
        )}
      </div>

      {/* 🔹 Nueva Tabla Moderna */}
      <div className="overflow-x-auto">
        <ModernTable
          title="PLCs Registrados"
          headers={headers}
          data={tableData}
          theme={theme}
          onEdit={(row) => openModal(row._original)}
          onDelete={(row) => handleDelete(row._original)}
          emptyMessage="No hay PLCs registrados."
        />
      </div>

      {/* 🔹 Controles de paginación */}
      {plcs.length > itemsPerPage && (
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

      {/* 🔹 Modal crear/editar */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div
            className={`p-4 sm:p-6 rounded-xl w-full max-w-md sm:max-w-lg shadow-lg ${
              theme === "dark" ? "bg-gray-800 text-white" : "bg-white"
            }`}
          >
            <h3 className="text-xl sm:text-2xl font-bold mb-4 text-center text-blue-400">
              {editingPLC ? "✏️ Editar PLC" : "➕ Registrar PLC"}
            </h3>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:gap-4">
              <input
                className={`input w-full text-sm sm:text-base ${
                  theme === "dark" 
                    ? "bg-gray-700 border-gray-600 text-white" 
                    : "bg-white border-gray-300 text-gray-900"
                }`}
                placeholder="Nombre del PLC"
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
                placeholder="Dirección IP"
                value={ipAddress}
                onChange={(e) => setIpAddress(e.target.value)}
                required
              />
              <select
                className={`select w-full text-sm sm:text-base ${
                  theme === "dark" 
                    ? "bg-gray-700 border-gray-600 text-white" 
                    : "bg-white border-gray-300 text-gray-900"
                }`}
                value={protocol}
                onChange={(e) => setProtocol(e.target.value)}
                required
              >
                <option value="">Seleccionar protocolo</option>
                <option value="MODBUS">MODBUS</option>
                <option value="OPC-UA">OPC-UA</option>
                <option value="PROFINET">PROFINET</option>
              </select>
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
                  {editingPLC ? "Guardar cambios" : "Registrar"}
                </RegisterButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}