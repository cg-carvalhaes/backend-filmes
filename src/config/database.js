
const mongoose = require('mongoose');

// Endereço de conexão com o MongoDB local
// Endereço de conexão com o MongoDB
const URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';

// Nome do banco de dados
const NOME_BANCO = 'SenaiBackend';

// Função responsável por conectar ao MongoDB
async function conectarBD() {
    if (mongoose.connection.readyState === 1) {
        return mongoose.connection;
    }

    try {

       await mongoose.connect(URI, {
            dbName: NOME_BANCO
        });
        console.log(`Conectado ao MongoDB Atlas com Mongoose (Banco: ${NOME_BANCO})`);
        return mongoose.connection;

    } catch (erro) {

        // Exibir erro caso a conexão falhe
        console.error('Erro ao conectar ao MongoDB com Mongoose:', erro);
        throw erro;
    }
}

function obterBD() {
    if (mongoose.connection.readyState !== 1) {
        throw new Error('Banco de dados ainda não conectado. Chame conectarBD() primeiro.');
    }
    return mongoose.connection;
}

// Exportar a função e o acesso ao banco de dados
module.exports = {
    conectarBD,
    obterBD
};
