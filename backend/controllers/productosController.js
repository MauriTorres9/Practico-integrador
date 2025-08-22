const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', 'data', 'productos.json');

// Helpers de persistencia
const readJSON = () => {
  if (!fs.existsSync(DATA_PATH)) fs.writeFileSync(DATA_PATH, '[]', 'utf-8');
  const raw = fs.readFileSync(DATA_PATH, 'utf-8') || '[]';
  return JSON.parse(raw);
};

const writeJSON = (data) => {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8');
};

// CRUD
const getProductos = (req, res) => {
  const productos = readJSON();
  res.json(productos);
};

const getProductoById = (req, res) => {
  const { id } = req.params;
  const productos = readJSON();
  const prod = productos.find(p => String(p.id) === String(id));
  if (!prod) return res.status(404).json({ error: 'Producto no encontrado' });
  res.json(prod);
};

const crearProducto = (req, res) => {
  const { nombre, precio } = req.body;

  if (!nombre || typeof nombre !== 'string') {
    return res.status(400).json({ error: 'El campo "nombre" es obligatorio (string)' });
  }
  const precioNum = Number(precio);
  if (Number.isNaN(precioNum) || precioNum < 0) {
    return res.status(400).json({ error: 'El campo "precio" debe ser un número >= 0' });
  }

  const productos = readJSON();
  const nextId = productos.length ? Math.max(...productos.map(p => Number(p.id))) + 1 : 1;

  const nuevo = {
    id: nextId,
    nombre: nombre.trim(),
    precio: precioNum,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  productos.push(nuevo);
  writeJSON(productos);
  res.status(201).json(nuevo);
};

const actualizarProducto = (req, res) => {
  const { id } = req.params;
  const { nombre, precio } = req.body;

  const productos = readJSON();
  const idx = productos.findIndex(p => String(p.id) === String(id));
  if (idx === -1) return res.status(404).json({ error: 'Producto no encontrado' });

  // Validaciones opcionales solo si vienen campos
  if (nombre !== undefined) {
    if (typeof nombre !== 'string' || !nombre.trim()) {
      return res.status(400).json({ error: 'Si envías "nombre", debe ser un string no vacío' });
    }
    productos[idx].nombre = nombre.trim();
  }

  if (precio !== undefined) {
    const precioNum = Number(precio);
    if (Number.isNaN(precioNum) || precioNum < 0) {
      return res.status(400).json({ error: 'Si envías "precio", debe ser un número >= 0' });
    }
    productos[idx].precio = precioNum;
  }

  productos[idx].updatedAt = new Date().toISOString();
  writeJSON(productos);
  res.json(productos[idx]);
};

const eliminarProducto = (req, res) => {
  const { id } = req.params;
  const productos = readJSON();
  const idx = productos.findIndex(p => String(p.id) === String(id));
  if (idx === -1) return res.status(404).json({ error: 'Producto no encontrado' });

  const eliminado = productos.splice(idx, 1)[0];
  writeJSON(productos);
  res.json({ ok: true, eliminado });
};

module.exports = {
  getProductos,
  getProductoById,
  crearProducto,
  actualizarProducto,
  eliminarProducto,
};
