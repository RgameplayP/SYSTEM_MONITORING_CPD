// UserForm.stories.jsx
import React from "react";
import UserForm from "../components/UserForm";

export default {
  title: "Components/UserForm",
  component: UserForm,
};

/* ----------------------------------------------------
   Función mock para recibir datos
---------------------------------------------------- */
const mockOnSave = (data) => {
  alert("Datos enviados:\n" + JSON.stringify(data, null, 2));
};

/* ----------------------------------------------------
   Default (Registrar Usuario)
---------------------------------------------------- */
export const Default = () => (
  <div className="bg-gray-100 min-h-screen flex items-center justify-center p-10">
    <UserForm onSave={mockOnSave} />
  </div>
);

/* ----------------------------------------------------
   Modo Edición (con usuario cargado)
---------------------------------------------------- */
export const EditingUser = () => {
  const editingUser = {
    full_name: "Juan Pérez",
    email: "juan@example.com",
  };

  return (
    <div className="bg-gray-100 min-h-screen flex items-center justify-center p-10">
      <UserForm onSave={mockOnSave} editingUser={editingUser} />
    </div>
  );
};

/* ----------------------------------------------------
   Modo Oscuro
---------------------------------------------------- */
export const DarkMode = () => {
  const editingUser = {
    full_name: "Ana Gómez",
    email: "ana@example.com",
  };

  return (
    <div className="dark bg-gray-900 min-h-screen flex items-center justify-center p-10 text-white">
      <UserForm onSave={mockOnSave} editingUser={editingUser} />
    </div>
  );
};
