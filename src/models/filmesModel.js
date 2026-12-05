// Importar a conexão com o banco de dados
const { conectarBD } = require('../config/database');

// Função para acessar a coleção de filmes
async function obterColecao() {

    // Obter a conexão com o banco de dados
    const banco = await conectarBD();

    // Selecionar a coleção filmes
    return banco.collection('filmes');
}

// Exportar as funções do Model
module.exports = {
    obterColecao
};
