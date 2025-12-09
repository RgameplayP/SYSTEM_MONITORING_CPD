import React, { useState, useEffect, useCallback } from "react";
import apiV1 from "../utils/apiV1";
import BB8ThemeToggle from "../components/BB8ThemeToggle";
import ModernTable from "../components/ModernTable";
import RegisterButton from "../components/RegisterButton";

export default function ManageSensors() {
  const [sensors, setSensors] = useState([]);
  const [sensorTypes, setSensorTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSensor, setEditingSensor] = useState(null);
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "dark");

  // Campos del formulario
  const [form, setForm] = useState({
    name: "",
    tagAddress: "",
    location: "",
    unit: "°C",
    plcId: "",
    sensorTypeId: 1,
  });

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // 🔹 Fetch sensores
  const fetchSensors = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiV1.get("/sensors");
      const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setSensors(data);
    } catch (err) {
      console.error("Error cargando sensores:", err);
      alert("❌ Error al cargar sensores");
    } finally {
      setLoading(false);
    }
  }, []);

  // 🔹 Fetch tipos de sensor
  const fetchSensorTypes = useCallback(async () => {
    try {
      const res = await apiV1.get("/sensors/types");
      const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setSensorTypes(data);
    } catch (err) {
      console.error("Error cargando tipos de sensor:", err);
    }
  }, []);

  useEffect(() => {
    fetchSensors();
    fetchSensorTypes();
    document.documentElement.setAttribute("data-theme", theme);
  }, [fetchSensors, fetchSensorTypes, theme]);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
  };

  // 🔹 Abrir modal
  const openModal = (sensor = null) => {
    setEditingSensor(sensor);
    setForm({
      name: sensor?.name || "",
      tagAddress: sensor?.tag_address || "",
      location: sensor?.location || "",
      unit: sensor?.unit || "°C",
      plcId: sensor?.plc_id || "",
      sensorTypeId: sensor?.sensor_type_id || 1,
    });
    setShowModal(true);
  };

  // 🔹 Eliminar sensor
  const handleDelete = async (sensor) => {
    if (!window.confirm("¿Seguro que deseas eliminar este sensor?")) return;
    try {
      await apiV1.delete(`/sensors/${sensor.sensor_id}`);
      alert("✅ Sensor eliminado correctamente");
      fetchSensors();
      const remainingSensors = sensors.filter(s => s.sensor_id !== sensor.sensor_id);
      const totalPages = Math.ceil(remainingSensors.length / itemsPerPage);
      if (currentPage > totalPages && totalPages > 0) setCurrentPage(totalPages);
    } catch (err) {
      console.error(err);
      alert("❌ No se pudo eliminar el sensor");
    }
  };

  // 🔹 Guardar sensor (crear o editar)
  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      tag_address: form.tagAddress,
      location: form.location,
      unit: form.unit,
      sensor_type_id: form.sensorTypeId,
      plc_id: form.plcId || null,
    };
    try {
      if (editingSensor) {
        await apiV1.put(`/sensors/${editingSensor.sensor_id}`, payload);
        alert("✅ Sensor actualizado correctamente");
      } else {
        await apiV1.post("/sensors", payload);
        alert("✅ Sensor creado correctamente");
      }
      setShowModal(false);
      fetchSensors();
    } catch (err) {
      console.error(err);
      alert("❌ Error al guardar sensor");
    }
  };

  // 🔹 Paginación
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentSensors = sensors.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(sensors.length / itemsPerPage);

  const nextPage = () => currentPage < totalPages && setCurrentPage(currentPage + 1);
  const prevPage = () => currentPage > 1 && setCurrentPage(currentPage - 1);
  const goToPage = (pageNumber) => setCurrentPage(pageNumber);

  // 🔹 Datos para tabla
  const tableData = currentSensors.map(sensor => ({
    nombre: sensor.name,
    tipo: sensor.sensor_type_code || "No especificado",
    tag: sensor.tag_address || "No especificado",
    ubicación: sensor.location || "No especificado",
    unidad: sensor.unit || "°C",
    _original: sensor
  }));

  const headers = ["Nombre", "Tipo", "Tag", "Ubicación", "Unidad"];

  if (loading) return (
    <div className={`min-h-screen flex items-center justify-center ${theme === "dark" ? "bg-gray-900" : "bg-gray-50"}`}>
      <p className={`text-lg ${theme === "dark" ? "text-blue-400" : "text-blue-600"}`}>
        {theme === "dark" ? "🌙 Cargando sensores..." : "☀️ Cargando sensores..."}
      </p>
    </div>
  );

  return (
    <div className={`p-4 sm:p-6 min-h-screen ${theme === "dark" ? "bg-gray-900 text-white" : "bg-gray-50 text-gray-900"}`}>
      {/* Barra superior */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-blue-400">🌡️ Gestión de Sensores</h2>
        <div className="flex gap-2 sm:gap-3 items-center w-full sm:w-auto">
          <RegisterButton onClick={() => openModal()} size="small" className="flex-1 sm:flex-none">
            Registrar
          </RegisterButton>
          <BB8ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </div>

      {/* Información de paginación */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
        <p className={`text-sm ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>
          Mostrando {currentSensors.length} de {sensors.length} sensores
        </p>
        {sensors.length > itemsPerPage && (
          <p className={`text-sm ${theme === "dark" ? "text-gray-300" : "text-gray-600"}`}>
            Página {currentPage} de {totalPages}
          </p>
        )}
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <ModernTable
          title="Sensores Registrados"
          headers={headers}
          data={tableData}
          theme={theme}
          onEdit={(row) => openModal(row._original)}
          onDelete={(row) => handleDelete(row._original)}
          emptyMessage="No hay sensores registrados."
        />
      </div>

      {/* Paginación botones */}
      {sensors.length > itemsPerPage && (
        <div className="flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-4 mt-6">
          <button onClick={prevPage} disabled={currentPage === 1} className={`px-3 sm:px-4 py-2 rounded-lg font-medium w-full sm:w-auto text-sm ${currentPage === 1 ? "bg-gray-700 cursor-not-allowed text-gray-500" : theme === "dark" ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-blue-500 hover:bg-blue-600 text-white"}`}>
            ← Anterior
          </button>
          <div className="flex gap-1 sm:gap-2 flex-wrap justify-center">
            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
              let pageNumber;
              if (totalPages <= 5) pageNumber = i + 1;
              else if (currentPage <= 3) pageNumber = i + 1;
              else if (currentPage >= totalPages - 2) pageNumber = totalPages - 4 + i;
              else pageNumber = currentPage - 2 + i;
              return (
                <button key={pageNumber} onClick={() => goToPage(pageNumber)} className={`w-8 h-8 sm:w-10 sm:h-10 rounded-lg font-medium text-xs sm:text-sm ${currentPage === pageNumber ? "bg-blue-600 text-white" : theme === "dark" ? "bg-gray-700 hover:bg-gray-600 text-white" : "bg-gray-200 hover:bg-gray-300 text-gray-700"}`}>
                  {pageNumber}
                </button>
              );
            })}
          </div>
          <button onClick={nextPage} disabled={currentPage === totalPages} className={`px-3 sm:px-4 py-2 rounded-lg font-medium w-full sm:w-auto text-sm ${currentPage === totalPages ? "bg-gray-700 cursor-not-allowed text-gray-500" : theme === "dark" ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-blue-500 hover:bg-blue-600 text-white"}`}>
            Siguiente →
          </button>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
          <div className={`p-4 sm:p-6 rounded-xl w-full max-w-md sm:max-w-lg shadow-lg ${theme === "dark" ? "bg-gray-800 text-white" : "bg-white"}`}>
            <h3 className="text-xl sm:text-2xl font-bold mb-4 text-center text-blue-400">
              {editingSensor ? "✏️ Editar Sensor" : "➕ Nuevo Sensor"}
            </h3>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:gap-4">
              <input className={`input w-full text-sm sm:text-base ${theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-900"}`} placeholder="Nombre del sensor" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              <input className={`input w-full text-sm sm:text-base ${theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-900"}`} placeholder="Tag Address" value={form.tagAddress} onChange={e => setForm({...form, tagAddress: e.target.value})} />
              <select className={`select w-full text-sm sm:text-base ${theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-900"}`} value={form.sensorTypeId} onChange={e => setForm({...form, sensorTypeId: Number(e.target.value)})} required>
                <option value="">Seleccionar tipo de sensor</option>
                {sensorTypes.map(t => <option key={t.sensor_type_id} value={t.sensor_type_id}>{t.code} — {t.description}</option>)}
              </select>
              <input className={`input w-full text-sm sm:text-base ${theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-900"}`} placeholder="Ubicación" value={form.location} onChange={e => setForm({...form, location: e.target.value})} required />
              <input className={`input w-full text-sm sm:text-base ${theme === "dark" ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-gray-300 text-gray-900"}`} placeholder="Unidad" value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} required />
              <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 mt-4">
                <button type="button" className={`btn btn-sm flex-1 sm:flex-none ${theme === "dark" ? "bg-gray-600 hover:bg-gray-500 text-white border-gray-500" : "bg-gray-200 hover:bg-gray-300 text-gray-700 border-gray-300"}`} onClick={() => setShowModal(false)}>Cancelar</button>
                <RegisterButton type="submit" size="small" className="flex-1 sm:flex-none">{editingSensor ? "Guardar cambios" : "Registrar"}</RegisterButton>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
