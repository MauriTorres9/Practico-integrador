// src/components/Productos.jsx
import { useEffect, useState } from "react";
import { api } from "../services/api";
import { jsPDF } from "jspdf";

const money = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" });

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [form, setForm] = useState({ nombre: "", precio: "" });
  const [editId, setEditId] = useState(null);

  const traer = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/productos");
      setProductos(data);
      setErr("");
    } catch (e) {
      setErr("No se pudo cargar productos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { traer(); }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm({ nombre: "", precio: "" });
    setEditId(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");

    const precioNum = Number(form.precio);
    if (!form.nombre.trim()) return setErr('El "nombre" es obligatorio');
    if (Number.isNaN(precioNum) || precioNum < 0) return setErr('El "precio" debe ser número >= 0');

    try {
      if (editId) {
        await api.put(`/productos/${editId}`, { nombre: form.nombre.trim(), precio: precioNum });
      } else {
        await api.post("/productos", { nombre: form.nombre.trim(), precio: precioNum });
      }
      await traer();
      resetForm();
    } catch (e) {
      setErr(e?.response?.data?.error || "Error guardando producto");
    }
  };

  const onEdit = (p) => {
    setEditId(p.id);
    setForm({ nombre: p.nombre, precio: String(p.precio) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onDelete = async (id) => {
    if (!confirm("¿Eliminar este producto?")) return;
    try {
      await api.delete(`/productos/${id}`);
      setProductos(prev => prev.filter(p => p.id !== id));
    } catch (e) {
      setErr(e?.response?.data?.error || "Error eliminando producto");
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const LM = 40;      // left margin
    const RM = 40;      // right margin
    const PAGE_W = 595; // A4 width in pt
    let y = 60;

    doc.setFontSize(18);
    doc.text("Listado de Productos", LM, y);
    y += 20;

    doc.setFontSize(12);
    doc.text("ID", LM, y);
    doc.text("Nombre", LM + 40, y);
    doc.text("Precio", PAGE_W - RM, y, { align: "right" });
    y += 10;
    doc.line(LM, y, PAGE_W - RM, y);
    y += 14;

    productos.forEach(p => {
      if (y > 780) { // salto de página
        doc.addPage(); y = 60;
      }
      doc.text(String(p.id), LM, y);
      doc.text(p.nombre, LM + 40, y);
      doc.text(money.format(Number(p.precio)), PAGE_W - RM, y, { align: "right" });
      y += 18;
    });

    doc.save("productos.pdf");
  };

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 m-0">Productos</h2>
          <button className="btn btn-outline-secondary" onClick={exportPDF}>
            Exportar PDF
          </button>
        </div>

        {err && <div className="alert alert-danger py-2">{err}</div>}

        <form onSubmit={onSubmit} className="row g-3 mb-4">
          <div className="col-md-6">
            <label className="form-label">Nombre</label>
            <input
              type="text"
              name="nombre"
              className="form-control"
              value={form.nombre}
              onChange={onChange}
              placeholder="Ej: Notebook"
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label">Precio</label>
            <input
              type="number"
              step="0.01"
              name="precio"
              className="form-control"
              value={form.precio}
              onChange={onChange}
              placeholder="Ej: 150000"
              required
            />
          </div>
          <div className="col-md-3 d-flex align-items-end gap-2">
            <button type="submit" className="btn btn-primary">
              {editId ? "Guardar cambios" : "Agregar"}
            </button>
            {editId && (
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancelar
              </button>
            )}
          </div>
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
                  <th style={{width: 160}}>Precio</th>
                  <th style={{width: 160}} className="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productos.length === 0 ? (
                  <tr><td colSpan="4" className="text-center text-muted">Sin productos</td></tr>
                ) : productos.map(p => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.nombre}</td>
                    <td>{money.format(Number(p.precio))}</td>
                    <td className="text-end">
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => onEdit(p)}>
                        Editar
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(p.id)}>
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
