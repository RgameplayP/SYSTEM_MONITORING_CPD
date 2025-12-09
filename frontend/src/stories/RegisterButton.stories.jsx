// RegisterButton.stories.jsx
import React from "react";
import RegisterButton from "../components/RegisterButton";

export default {
  title: "Components/RegisterButton",
  component: RegisterButton,
};

/* ----------------------------------------------------
   Default
---------------------------------------------------- */
export const Default = () => (
  <div className="bg-gray-100 min-h-screen flex items-center justify-center p-10">
    <RegisterButton onClick={() => alert("Registrar clickeado")} />
  </div>
);

/* ----------------------------------------------------
   Sizes (Small / Medium / Large)
---------------------------------------------------- */
export const Sizes = () => (
  <div className="bg-gray-100 min-h-screen flex flex-col gap-6 items-center justify-center p-10">
    <RegisterButton size="small">Pequeño</RegisterButton>
    <RegisterButton size="medium">Mediano</RegisterButton>
    <RegisterButton size="large">Grande</RegisterButton>
  </div>
);

/* ----------------------------------------------------
   Custom Label
---------------------------------------------------- */
export const CustomLabel = () => (
  <div className="bg-gray-100 min-h-screen flex items-center justify-center p-10">
    <RegisterButton>Agregar Usuario</RegisterButton>
  </div>
);
