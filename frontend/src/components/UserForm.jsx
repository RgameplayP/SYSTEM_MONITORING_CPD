// frontend/src/components/UserForm.jsx
import { useState, useEffect } from "react";

export default function UserForm({ onSave, editingUser }) {
  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
  });

  useEffect(() => {
    if (editingUser) {
      setForm({
        email: editingUser.email,
        full_name: editingUser.full_name || "",
        password: "",
      });
    } else {
      setForm({ email: "", password: "", full_name: "" });
    }
  }, [editingUser]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-4 rounded-lg shadow-md mb-6 w-full max-w-md"
    >
      <h2 className="text-xl font-semibold mb-4">
        {editingUser ? "Editar Usuario" : "Registrar Usuario"}
      </h2>

      <div className="mb-3">
        <label className="block text-gray-700 mb-1">Nombre completo</label>
        <input
          type="text"
          name="full_name"
          value={form.full_name}
          onChange={handleChange}
          className="border w-full p-2 rounded"
          required
        />
      </div>

      <div className="mb-3">
        <label className="block text-gray-700 mb-1">Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          className="border w-full p-2 rounded"
          required
        />
      </div>

      {!editingUser && (
        <div className="mb-3">
          <label className="block text-gray-700 mb-1">Contraseña</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            className="border w-full p-2 rounded"
            required
          />
        </div>
      )}

      <button
        type="submit"
        className="bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition"
      >
        {editingUser ? "Actualizar" : "Registrar"}
      </button>
    </form>
  );
}
