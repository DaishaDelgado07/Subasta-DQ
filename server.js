const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares para JSON, formularios y archivos estáticos en public/
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Productos adicionales de Subasta Ganadera DQ cargados dinámicamente en menu.html
const subastasAdicionales = [
  {
    id: 2,
    nombre: 'Ganado Caprino',
    descripcion: 'Diferentes razas de cabras seleccionadas para productores y criadores. Estado: Subasta activa.',
    precio: 450.00,
    imagen: 'imagenes/cabra.jpg'
  },
  {
    id: 3,
    nombre: 'Caballos',
    descripcion: 'Caballos seleccionados para trabajo de campo, reproducción y actividades especiales. Estado: Próximamente.',
    precio: 2800.00,
    imagen: 'imagenes/caballo.jpg'
  },
  {
    id: 4,
    nombre: 'Carneros',
    descripcion: 'Ejemplares de alta calidad genética disponibles para fortalecer la producción ganadera. Estado: Subasta activa.',
    precio: 380.00,
    imagen: 'imagenes/carnero.jpg'
  },
  {
    id: 5,
    nombre: 'Toro Reproductor Brahman',
    descripcion: 'Ejemplar puro de 30 meses, peso 680 kg y fertilidad comprobada para cría. Estado: Subasta activa.',
    precio: 3500.00,
    imagen: 'imagenes/toro-brahman.jpg'
  },
  {
    id: 6,
    nombre: 'Lote Novillas Cebú',
    descripcion: 'Novillas de reemplazo vacunadas con registro sanitario al día. Estado: Subasta activa.',
    precio: 2400.00,
    imagen: 'imagenes/novilla-cebu.jpg'
  }
];

// Catálogo completo para el gráfico de precios (incluye Ganado Bovino base del HTML)
const catalogoCompleto = [
  {
    id: 1,
    nombre: 'Ganado Bovino',
    descripcion: 'Ejemplares seleccionados de excelente genética para producción y reproducción. Estado: Subasta activa.',
    precio: 1950.00,
    imagen: 'imagenes/vaca.jpg'
  },
  ...subastasAdicionales
];

// Almacenamiento en memoria para mensajes recibidos del formulario (Lab 7)
const consultasRecibidas = [];

// API GET /api/menu
app.get('/api/menu', (req, res) => {
  if (req.query.todos === 'true') {
    return res.json(catalogoCompleto);
  }
  res.json(subastasAdicionales);
});

// API POST /api/contacto (manteniendo campos exactos del formulario original)
app.post('/api/contacto', (req, res) => {
  const { nombre, correo, asunto, preferencia, mensaje } = req.body;

  if (!nombre || !correo || !mensaje) {
    return res.status(400).json({
      ok: false,
      mensaje: 'Por favor completa los campos obligatorios.'
    });
  }

  const nuevaConsulta = {
    id: consultasRecibidas.length + 1,
    nombre: nombre.trim(),
    correo: correo.trim(),
    asunto: asunto || 'informacion',
    preferencia: preferencia || 'correo',
    mensaje: mensaje.trim(),
    fecha: new Date().toISOString()
  };

  consultasRecibidas.push(nuevaConsulta);
  console.log('Consulta recibida en Subasta Ganadera DQ:', nuevaConsulta);

  res.status(201).json({
    ok: true,
    mensaje: `¡Gracias ${nuevaConsulta.nombre}! Hemos recibido tu consulta en Subasta Ganadera DQ.`
  });
});

app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});
