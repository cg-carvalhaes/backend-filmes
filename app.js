// Importar o Express
const express = require('express');

// Importar o CORS
const cors = require('cors');

// Importar a função de conexão com MongoDB
const { conectarBD } = require('./src/config/database');

// Importar as rotas de filmes
const filmesRoutes = require('./src/routes/filmesRoutes');

// Criar a aplicação Express
const app = express();

// Definir a porta do microserviço
const PORT = process.env.PORT || 3004;

// Configurar os middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Configurar as rotas da API
app.use('/api/v1', filmesRoutes);

// Função para iniciar o servidor
async function iniciarServidor() {

    try {
        // Conectar ao MongoDB
        await conectarBD();

        // Iniciar o servidor
        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Microserviço de Filmes rodando na porta ${PORT}`);

        });

    } catch (erro) {

        // Exibir erro caso não consiga iniciar
        console.error('Erro ao iniciar o servidor:', erro);

        process.exit(1);
    }
}

// Executar a inicialização do servidor
iniciarServidor();
