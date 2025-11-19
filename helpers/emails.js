import nodemailer from 'nodemailer';

const emailRegistro = async (datos)=> {
    const transport = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
    });

    const { nombre, email, token} = datos;

    //Enviar el email
    await transport.sendMail({
        from: 'bienesraices.com',
        to: email,
        subject: 'Confirma tu cuenta en bienesraices.com',
        text: 'Confirma tu cuenta en bienesraices.com',
        html: `
            <p>Hola ${nombre}, comprueba tu cuenta en bienesraices.com</p>
            <p>Tu cuenta ya está lista, solo denes confirmarlo en el siguiente enlace:
            <a href="${process.env.BACKEND_URL}:${process.env.POTR ?? 3000}/auth/confirmar/${token}">Confirmar Cuenta<a/></p>
            <p>Si tu no creaste está cuenta, por favor ignorar el mensaje</p>
        `
    });

}


const emailOlvidePassword = async (datos)=> {
    const transport = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
    });

    const { nombre, email, token} = datos;

    //Enviar el email
    await transport.sendMail({
        from: 'bienesraices.com',
        to: email,
        subject: 'Reestablece tu password en bienesraices.com',
        text: 'Reestablece tu password en bienesraices.com',
        html: `
            <p>Hola ${nombre}, has solicitado reestablecer tu Password en bienesraices.com</p>
            <p>Sigue el siguiente enlace para generar un Password nuevo:
            <a href="${process.env.BACKEND_URL}:${process.env.POTR ?? 3000}/auth/olvidar-password/${token}">Reestablecer Password<a/></p>
            <p>Si tu no solicitaste el cambio de Password, por favor ignorar el mensaje</p>
        `
    });

}


export {
    emailRegistro,
    emailOlvidePassword
}