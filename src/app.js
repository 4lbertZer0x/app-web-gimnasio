const express = require('express');
const path = require('path');
const { inicializarDB } = require('./config/database');

const inscripcionRoutes = require('./routes/inscripcionRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares obligatorios para leer JSON y formularios
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir la carpeta frontend de forma estática
app.use(express.static(path.join(__dirname, '../public')));


app.use('/api/items', inscripcionRoutes);

// Inicializar la base de datos antes de levantar el servidor
inicializarDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
}).catch(err => {
    console.error('Error al iniciar la base de datos:', err);
});