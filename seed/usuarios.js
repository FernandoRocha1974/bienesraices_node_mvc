import bcrypt from 'bcrypt';

const usuarios = [
    {
        nombre: 'Juan',
        email:'juan@juam.com',
        password: bcrypt.hashSync('password', 10),
        confirmado: 1
    }
];


export default usuarios;