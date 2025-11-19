import { check, validationResult } from 'express-validator'
// import Precio from '../models/Precio.js';
// import Categoria from '../models/Categoria.js';
// import Propiedad from '../models/Propiedad.js';
import { Categoria, Precio, Propiedad, Mensaje, Usuario }  from '../models/index.js'
import { esVendedor, formatearFecha } from '../helpers/index.js';
import identificarUsuario from '../middleware/identificarUsuario.js';


const admin = async (req, res) => {

    //Leer query string
    const { pagina: paginaActual } = req.query;
    // console.log(paginaActual);
    const expresion = /^[1-9]$/;
    if(!expresion.test(paginaActual)){
        return res.redirect('/propiedades/mis-propiedades?pagina=1');
    }

    try {
        const { id } = req.usuario;
        // console.log(id);

        //Limites y Offset para el paginador
        const limit = 2;
        const offset = ((paginaActual * limit) - limit);

        const [propiedades, total] = await Promise.all([
            Propiedad.findAll({
                limit: limit,
                offset: offset,
                where: {
                    usuarioId: id
                },
                include: [{ model: Categoria, as: 'categoria' },
                          { model: Precio, as: 'precio' },
                          { model: Mensaje, as: 'mensajes' }
                        ]
            }),
            Propiedad.count({
                where: {
                    usuarioId: id
                }
            })
        ]);

        console.log(total);

        res.render('propiedades/admin', {
            pagina: 'Administrar Propiedades',
            csrfToken: req.csrfToken(),
            barra: true,
            error: false,
            propiedades: propiedades,
            paginas: Math.ceil(total / limit),
            paginaActual: Number(paginaActual),
            total: total,
            offset: offset,
            limit: limit
        });
    } catch (error) {
        console.log(error);
    }
};


//Formulario para crear una nueva propiedad
const crear = async(req, res) => {
    //Consultar modelo de Precio y Categoria
    const [categorias, precios] = await Promise.all([
        Categoria.findAll(),
        Precio.findAll()
    ]);

    res.render('propiedades/crear', {
        pagina: 'Crear Propiedad',
        csrfToken: req.csrfToken(),
        categorias: categorias,
        precios:precios,
        barra: true,
        error: false,
        datos: {}
    });
};


const guardar = async(req, res) => {
    // console.log(req.body);
    
    //Validación
    await check('titulo').notEmpty().withMessage('El Título es obligatorio').run(req);
    await check('descripcion').notEmpty().withMessage('La descripción es obligatoria').isLength({ max:100 }).withMessage('La Descripción del Anuncio no puede superar los 100 Caratéres').run(req);    
    await check('categoria').isNumeric().withMessage('Seleccione una categoría').run(req);
    await check('precio').isNumeric().withMessage('Seleccione un rango de precio').run(req);
    await check('habitaciones').isNumeric().withMessage('Seleccione la cantidad de habitaciones').run(req);
    await check('estacionamiento').isNumeric().withMessage('Seleccione la cantidad de lugares de estacionamiento').run(req);
    await check('wc').isNumeric().withMessage('Seleccione la cantidad de WC').run(req);
    await check('lat').notEmpty().withMessage('Debes Ubicar la Propiedad en el Mapa').run(req);

    let resultado = validationResult(req);

    if(!resultado.isEmpty()){
        //Consultar modelo de Precios y Categorías
        const[categorias, precios] = await Promise.all([
            Categoria.findAll(),
            Precio.findAll()
        ]);

        return res.render('propiedades/crear',{
            pagina: 'Crear Propiedad',
            categorias: categorias,
            csrfToken: req.csrfToken(),
            precios:precios,
            barra: true,
            errores : resultado.array(),
            datos: req.body 
        });
    }

    //Crear un Registro
    const { titulo, descripcion, habitaciones, estacionamiento, wc, calle, lat, lng, precio, categoria } = req.body;

    const { id } = req.usuario;

    try {
        const propiedadGuardada = await Propiedad.create({
            titulo: titulo,
            descripcion: descripcion,
            habitaciones: habitaciones,
            estacionamiento: estacionamiento,
            wc: wc,
            calle: calle,
            lat: lat,
            lng:lng,
            precioId: precio,
            categoriaId: categoria,
            usuarioId : id,
            imagen: ''
        });

        console.log(propiedadGuardada);
        // const { id } = propiedadGuardada;    
        // res.redirect(`/propiedades/agregar-imagen/${propiedadGuardada.id}`);
        return res.redirect('/propiedades/mis-propiedades');

    } catch (error) {
        console.log(error);
    }
}


//Formulario para crear una nueva propiedad
const editar = async(req, res) => {

    const { id } = req.params;
    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id);

    if(!propiedad){
        return res.redirect('/propiedades/mis-propiedades');
    }

    //Revisar que la propiedad que quiere editar, sea del usuario que inició sesión
    if(propiedad.usuarioId.toString() !== req.usuario.id.toString()){
        return res.redirect('/propiedades/mis-propiedades');
    }

    //Consultar modelo de Precio y Categoria
    const [categorias, precios] = await Promise.all([
        Categoria.findAll(),
        Precio.findAll()
    ]);

    res.render('propiedades/editar', {
        pagina: `Editar Propiedad ${propiedad.titulo}`,
        csrfToken: req.csrfToken(),
        categorias: categorias,
        precios:precios,
        barra: true,
        error: false,
        datos: propiedad
    });
}

const guardarCambios = async(req, res) => {
    // console.log(req.body);
    
    //Validación
    await check('titulo').notEmpty().withMessage('El Título es obligatorio').run(req);
    await check('descripcion').notEmpty().withMessage('La descripción es obligatoria').isLength({ max:100 }).withMessage('La Descripción del Anuncio no puede superar los 100 Caratéres').run(req);    
    await check('categoria').isNumeric().withMessage('Seleccione una categoría').run(req);
    await check('precio').isNumeric().withMessage('Seleccione un rango de precio').run(req);
    await check('habitaciones').isNumeric().withMessage('Seleccione la cantidad de habitaciones').run(req);
    await check('estacionamiento').isNumeric().withMessage('Seleccione la cantidad de lugares de estacionamiento').run(req);
    await check('wc').isNumeric().withMessage('Seleccione la cantidad de WC').run(req);
    await check('lat').notEmpty().withMessage('Debes Ubicar la Propiedad en el Mapa').run(req);

    let resultado = validationResult(req);

    if(!resultado.isEmpty()){
        //Consultar modelo de Precios y Categorías
        const[categorias, precios] = await Promise.all([
            Categoria.findAll(),
            Precio.findAll()
        ]);

        return res.render('propiedades/crear',{
            pagina: 'Editar Propiedad',
            categorias: categorias,
            csrfToken: req.csrfToken(),
            precios:precios,
            barra: true,
            errores : resultado.array(),
            datos: req.body 
        });
    }


    const { id } = req.params;
    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id);

    if(!propiedad){
        return res.redirect('/propiedades/mis-propiedades');
    }

    //Revisar que la propiedad que quiere editar, sea del usuario que inició sesión
    if(propiedad.usuarioId.toString() !== req.usuario.id.toString()){
        return res.redirect('/propiedades/mis-propiedades');
    }

    //Actualizar el Registro
    try {
        const { titulo, descripcion, habitaciones, estacionamiento, wc, calle, lat, lng, precio, categoria } = req.body;

        propiedad.set({
            titulo,
            descripcion,
            habitaciones,
            estacionamiento,
            wc,
            calle,
            lat,
            lng,
            precioId: precio,
            categoriaId: categoria
        });

        await propiedad.save();
        
        return res.redirect('/propiedades/mis-propiedades');
    } catch (error) {
        console.log(error);
    }
}


const eliminar = async(req, res) => {

    const { id } = req.params;
    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id);

    if(!propiedad){
        return res.redirect('/propiedades/mis-propiedades');
    }

    //Revisar que la propiedad que quiere editar, sea del usuario que inició sesión
    if(propiedad.usuarioId.toString() !== req.usuario.id.toString()){
        return res.redirect('/propiedades/mis-propiedades');
    }

    //Eliminar la propiedad
    try {
        await propiedad.destroy();
        return res.redirect('/propiedades/mis-propiedades');
    } catch (error) {
        console.log(error);
    }

}

//Modificar el estado de una propiedad
const cambiarEstado = async (req, res) => {
    const { id } = req.params;
    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id);

    if(!propiedad){
        return res.redirect('/propiedades/mis-propiedades');
    }

    //Revisar que la propiedad que quiere editar, sea del usuario que inició sesión
    if(propiedad.usuarioId.toString() !== req.usuario.id.toString()){
        return res.redirect('/propiedades/mis-propiedades');
    }

    //Cambiar el estado
    propiedad.publicado = !propiedad.publicado;
    await propiedad.save();
    res.json({
        resultado: true,
    });


}

//Muestra una propiedad
const mostrarPropiedad = async (req, res) => {

    const { id } = req.params;

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id, {
        include: [{ model: Categoria, as: 'categoria' },{ model: Precio, as: 'precio' }]
    });

    if (!propiedad || !propiedad.publicado) {
        return res.redirect('/404');
    }

    //Renderizar la vista
    res.render('propiedades/mostrar', {
        pagina: propiedad.titulo,
        barraPublic: true,
        propiedad,
        csrfToken: req.csrfToken(),
        usuario: req.usuario,
        esVendedor: esVendedor(req.usuario?.id, propiedad.usuarioId)
    });
}

const enviarMensaje = async (req, res) => {
    //TO DO: almacenar el mensaje
    const { id } = req.params;

    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id, {
        include: [{ model: Categoria, as: 'categoria' },{ model: Precio, as: 'precio' }]
    });

    if (!propiedad) {
        return res.redirect('/404');
    }

    await check('mensaje').isLength({ min: 10 }).withMessage('El mensaje debe tener al menos 10 caracteres').run(req);
    let resultado = validationResult(req);

    console.log('Titulo de la Propiedad: ',Propiedad.titulo);

    if(!resultado.isEmpty()){
        return res.render('propiedades/mostrar', {
            propiedad,
            pagina: Propiedad.titulo,
            barraPublic: true,
            csrfToken: req.csrfToken(),
            usuario: req.usuario,
            esVendedor: esVendedor(req.usuario?.id, propiedad.usuarioId),
            errores: resultado.array()
        });
    }

    //Almacenar el mensaje
    const { mensaje } = req.body;
    const { id: propiedadId } = req.params;
    const { id: usuarioId } = req.usuario;

    await Mensaje.create({
        mensaje,
        propiedadId,
        usuarioId
    });


    //Renderizar la vista
    res.redirect(`/`);

    // res.render('propiedades/mostrar', {
    //     propiedad,
    //     pagina: propiedad.titulo,
    //     barraPublic: true,
    //     csrfToken: req.csrfToken(),
    //     usuario: req.usuario,
    //     esVendedor: esVendedor(req.usuario?.id, propiedad.usuarioId),
    //     enviado: true
    // });
}

//Leer Mensajes de la Propiedad
const verMensajes = async (req, res) => {
    
    const { id } = req.params;
    //Validar que la propiedad exista
    const propiedad = await Propiedad.findByPk(id,
        {
            include: [
                { model: Mensaje, as: 'mensajes',
                    include: [{ model: Usuario.scope('eliminarPassword'), as: 'usuario' }]
                }
            ]
        }
    );

    if(!propiedad){
        return res.redirect('/propiedades/mis-propiedades');
    }

    //Revisar que la propiedad que quiere editar, sea del usuario que inició sesión
    if(propiedad.usuarioId.toString() !== req.usuario.id.toString()){
        return res.redirect('/propiedades/mis-propiedades');
    }


    //Renderizar la vista
    res.render('propiedades/mensajes', {
        pagina: `Mensajes`,
        barraPublic: true,
        mensajes : propiedad.mensajes,
        formatearFecha: formatearFecha
    });
}

export {
  admin,
  crear,
  guardar,
  editar,
  guardarCambios,
  eliminar,
  cambiarEstado,
  mostrarPropiedad,
  enviarMensaje,
  verMensajes
};