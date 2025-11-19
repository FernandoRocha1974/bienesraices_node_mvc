import express from 'express';
import {formularioLogin,formularioRegistro,Registrar,confirmar,formularioOlvidePassword,
        resetPassword,comprobarToken,nuevoPassword,autenticar,cerrarSesion} from '../controllers/usuarioController.js'

const router = express.Router();

//Routing
router.get('/login', formularioLogin);
router.post('/login', autenticar);

//Cerrar sesión
router.post('/cerrar-sesion', cerrarSesion);


router.get('/registro', formularioRegistro);
router.post('/registro', Registrar);
router.get('/confirmar/:token', confirmar);

router.get('/olvidar-password', formularioOlvidePassword);
router.post('/olvidar-password', resetPassword);

router.get('/olvidar-password/:token', comprobarToken);
router.post('/olvidar-password/:token', nuevoPassword);


router.post('/', (req, res) =>{
    res.json({msg: 'QUIENES SOMOS POST¡¡¡'});
});

export default router; 