// src/components/Usuarios.jsx
import { useEffect, useState } from "react";
import { api } from "../services/api";
import { jsPDF } from "jspdf";

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [form, setForm] = useState({ nombre: "", email: "", edad: "" });
  const [editId, setEditId] = useState(null);

  const traer = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/usuarios");
      setUsuarios(data);
      setErr("");
    } catch (e) {
      setErr("No se pudo cargar usuarios");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { traer(); }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm({ nombre: "", email: "", edad: "" });
    setEditId(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    const edadNum = Number(form.edad);

    if (!form.nombre.trim()) return setErr('El "nombre" es obligatorio');
    if (!/\S+@\S+\.\S+/.test(form.email)) return setErr('El "email" no es válido');
    if (Number.isNaN(edadNum) || edadNum < 0) return setErr('La "edad" debe ser número >= 0');

    try {
      if (editId) {
        await api.put(`/usuarios/${editId}`, {
          nombre: form.nombre.trim(),
          email: form.email.trim().toLowerCase(),
          edad: edadNum,
        });
      } else {
        await api.post("/usuarios", {
          nombre: form.nombre.trim(),
          email: form.email.trim().toLowerCase(),
          edad: edadNum,
        });
      }
      await traer();
      resetForm();
    } catch (e) {
      setErr(e?.response?.data?.error || "Error guardando usuario");
    }
  };

  const onEdit = (u) => {
    setEditId(u.id);
    setForm({
      nombre: u.nombre,
      email: u.email,
      edad: String(u.edad),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onDelete = async (id) => {
    if (!confirm("¿Eliminar este usuario?")) return;
    try {
      await api.delete(`/usuarios/${id}`);
      setUsuarios(prev => prev.filter(u => u.id !== id));
    } catch (e) {
      setErr(e?.response?.data?.error || "Error eliminando usuario");
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const LM = 40;
    const RM = 40;
    const PAGE_W = 595;
    let y = 60;

    doc.setFontSize(18);
    doc.text("Listado de Personas", LM, y);
    y += 20;

    doc.setFontSize(12);
    doc.text("ID", LM, y);
    doc.text("Nombre", LM + 40, y);
    doc.text("Email", LM + 220, y);
    doc.text("Edad", PAGE_W - RM, y, { align: "right" });
    y += 10;
    doc.line(LM, y, PAGE_W - RM, y);
    y += 14;

    usuarios.forEach(u => {
      if (y > 780) { doc.addPage(); y = 60; }
      doc.text(String(u.id), LM, y);
      doc.text(u.nombre, LM + 40, y);
      doc.text(u.email, LM + 220, y);
      doc.text(String(u.edad), PAGE_W - RM, y, { align: "right" });
      y += 18;
    });

    doc.save("personas.pdf");
  };

  return (
    <div className="card shadow-sm mt-4">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 m-0">Usuarios</h2>
          <button className="btn btn-outline-secondary" onClick={exportPDF}>
            Exportar PDF
          </button>
        </div>

        {err && <div className="alert alert-danger py-2">{err}</div>}

        <form onSubmit={onSubmit} className="row g-3 mb-4">
          <div className="col-md-4">
            <label className="form-label">Nombre</label>
            <input
              type="text"
              name="nombre"
              className="form-control"
              value={form.nombre}
              onChange={onChange}
              placeholder="Ej: Juan Pérez"
              required
            />
          </div>
          <div className="col-md-5">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              className="form-control"
              value={form.email}
              onChange={onChange}
              placeholder="ejemplo@mail.com"
              required
            />
          </div>
          <div className="col-md-2">
            <label className="form-label">Edad</label>
            <input
              type="number"
              name="edad"
              className="form-control"
              value={form.edad}
              onChange={onChange}
              placeholder="Ej: 25"
              min="0"
              required
            />
          </div>
          <div className="col-md-1 d-flex align-items-end">
            <button type="submit" className="btn btn-primary w-100">
              {editId ? "Guardar" : "Agregar"}
            </button>
          </div>
          {editId && (
            <div className="col-12">
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancelar edición
              </button>
            </div>
          )}
        </form>

        {loading ? (
          <div className="text-muted">Cargando...</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead>
                <tr>
                  <th style={{width: 60}}>ID</th>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th style={{width: 100}}>Edad</th>
                  <th style={{width: 160}} className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.length === 0 ? (
                  <tr><td colSpan="5" className="text-center text-muted">Sin usuarios</td></tr>
                ) : usuarios.map(u => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.nombre}</td>
                    <td>{u.email}</td>
                    <td>{u.edad}</td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => onEdit(u)}>
                        Editar
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(u.id)}>
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
