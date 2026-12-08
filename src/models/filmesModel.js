const mongoose = require('mongoose');

const anoAtual = new Date().getFullYear();

const filmeSchema = new mongoose.Schema(
    {
        titulo: {
            type: String,
            required: true,
            trim: true
        },
        diretor: {
            type: String,
            required: true,
            trim: true
        },
        anoLancamento: {
            type: Number,
            required: true,
            min: 1895,
            max: anoAtual + 2
        },
        genero: {
            type: String,
            required: true,
            trim: true
        },
        duracaoMinutos: {
            type: Number,
            required: true,
            min: 6
        },
        sinopse: {
            type: String,
            required: true,
            trim: true
        }
    },
    {
        collection: 'filmes',
        timestamps: true,
        versionKey: false
    }
);

const Filme = mongoose.model('Filme', filmeSchema);

module.exports = Filme;
