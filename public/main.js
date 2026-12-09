
/* ==========================================
   1. ELEMENTOS DO HTML
========================================== */

const barraPesquisa = document.getElementById("barraPesquisa");
const pesquisar = document.getElementById("pesquisar");
const nomeCarro = document.getElementById("nomeCarro");


/* ==========================================
   2. FUNÇÕES DE EXIBIÇÃO
========================================== */

// Exibe os carros encontrados na pesquisa.
function mostrarCarros(resultados) {
    nomeCarro.replaceChildren();

    resultados.forEach(function(carros) {
        nomeCarro.insertAdjacentHTML("beforeend", `
            <div class="carrosCss">
                <h2>${carros.modelo}</h2>
                <h3>${carros.marca}</h3>

                <details>
                    <summary class="verValoresCss"
                             data-codigo-fipe="${carros.codigo_fipe}">
                        Ver valores
                    </summary>

                    <div class="ValoresAnos"></div>
                </details>
            </div>
        `);
    });
}


// Exibe os anos, combustíveis e preços do veículo.
function mostrarValor(precos, local) {
    local.replaceChildren();

    precos.forEach(function(valores) {
        local.insertAdjacentHTML("beforeend", `
            <h2 class="anosCss">${valores.ano_modelo}</h2>
            <h3 class="combustivelCss">${valores.combustivel}</h3>
            <h3 class="valorCss">${valores.valor_formatado}</h3>
        `);
    });
}


/* ==========================================
   3. FUNÇÕES DE REQUISIÇÃO
========================================== */

// Pesquisa os veículos pelo nome do modelo.
async function buscarVeiculo() {
    const tipoVeiculo = document.getElementById("tipoVeiculo").value.trim();
    nomeCarro.textContent = "Pesquisando . . .";


    const palavraChave = barraPesquisa.value.trim();

    try {
        const resposta = await fetch(
            `/carros?modelo=${encodeURIComponent(palavraChave)}&tipo=${tipoVeiculo}`
        );

        if (!resposta.ok) {
            throw new Error("Erro ao buscar");
        }

        const dados = await resposta.json();

        if (Array.isArray(dados.resultado)) {
            mostrarCarros(dados.resultado);
        } else {
            nomeCarro.replaceChildren();

            nomeCarro.insertAdjacentHTML("beforeend", `
                <div class="nadaAchadoCss">
                    <h2>${dados.resultado}</h2>
                </div>
            `);
        }

    } catch (erro) {
        nomeCarro.innerText = erro.message;
    }
}


// Consulta os preços do veículo pelo código FIPE.
async function buscarPreco(codigo, local) {
    try {
        const resposta = await fetch(
            `/precos?codigo=${encodeURIComponent(codigo)}`
        );

        if (!resposta.ok) {
            throw new Error("Erro ao buscar");
        }

        const dados = await resposta.json();

        mostrarValor(dados.resultado.precos, local);
        local.dataset.carregado = "true";

    } catch (erro) {
        local.innerText = erro.message;

    } finally {
        delete local.dataset.carregando;
    }
}


/* ==========================================
   4. EVENTOS
========================================== */

// Executa a pesquisa ao clicar no botão Buscar.
pesquisar.addEventListener("click", buscarVeiculo);


// Consulta os preços ao clicar em Ver valores.
nomeCarro.addEventListener("click", function(evento) {
    const botao = evento.target.closest(".verValoresCss");

    if (!botao) return;

    const card = botao.closest(".carrosCss");
    const local = card.querySelector(".ValoresAnos");

    // Impede consultas enquanto outra está acontecendo.
    if (local.dataset.carregando === "true") {
        return;
    }

    // Impede buscar novamente preços já carregados.
    if (local.dataset.carregado === "true") {
        return;
    }

    local.dataset.carregando = "true";

    buscarPreco(botao.dataset.codigoFipe, local);
});
