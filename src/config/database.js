// Importar o MongoClient do pacote mongodb
const { MongoClient } = require('mongodb');

// Endereço de conexão com o MongoDB local
// Endereço de conexão com o MongoDB
const URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';

// Nome do banco de dados
const NOME_BANCO = 'SenaiBackend' || 'meuBancoDeDados';


// Criar uma instância do MongoClient
const cliente = new MongoClient(URI);

// Variável que armazenará a conexão com o banco
let bancoDeDados;

// Função responsável por conectar ao MongoDB
async function conectarBD() {

    try {

        // Estabelecer conexão com o MongoDB
        await cliente.connect();

        // Selecionar o banco de dados
        bancoDeDados = cliente.db(NOME_BANCO);

        console.log('Conectado ao MongoDB com sucesso!');

        // Retornar a conexão com o banco
        return bancoDeDados;

    } catch (erro) {

        // Exibir erro caso a conexão falhe
        console.error('Erro ao conectar ao MongoDB:', erro);

        throw erro;
    }
}

// Exportar a função e o acesso ao banco de dados
module.exports = {
    conectarBD
};
