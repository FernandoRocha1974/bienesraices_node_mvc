import dns from 'node:dns';
dns.setDefaultResultOrder('ipv4first');

//const express = require('express');
import express from 'express';
import csrf from 'csurf';
import cookieParser from 'cookie-parser';
import usuarioRoutes from './routes/usuarioRoutes.js';
import propiedadesRoutes from './routes/propiedadesRoutes.js';
import appRoutes from './routes/appRoutes.js';
import apiRoutes from './routes/apiRoutes.js';
import db from './config/db.js';


//Crear la app
const app = express();

//Habilitar Lectuta de datos desde formularios
app.use(express.urlencoded({extended: true}));

//Habilitar cookie-parser
app.use(cookieParser());

//Habilitar CSRF
app.use(csrf({cookie:true}));


//Conectar a la base de datos
try {
    await db.authenticate();
    db.sync(); // Sincronizar los modelos con la base de datos
    console.log('Conexión a la base de datos establecida con éxito.');
} catch (error) {
    console.error('No se pudo conectar a la base de datos:', error);
}

//Habilitar PUG
app.set('view engine','pug');
app.set('views','./views');

//Carpeta pública
app.use(express.static('public'));


//Routing
app.use('/auth',usuarioRoutes);
app.use('/propiedades',propiedadesRoutes);
app.use('/',appRoutes);
app.use('/api',apiRoutes);


//Definir un puerto y arrancar el proyecto
const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log(`El Servidor está funcionando en el puerto ${port}`);
});
