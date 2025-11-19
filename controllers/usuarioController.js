import { check, validationResult } from 'express-validator'
import bcrypt from 'bcrypt';
import Usuario from "../models/Usuario.js";
import { generarId, generarJWT } from '../helpers/tokens.js'
import { emailRegistro, emailOlvidePassword } from '../helpers/emails.js'


const formularioLogin =  (req, res) =>{
    // res.send('HOLA MUNDO EN EXPRESS ¡¡¡');
    res.render('auth/login', {
        pagina: 'Iniciar Sesión',
        csrfToken : req.csrfToken(),
    });
}

const autenticar = async (req, res) => {
    //Validar los campos
    await check('email').isEmail().withMessage('Ingrese un Email válido').run(req);
    await check('password').notEmpty().withMessage('El Password es obligatorio').run(req);

    let resultado = validationResult(req);
    if (!resultado.isEmpty()) {
        return res.render('auth/login', {
            pagina: 'Iniciar Sesión',
            csrfToken : req.csrfToken(),
            errores: resultado.array()
        });
    }

    const { email, password } = req.body;

    //Comprobar si el usuario existe
    const usuario = await Usuario.findOne({ where: { email: email } });
    if (!usuario) {
        return res.render('auth/login', {
            pagina: 'Iniciar Sesión',
            csrfToken : req.csrfToken(),
            errores: [{ msg: 'El Usuario no existe' }]
        });
    }

    //Comprobar si el usuario está confirmado
    if (!usuario.confirmado) {
        return res.render('auth/login', {
            pagina: 'Iniciar Sesión',
            csrfToken : req.csrfToken(),
            errores: [{ msg: 'Tu Cuenta no está confirmada' }]
        });
    }

    //Comprobar el password
    const passwordCorrecto = await usuario.verificarPassword(password);
    if (!passwordCorrecto) {
        return res.render('auth/login', {
            pagina: 'Iniciar Sesión',
            csrfToken : req.csrfToken(),
            errores: [{ msg: 'El Password es incorrecto' }]
        });
    }

    //Autenticar al usuario
    const token = generarJWT(usuario.id, usuario.nombre);

    // console.log(token);

    //Almacenar en un cookie
    res.cookie('_token', token, {
        httpOnly: true,
        secure: true,
        sameSite: true
    }).redirect('/propiedades/mis-propiedades');
}

const cerrarSesion = (req, res) => {
    res.clearCookie('_token').status(200);
    return res.redirect('/auth/login');
}


const formularioRegistro =  (req, res) =>{
    // res.send('HOLA MUNDO EN EXPRESS ¡¡¡');

    // console.log(req.csrfToken());

    res.render('auth/registro', {
        pagina: 'Crear Cuenta',
        csrfToken : req.csrfToken(),
    });
}

const Registrar = async (req, res) =>{
    // Validar los campos
    await check('nombre').notEmpty().withMessage('El nombre es obligatorio').run(req);
    await check('email').isEmail().withMessage('Tiene que Ingresar un Email válido').run(req);
    await check('password').isLength({ min: 6 }).withMessage('El password debe tener al menos 6 caracteres').run(req);
    await check('repetir_password').equals(req.body.password).withMessage('Los passwords no son iguales').run(req);

    let resultado = validationResult(req);
    
    // Revisar si hay errores
    if (!resultado.isEmpty()) {
        return res.render('auth/registro', {
            pagina: 'Crear Cuenta',
            csrfToken : req.csrfToken(),
            errores: resultado.array(),
            usuario: {
                nombre: req.body.nombre,
                email: req.body.email
            }
        });
    }
    
    //Verificar si el usuario ya existe
    const { nombre, email, password, token } = req.body;

    const existeUsuario = await Usuario.findOne({ where: { email : email } });
    if (existeUsuario) {
        return res.render('auth/registro', {
            pagina: 'Crear Cuenta',
            csrfToken : req.csrfToken(),
            errores: [{ msg: 'El Usuario ya está registrado' }],
            usuario: {
                nombre: req.body.nombre,
                email: req.body.email
            }
        });
    }
    
    // Crear el usuario
    //console.log(req.body);
    const usuario = await Usuario.create({
        nombre: nombre,
        email: email,
        password: password,
        token: generarId(),
    });

    //Enviar el email de confirmación
    emailRegistro({
        nombre: usuario.nombre,
        email: usuario.email,
        token: usuario.token
    });

    // Mostrar mensaje de confirmación
    res.render('templates/mensaje', {
        pagina: 'Cuenta Creada Correctamente',
        mensaje: 'Se ha creado tu cuenta correctamente, presiona el enlace para confirmar tu cuenta',
    });
    // res.json(usuario);
}


// Confirmar cuenta
const confirmar = async (req, res)=> {
    //Con 'req.body' leo lo que manda el formulario en un URL estática
    //Pero con una URL dinámica utilizo 'req.params'
    const {token} = req.params;

    //Verificar si el Token es válido
    const usuario = await Usuario.findOne({ where:{token : token}});
    
    if(!usuario) {
        return res.render('auth/confirmar-cuenta', {
            pagina: 'Error al Confirmar tu Cuenta',
            mensaje: 'Hubo un error al confirmar tu cuenta, intenta del nuevo',
            error: true
        });
    }

    //Confirmar la cuenta
    console.log(usuario.token);
    usuario.token = null;
    usuario.confirmado = true;
    await usuario.save();

    res.render('auth/confirmar-cuenta', {
        pagina: 'Cuenta Confirmada',
        mensaje: 'La Cuenta se confirmó Correctamente',
        error: false
    });
}


const formularioOlvidePassword =  (req, res) =>{
    // res.send('HOLA MUNDO EN EXPRESS ¡¡¡');
    res.render('auth/olvidar-password', {
        pagina: 'Olvidé mi Contraseña',
        csrfToken: req.csrfToken(),
    });
}

const resetPassword = async(req, res)=> {
    //Validación
    await check('email').isEmail().withMessage('Ingrese un Email Correctamente').run(req);

    let resultado = validationResult(req);

    //Verificar que Resultado este vacío
    if(!resultado.isEmpty()){
        return res.render('auth/olvidar-password', {
            pagina: 'Recupera Tu Acceso a Bienes Raices',
            csrfToken: req.csrfToken(),
            errores: resultado.array()
        });
    }

    //Buscar el Usuario
    const {email} = req.body;
    const usuario = await Usuario.findOne({ where:{email : email}});
    if(!usuario){
        return res.render('auth/olvidar-password', {
            pagina: 'Recupera Tu Acceso a Bienes Raices',
            csrfToken: req.csrfToken(),
            errores: [{msg: 'El Email Ingresado no pertenece a ningún Usuario'}],
        });
    }

    //Generar un Token ey enviar un Email
    usuario.token = generarId();
    await usuario.save();

    //Enviar un Email
    emailOlvidePassword({
        nombre: usuario.nombre,
        email: usuario.email,
        token : usuario.token
    });

    //Renderizar nu Mensaje
    res.render('templates/mensaje',{
        pagina: 'Reestablece tu Password',
        mensaje: 'Hemos enviado un Email con las instrucciones'
    });

}


const comprobarToken = async(req, res)=>{
    const {token} = req.params;

    const usuario = await Usuario.findOne({ where:{token: token}});

    if(!usuario) {
        return res.render('auth/confirmar-cuenta', {
            pagina: 'Reestablece tu Password',
            mensaje: 'Hubo un error al validar tu Información, Intenta de Nuevo',
            error: true
        });
    }

    //Mostrar Formulario para modificar el password
    res.render('auth/reset-password', {
        pagina: 'Reestablece tu Password',
        csrfToken: req.csrfToken(),
        error: false
    });
}

const nuevoPassword = async(req, res)=>{
    //Validar el password
    await check('password').isLength({min: 6}).withMessage('El campo Password debe tener al menos 6 caracteres').run(req);

    let resultado = validationResult(req);

    //Verificar que Resultado este vacío
    if(!resultado.isEmpty()){
        return res.render('auth/reset-password', {
            pagina: 'Reestablece tu Password',
            errores: resultado.array(),
            csrfToken: req.csrfToken()
        });
    }

    //Identificar quien hace el cambio
    const { token } = req.params;
    const { password } = req.body;

    const usuario = await Usuario.findOne({ where:{token : token}});

    //Hashear el password
    const salt = await bcrypt.genSalt(10);
    usuario.password = await bcrypt.hash(password, salt);
    usuario.token = null;

    await usuario.save();

    res.render('auth/confirmar-cuenta', {
        pagina: 'Password Reestablecido',
        mensaje: 'El Password se guardo correctamente'
    });
}



export {
    formularioLogin,
    autenticar,
    cerrarSesion,
    formularioRegistro,
    Registrar,
    confirmar,
    formularioOlvidePassword,
    resetPassword,
    comprobarToken,
    nuevoPassword
}