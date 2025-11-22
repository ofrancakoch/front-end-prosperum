// ======================================
// FINANCEIRO.JS
// ======================================

// Seletores dos cards
const receitaCard = document.getElementById('receitaTotal');
const despesaCard = document.getElementById('despesaTotal');
const lucroCard = document.getElementById('lucroLiquido');
const margemCard = document.getElementById('margemLucro');
const capitalCard = document.getElementById('capitalGiro');
const indiceCard = document.getElementById('indiceLiquidez');

// Seletores do gráfico
const ctx = document.getElementById('meuGrafico').getContext('2d');
const periodoBtns = document.querySelectorAll("#periodo-btn a");
const graficoBtns = document.querySelectorAll("#grafico-btn a");

let tipoGrafico = 'bar'; // Tipo inicial do gráfico
let periodo = 'mensal';   // Período inicial do gráfico

// ======================================
// FUNÇÕES DE REGISTROS
// ======================================
function carregarRegistros() {
    return JSON.parse(localStorage.getItem('registros') || '[]');
}

// ======================================
// ATUALIZAÇÃO DOS CARDS FINANCEIROS
// ======================================
function atualizarCardsFinanceiros() {
    const registros = carregarRegistros();
    const entradas = registros.filter(r => r.tipo === 'Entrada');
    const saidas = registros.filter(r => r.tipo === 'Saida');

    const receitaTotal = entradas.reduce((sum, r) => sum + parseFloat(r.valor), 0);
    const despesaTotal = saidas.reduce((sum, r) => sum + parseFloat(r.valor), 0);
    const lucroLiquido = receitaTotal - despesaTotal;
    const margemLucro = receitaTotal ? ((lucroLiquido / receitaTotal) * 100).toFixed(2) : 0;
    const capitalGiro = receitaTotal - despesaTotal; 
    const indiceLiquidez = despesaTotal ? (receitaTotal / despesaTotal).toFixed(2) : 0;

    receitaCard.textContent = receitaTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    despesaCard.textContent = despesaTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    lucroCard.textContent = lucroLiquido.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    margemCard.textContent = margemLucro + '%';
    capitalCard.textContent = capitalGiro.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    indiceCard.textContent = indiceLiquidez;
}

// ======================================
// FUNÇÃO PARA GERAR DADOS DO GRÁFICO
// ======================================
function gerarDadosGrafico(periodo) {
    const registros = carregarRegistros();
    const dataMap = {}; // { label: {entrada: 0, saida: 0} }

    registros.forEach(r => {
        const dt = new Date(r.dataCadastro);
        let label = '';
        if (periodo === 'mensal') {
            label = dt.toLocaleString('pt-BR', { month: 'short', year: 'numeric' });
        } else if (periodo === 'trimestral') {
            const trimestre = Math.floor(dt.getMonth() / 3) + 1;
            label = `Q${trimestre} ${dt.getFullYear()}`;
        } else if (periodo === 'semestral') {
            const semestre = dt.getMonth() < 6 ? 'H1' : 'H2';
            label = `${semestre} ${dt.getFullYear()}`;
        }

        if (!dataMap[label]) dataMap[label] = { entrada: 0, saida: 0 };
        if (r.tipo === 'Entrada') dataMap[label].entrada += parseFloat(r.valor);
        else dataMap[label].saida += parseFloat(r.valor);
    });

    const labels = Object.keys(dataMap).sort((a, b) => new Date(a) - new Date(b));
    const entradas = labels.map(l => dataMap[l].entrada);
    const saidas = labels.map(l => dataMap[l].saida);

    return { labels, entradas, saidas };
}

// ======================================
// INICIALIZAÇÃO DO GRÁFICO
// ======================================
let dadosGrafico = gerarDadosGrafico(periodo);

let meuGrafico = new Chart(ctx, {
    type: tipoGrafico,
    data: {
        labels: dadosGrafico.labels,
        datasets: [
            {
                label: 'Entradas',
                data: dadosGrafico.entradas,
                backgroundColor: 'rgba(54, 162, 235, 0.5)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1,
                fill: tipoGrafico === 'line' ? false : true
            },
            {
                label: 'Saídas',
                data: dadosGrafico.saidas,
                backgroundColor: 'rgba(231, 76, 60, 0.5)',
                borderColor: 'rgba(231, 76, 60, 1)',
                borderWidth: 1,
                fill: tipoGrafico === 'line' ? false : true
            }
        ]
    },
    options: {
        responsive: true,
        scales: {
            y: { beginAtZero: true }
        }
    }
});

// ======================================
// EVENTOS DOS BOTÕES
// ======================================
graficoBtns.forEach(btn => {
    btn.addEventListener("click", (e) => {
        e.preventDefault();
        tipoGrafico = btn.textContent.toLowerCase() === 'barra' ? 'bar' : 'line';
        meuGrafico.config.type = tipoGrafico;
        meuGrafico.data.datasets.forEach(ds => ds.fill = tipoGrafico === 'line' ? false : true);
        meuGrafico.update();
    });
});

periodoBtns.forEach(btn => {
    btn.addEventListener("click", (e) => {
        e.preventDefault();
        periodo = btn.textContent.toLowerCase();
        const novosDados = gerarDadosGrafico(periodo);
        meuGrafico.data.labels = novosDados.labels;
        meuGrafico.data.datasets[0].data = novosDados.entradas;
        meuGrafico.data.datasets[1].data = novosDados.saidas;
        meuGrafico.update();
    });
});

// ======================================
// INICIALIZAÇÃO AO CARREGAR A PÁGINA
// ======================================
document.addEventListener('DOMContentLoaded', () => {
    atualizarCardsFinanceiros();
});
