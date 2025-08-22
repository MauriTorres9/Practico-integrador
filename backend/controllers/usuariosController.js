const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', 'data', 'usuarios.json');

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
const getUsuarios = (_req, res) => {
  const usuarios = readJSON();
  res.json(usuarios);
};

const getUsuarioById = (req, res) => {
  const { id } = req.params;
  const usuarios = readJSON();
  const user = usuarios.find(u => String(u.id) === String(id));
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
  res.json(user);
};

const crearUsuario = (req, res) => {
  const { nombre, email, edad } = req.body;

  if (!nombre || typeof nombre !== 'string') {
    return res.status(400).json({ error: 'El campo "nombre" es obligatorio (string)' });
  }
  const emailOk = typeof email === 'string' && /\S+@\S+\.\S+/.test(email);
  if (!emailOk) {
    return res.status(400).json({ error: 'El campo "email" es obligatorio y debe tener formato válido' });
  }
  const edadNum = Number(edad);
  if (Number.isNaN(edadNum) || edadNum < 0) {
    return res.status(400).json({ error: 'El campo "edad" debe ser un número >= 0' });
  }

  const usuarios = readJSON();
  const nextId = usuarios.length ? Math.max(...usuarios.map(u => Number(u.id))) + 1 : 1;

  const nuevo = {
    id: nextId,
    nombre: nombre.trim(),
    email: email.trim().toLowerCase(),
    edad: edadNum,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  usuarios.push(nuevo);
  writeJSON(usuarios);
  res.status(201).json(nuevo);
};

const actualizarUsuario = (req, res) => {
  const { id } = req.params;
  const { nombre, email, edad } = req.body;

  const usuarios = readJSON();
  const idx = usuarios.findIndex(u => String(u.id) === String(id));
  if (idx === -1) return res.status(404).json({ error: 'Usuario no encontrado' });

  if (nombre !== undefined) {
    if (typeof nombre !== 'string' || !nombre.trim()) {
      return res.status(400).json({ error: 'Si envías "nombre", debe ser un string no vacío' });
    }
    usuarios[idx].nombre = nombre.trim();
  }

  if (email !== undefined) {
    const ok = typeof email === 'string' && /\S+@\S+\.\S+/.test(email);
    if (!ok) return res.status(400).json({ error: 'Si envías "email", debe tener formato válido' });
    usuarios[idx].email = email.trim().toLowerCase();
  }

  if (edad !== undefined) {
    const edadNum = Number(edad);
    if (Number.isNaN(edadNum) || edadNum < 0) {
      return res.status(400).json({ error: 'Si envías "edad", debe ser un número >= 0' });
    }
    usuarios[idx].edad = edadNum;
  }

  usuarios[idx].updatedAt = new Date().toISOString();
  writeJSON(usuarios);
  res.json(usuarios[idx]);
};

const eliminarUsuario = (req, res) => {
  const { id } = req.params;
  const usuarios = readJSON();
  const idx = usuarios.findIndex(u => String(u.id) === String(id));
  if (idx === -1) return res.status(404).json({ error: 'Usuario no encontrado' });

  const eliminado = usuarios.splice(idx, 1)[0];
  writeJSON(usuarios);
  res.json({ ok: true, eliminado });
};

module.exports = {
  getUsuarios,
  getUsuarioById,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
};
