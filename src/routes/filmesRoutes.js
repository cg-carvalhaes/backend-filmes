// Importar o Express
const express = require('express');

// Criar um roteador
const router = express.Router();

// Importar as funções do Controller
const {
    cadastrarFilme,
    listarFilmes,
    buscarFilmePorId,
    atualizarFilme,
    excluirFilme
} = require('../controllers/filmesController');

// POST - Cadastrar um filme
router.post('/filmes', cadastrarFilme);

// GET - Listar todos os filmes
router.get('/filmes', listarFilmes);

// GET - Buscar um filme pelo ID
router.get('/filmes/:id', buscarFilmePorId);

// PUT - Atualizar um filme pelo ID
router.put('/filmes/:id', atualizarFilme);

// DELETE - Excluir um filme pelo ID
router.delete('/filmes/:id', excluirFilme);

// Exportar as rotas
module.exports = router;
