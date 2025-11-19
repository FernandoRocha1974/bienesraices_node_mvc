import jwt from 'jsonwebtoken';
import { Usuario } from '../models/index.js'

const protegerRuta = async (req, res, next) =>{
    //Verificar si hay un Token
    const { _token } = req.cookies;

    if(!_token){
        return res.redirect('/auth/login');
    }

    //Comprobar el Token
    try {
        const decoded = jwt.decode(_token, process.env.JWT_SECRET);

        if(decoded == null){
            return res.clearCookie('_token').redirect('/auth/login');    
        }

        const usuario = await Usuario.scope('eliminarPassword').findByPk(decoded.id);
        //console.log('Mi_USUARIO',usuario);

        //Agregar el Usuario el Request
        if(usuario) {
            req.usuario = usuario; 
        } else {
            return res.clearCookie('_token').redirect('/auth/login');    
        }

        return next();
        
    } catch (error) {
        console.log(error);
        return res.clearCookie('_token').redirect('/auth/login');
    }

    next();
}

export default protegerRuta;