// Importar o acesso à coleção de filmes
const mongoose = require('mongoose');
const Filme = require('../models/filmesModel');

// Função para validar os dados do filme
function validarFilme(dados) {

    // Obter o ano atual
    const anoAtual = new Date().getFullYear();

    // Verificar se todos os campos obrigatórios foram informados
    const camposObrigatorios = [
        'titulo',
        'diretor',
        'anoLancamento',
        'genero',
        'duracaoMinutos',
        'sinopse'
    ];

    for (const campo of camposObrigatorios) {

        if (
            dados[campo] === undefined ||
            dados[campo] === null ||
            (typeof dados[campo] === 'string' && !dados[campo].trim())
        ) {
            return `O campo ${campo} é obrigatório.`;
        }
    }

    // Validar o tipo dos campos numéricos
    if (
        !Number.isInteger(dados.anoLancamento) ||
        !Number.isInteger(dados.duracaoMinutos)
    ) {
        return 'Ano de lançamento e duração devem ser números inteiros.';
    }

    // Validar o ano de lançamento
    if (
        dados.anoLancamento < 1895 ||
        dados.anoLancamento > anoAtual + 2
    ) {
        return `O ano de lançamento deve estar entre 1895 e ${anoAtual + 2}.`;
    }

    // Validar a duração mínima
    if (dados.duracaoMinutos <= 5) {
        return 'A duração do filme deve ser superior a 5 minutos.';
    }

    // Se todas as validações passarem, não existe erro
    return null;
}

// POST - Cadastrar um novo filme
async function cadastrarFilme(req, res) {

    try {

        // Receber os dados enviados pelo cliente
        const dados = req.body;

        // Executar as validações
        const erroValidacao = validarFilme(dados);

        if (erroValidacao) {
            return res.status(400).json({ mensagem: erroValidacao });
        }

        const tituloLimpo = dados.titulo.trim();
      
        // Verificar se já existe filme com mesmo título e ano
        const filmeExistente = await Filme.findOne({
            titulo: tituloLimpo,
            anoLancamento: dados.anoLancamento
        });

        if (filmeExistente) {
            return res.status(409).json({
                mensagem: 'Já existe um filme com esse título e ano de lançamento.'
            });
        }

        // Inserir o novo filme
        const novoFilme = await Filme.create({
            ...dados,
            titulo: tituloLimpo,
            diretor: dados.diretor.trim(),
            genero: dados.genero.trim(),
            sinopse: dados.sinopse.trim()
        });

        // Retornar o filme cadastrado
        return res.status(201).json({
            mensagem: 'Filme cadastrado com sucesso!',
            id: novoFilme._id
        });

    } catch (erro) {

        console.error('Erro ao cadastrar filme:', erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao cadastrar filme.'
        });
    }
}

// GET - Listar todos os filmes
async function listarFilmes(req, res) {

    try {
       
        const resultado = await Filme.find({});

        return res.status(200).json(resultado);

    } catch (erro) {

        console.error('Erro ao listar filmes:', erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao listar filmes.'
        });
    }
}

// GET - Buscar filme pelo ID
async function buscarFilmePorId(req, res) {

    try {

        const { id } = req.params;

        // Verificar se o ID possui formato válido
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                mensagem: 'ID do filme inválido.'
            });
        }
       
        const filme = await Filme.findById(id);

        if (!filme) {
            return res.status(404).json({
                mensagem: 'Filme não encontrado.'
            });
        }

        return res.status(200).json(filme);

    } catch (erro) {

        console.error('Erro ao buscar filme:', erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao buscar filme.'
        });
    }
}

// PUT - Atualizar um filme
async function atualizarFilme(req, res) {

    try {

        const { id } = req.params;
        const dados = req.body;

        // Verificar se o ID é válido
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                mensagem: 'ID do filme inválido.'
            });
        }

        // Validar os dados recebidos
        const erroValidacao = validarFilme(dados);

        if (erroValidacao) {
            return res.status(400).json({ mensagem: erroValidacao });
        }        

        // Verificar se o filme existe
        const filmeAtual = await Filme.findById(id);

        if (!filmeAtual) {
            return res.status(404).json({
                mensagem: 'Filme não encontrado.'
            });
        }

        const tituloLimpo = dados.titulo.trim();

        // Verificar duplicidade, desconsiderando o próprio filme
        const filmeExistente = await Filme.findOne({
            _id: { $ne: id},
            titulo: tituloLimpo,
            anoLancamento: dados.anoLancamento
        });

        if (filmeExistente) {
            return res.status(409).json({
                mensagem: 'Já existe outro filme com esse título e ano.'
            });
        }

        // Atualizar os dados do filme
       await Filme.findByIdAndUpdate(
            id,
            {
                $set: {
                    ...dados,
                    titulo: tituloLimpo,
                    diretor: dados.diretor.trim(),
                    genero: dados.genero.trim(),
                    sinopse: dados.sinopse.trim()
                }
            },
            { new: true, runValidators: true }
        );

        return res.status(200).json({
            mensagem: 'Filme atualizado com sucesso!'
        });

    } catch (erro) {

        console.error('Erro ao atualizar filme:', erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao atualizar filme.'
        });
    }
}

// DELETE - Excluir um filme
async function excluirFilme(req, res) {

    try {

        const { id } = req.params;

        // Verificar se o ID é válido
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                mensagem: 'ID do filme inválido.'
            });
        }

        const resultado = await Filme.findByIdAndDelete(id);

        if (!resultado) {
            return res.status(404).json({
                mensagem: 'Filme não encontrado.'
            });
        }

        return res.status(200).json({
            mensagem: 'Filme excluído com sucesso!'
        });

    } catch (erro) {

        console.error('Erro ao excluir filme:', erro);

        return res.status(500).json({
            mensagem: 'Erro interno ao excluir filme.'
        });
    }
}

// Exportar as funções do Controller
module.exports = {
    cadastrarFilme,
    listarFilmes,
    buscarFilmePorId,
    atualizarFilme,
    excluirFilme
};
