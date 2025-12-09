// src/pages/UsersPage.jsx
import { useEffect, useState } from "react";
import api from "../utils/api";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");

  const getUsers = async () => {
    const res = await api.get("/users/");
    setUsers(res.data);
  };

  const deleteUser = async (email) => {
    await api.delete(`/users/${email}`);
    getUsers();
  };

  const createUser = async (e) => {
    e.preventDefault();
    await api.post("/auth/register", {
      email,
      full_name: fullName,
      password: "123456", // temporal
    });
    setEmail("");
    setFullName("");
    getUsers();
  };

  useEffect(() => {
    getUsers();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Usuarios del Sistema</h1>

      {/* Formulario */}
      <form onSubmit={createUser} className="mb-6 space-x-2">
        <input
          type="email"
          placeholder="Email"
          className="border p-2"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Nombre Completo"
          className="border p-2"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />

        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          Crear Usuario
        </button>
      </form>

      {/* Tabla */}
      <table className="w-full bg-white shadow border">
        <thead>
          <tr className="bg-gray-200 text-left">
            <th className="p-2 border">Email</th>
            <th className="p-2 border">Nombre</th>
            <th className="p-2 border">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.email}>
              <td className="p-2 border">{u.email}</td>
              <td className="p-2 border">{u.full_name}</td>
              <td className="p-2 border">
                <button
                  onClick={() => deleteUser(u.email)}
                  className="bg-red-600 text-white px-2 py-1 rounded"
                >
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
