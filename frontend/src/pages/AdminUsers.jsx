import { useState, useEffect } from "react";
import apiV1 from "../utils/apiV1"; // tu instancia de Axios

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Función para cargar usuarios
  const fetchUsers = async () => {
    try {
      const res = await apiV1.get("/users"); // ajusta URL si es necesario
      console.log("Usuarios recibidos:", res.data); // 🔹 para verificar que llega info
      setUsers(res.data);
    } catch (err) {
      console.error("Error cargando usuarios:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(); // carga al montar el componente
  }, []);

  if (loading) return <p>Cargando usuarios...</p>;

  return (
    <div className="p-4 bg-gray-100 min-h-screen">
      <h2 className="text-2xl font-bold mb-4">Gestión de Usuarios</h2>

      {users.length === 0 ? (
        <p>No hay usuarios registrados</p>
      ) : (
        <table className="table-auto w-full border border-gray-300">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">Nombre</th>
              <th className="px-4 py-2">Rol</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u, i) => (
              <tr key={i} className="text-center border-t border-gray-300">
                <td className="px-4 py-2">{u.email}</td>
                <td className="px-4 py-2">{u.full_name || "-"}</td>
                <td className="px-4 py-2">{u.roles?.join(", ") || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default AdminUsers;
