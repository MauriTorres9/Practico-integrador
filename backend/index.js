const express = require('express');
const cors = require('cors');

const app = express();

// Middlewares
app.use(cors());             // Permite llamadas desde el frontend
app.use(express.json());     // <-- CRUCIAL para parsear JSON del body

// Rutas
const usuariosRoutes = require('./routes/usuariosRoutes');
const productosRoutes = require('./routes/productosRoutes');

app.use('/api/usuarios', usuariosRoutes);
app.use('/api/productos', productosRoutes);

// Healthcheck
app.get('/', (_req, res) => {
  res.json({ ok: true, msg: 'API up', endpoints: ['/api/usuarios', '/api/productos'] });
});

// Manejo de 404
app.use((req, res, _next) => {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
});

// Manejo de errores
app.use((err, _req, res, _next) => {
  console.error('ERROR:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Error interno del servidor',
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Backend escuchando en http://localhost:${PORT}`));
