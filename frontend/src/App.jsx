// src/App.jsx
import { useState } from "react";
import Productos from "./components/Productos.jsx";
import Usuarios from "./components/Usuarios.jsx";

export default function App() {
  const [tab, setTab] = useState("productos");

  return (
    <div className="container py-4">
      <h1 className="mb-4">Práctico Integrador: React + Node.js</h1>

      <ul className="nav nav-tabs mb-3">
        <li className="nav-item">
          <button
            className={`nav-link ${tab === "productos" ? "active" : ""}`}
            onClick={() => setTab("productos")}
          >
            Productos
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${tab === "usuarios" ? "active" : ""}`}
            onClick={() => setTab("usuarios")}
          >
            Usuarios
          </button>
        </li>
      </ul>

      {tab === "productos" ? <Productos /> : <Usuarios />}
    </div>
  );
}
