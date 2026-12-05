// Importar o acesso à coleção de filmes
const { obterColecao } = require('../models/filmesModel');

// Importar ObjectId para trabalhar com os identificadores do MongoDB
const { ObjectId } = require('mongodb');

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

        // Acessar a coleção de filmes
        const filmes = await obterColecao();

        // Verificar se já existe filme com mesmo título e ano
        const filmeExistente = await filmes.findOne({
            titulo: dados.titulo.trim(),
            anoLancamento: dados.anoLancamento
        });

        if (filmeExistente) {
            return res.status(409).json({
                mensagem: 'Já existe um filme com esse título e ano de lançamento.'
            });
        }

        // Inserir o novo filme
        const resultado = await filmes.insertOne({
            ...dados,
            titulo: dados.titulo.trim()
        });

        // Retornar o filme cadastrado
        return res.status(201).json({
            mensagem: 'Filme cadastrado com sucesso!',
            id: resultado.insertedId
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

        const filmes = await obterColecao();

        const resultado = await filmes.find({}).toArray();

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
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                mensagem: 'ID do filme inválido.'
            });
        }

        const filmes = await obterColecao();

        const filme = await filmes.findOne({
            _id: new ObjectId(id)
        });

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
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                mensagem: 'ID do filme inválido.'
            });
        }

        // Validar os dados recebidos
        const erroValidacao = validarFilme(dados);

        if (erroValidacao) {
            return res.status(400).json({ mensagem: erroValidacao });
        }

        const filmes = await obterColecao();

        // Verificar se o filme existe
        const filmeAtual = await filmes.findOne({
            _id: new ObjectId(id)
        });

        if (!filmeAtual) {
            return res.status(404).json({
                mensagem: 'Filme não encontrado.'
            });
        }

        // Verificar duplicidade, desconsiderando o próprio filme
        const filmeExistente = await filmes.findOne({
            _id: { $ne: new ObjectId(id) },
            titulo: dados.titulo.trim(),
            anoLancamento: dados.anoLancamento
        });

        if (filmeExistente) {
            return res.status(409).json({
                mensagem: 'Já existe outro filme com esse título e ano.'
            });
        }

        // Atualizar os dados do filme
        await filmes.updateOne(
            { _id: new ObjectId(id) },
            {
                $set: {
                    ...dados,
                    titulo: dados.titulo.trim()
                }
            }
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
        if (!ObjectId.isValid(id)) {
            return res.status(400).json({
                mensagem: 'ID do filme inválido.'
            });
        }

        const filmes = await obterColecao();

        const resultado = await filmes.deleteOne({
            _id: new ObjectId(id)
        });

        if (resultado.deletedCount === 0) {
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
