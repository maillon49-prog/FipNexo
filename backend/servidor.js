
/* ==========================================
   1. IMPORTAÇÕES
========================================== */

import express from "express";
import cors from "cors";
import { fileURLToPath } from "node:url";

/* ==========================================
   2. CONFIGURAÇÃO DO SERVIDOR
========================================== */

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(
    fileURLToPath(new URL("../public/", import.meta.url))
));


/* ==========================================
   3. ROTAS DA API
========================================== */

// Pesquisa carros pelo nome do modelo.
app.get("/carros", async (req, res) => {
    const palavraChaveModelo = req.query.modelo;
    const tipoVeiculo =req.query.tipo

    // Verifica se o usuário digitou algo.
    if (!palavraChaveModelo || !palavraChaveModelo.trim()) {
        return res.json({
            resultado: "Escreva algo para pesquisar!"
        });
    }

    // Consulta os modelos na API Preço FIPE.
    const pedido = await fetch(
        `https://precofipe.com/v1/veiculos?modelo=${encodeURIComponent(palavraChaveModelo)}&tipo=${tipoVeiculo}&limit=20`
    );

    const pedidoJson = await pedido.json();

    // Verifica se encontrou veículos.
    if (pedidoJson.resultados.length === 0) {
        return res.json({
            resultado: "Nenhum veículo encontrado!"
        });
    }

    // Envia os veículos encontrados ao front-end.
    res.json({
        resultado: pedidoJson.resultados
    });
});


// Consulta os preços por código FIPE.
app.get("/precos", async (req, res) => {
    const codigoFipe = req.query.codigo;

    // Consulta os detalhes do veículo na API.
    const pedido = await fetch(
        `https://precofipe.com/v1/veiculos/${codigoFipe}`
    );

    const pedidoJson = await pedido.json();

    // Envia os dados do veículo ao front-end.
    res.json({
        resultado: pedidoJson
    });
});


/* ==========================================
   4. INICIALIZAÇÃO DO SERVIDOR
========================================== */

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
