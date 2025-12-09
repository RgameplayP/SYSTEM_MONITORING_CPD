// src/components/Navbar.jsx
import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  const goBack = () => {
    try {
      navigate(-1);
    } catch {
      window.history.back();
    }
  };

  const goForward = () => {
    try {
      navigate(1);
    } catch {
      window.history.forward();
    }
  };

  return (
    <header className="w-full bg-base-200 shadow-sm">
      <div className="container mx-auto p-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={goBack}
            aria-label="Atrás"
            title="Atrás"
            className="btn btn-ghost btn-sm"
          >
            ←
          </button>

          <button
            onClick={goForward}
            aria-label="Adelante"
            title="Adelante"
            className="btn btn-ghost btn-sm"
          >
            →
          </button>

          <Link to="/" className="ml-3 btn btn-ghost text-lg font-semibold">
            Sistema Login
          </Link>
        </div>

        <nav className="flex items-center gap-2">
          <Link to="/dashboard" className="btn btn-ghost btn-sm">
            Dashboard
          </Link>
          <Link to="/admin" className="btn btn-ghost btn-sm">
            Admin
          </Link>
          <Link to="/login" className="btn btn-ghost btn-sm">
            Login
          </Link>
        </nav>
      </div>
    </header>
  );
}
