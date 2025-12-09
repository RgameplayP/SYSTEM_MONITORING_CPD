import React, { useState } from "react";
import api from "../utils/api";

export default function GestionarUsuarios() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/v1/users");
      setUsers(res.data);
    } catch (err) {
      console.error("Error al obtener usuarios:", err);
      alert("No se pudieron cargar los usuarios");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-200 p-10">
      <h1 className="text-2xl font-bold mb-6 text-center">
        👥 Gestión de Usuarios
      </h1>

      <div className="flex justify-center mb-6">
        <button onClick={fetchUsers} className="btn btn-primary">
          {loading ? "Cargando..." : "Listar Usuarios"}
        </button>
      </div>

      {users.length > 0 && (
        <div className="overflow-x-auto">
          <table className="table w-full bg-white shadow-lg">
            <thead>
              <tr className="bg-primary text-white">
                <th>Email</th>
                <th>Nombre Completo</th>
                <th>Rol</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={i}>
                  <td>{u.email}</td>
                  <td>{u.full_name || "—"}</td>
                  <td>{u.role_name || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {users.length === 0 && !loading && (
        <p className="text-center text-gray-500 mt-6">
          Presiona el botón para listar los usuarios.
        </p>
      )}
    </div>
  );
}
