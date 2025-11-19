import express from 'express';
import { admin,crear,guardar,editar,
        guardarCambios, eliminar, mostrarPropiedad,
        enviarMensaje, verMensajes, cambiarEstado } from '../controllers/propiedadController.js';
import protegerRuta from '../middleware/protegerRuta.js';
import identificarUsuario from '../middleware/identificarUsuario.js';


const router = express.Router();


//Routing
router.get('/mis-propiedades', protegerRuta, admin);
router.get('/crear', protegerRuta, crear);
router.post('/crear', protegerRuta, guardar);

router.get('/editar/:id', protegerRuta, editar);
router.post('/editar/:id', protegerRuta, guardarCambios);

router.post('/eliminar/:id', protegerRuta, eliminar);
router.put('/:id', protegerRuta, cambiarEstado);

//Area publica
router.get('/:id', identificarUsuario, mostrarPropiedad);

//Almacenar los mensajes
router.post('/:id', identificarUsuario, enviarMensaje);
router.get('/mensajes/:id', identificarUsuario, verMensajes);

export default router;