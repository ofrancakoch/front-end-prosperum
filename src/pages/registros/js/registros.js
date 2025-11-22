// ======================================
// 0. REFERÊNCIAS GLOBAIS
// ======================================

const registroTableBody = document.getElementById('registroTableBody');
const searchInput = document.getElementById('searchRegistro');
const classificarSelect = document.getElementById('classificarPor');

const registroModal = document.getElementById('registroModal');
const closeRegistroModal = document.getElementById('closeRegistroModal');
const modalTitle = document.getElementById('modalTitle');
const editRegistroForm = document.getElementById('editRegistroForm');
const editTitulo = document.getElementById('editTitulo');
const editDescricao = document.getElementById('editDescricao');
const editValor = document.getElementById('editValor');
const editTipo = document.getElementById('editTipo');
const editRegistroIndex = document.getElementById('editRegistroIndex');
const deleteRegistroBtn = document.getElementById('deleteRegistroBtn');

const newRegistroModal = document.getElementById('newRegistroModal');
const closeNewRegistroModal = document.getElementById('closeNewRegistroModal');
const newRegistroForm = document.getElementById('newRegistroForm');
const tituloInput = document.getElementById('titulo');
const descricaoInput = document.getElementById('descricao');
const valorInput = document.getElementById('valor');
const tipoSelect = document.getElementById('tipo');
const abrirNovoRegistroBtn = document.getElementById('abrirNovoRegistroBtn');

const REGISTROS_STORAGE_KEY = 'registros';
const TIPOS_PREDEFINIDOS = ["Entrada", "Saida"];
const CLASSIFICAR_PREDEFINIDO = ["Todos", "Entrada", "Saida"];

// ======================================
// 1. FUNÇÕES DE GESTÃO DE DADOS
// ======================================

function carregarRegistros() {
    return JSON.parse(localStorage.getItem(REGISTROS_STORAGE_KEY) || '[]');
}

function salvarRegistros(registros) {
    localStorage.setItem(REGISTROS_STORAGE_KEY, JSON.stringify(registros));
}

function deletarRegistro(index) {
    let registros = carregarRegistros();
    if (!confirm(`Tem certeza que deseja DELETAR o registro "${registros[index].titulo}"?`)) return;
    registros.splice(index, 1);
    salvarRegistros(registros);
    fecharModalRegistro();
    renderizarTabela();
}

// ======================================
// 2. BUSCA, FILTRO E RENDERIZAÇÃO
// ======================================

function filtrarTabela() {
    const termo = searchInput.value.toLowerCase().trim();
    let registros = carregarRegistros();

    if (classificarSelect.value && classificarSelect.value !== "Todos") {
        registros = registros.filter(r => r.tipo === classificarSelect.value);
    }

    if (termo) {
        registros = registros.filter(r =>
            r.titulo.toLowerCase().includes(termo) ||
            r.descricao.toLowerCase().includes(termo)
        );
    }

    renderizarTabela(registros);
}

function renderizarTabela(registrosToDisplay = null) {
    registroTableBody.innerHTML = '';
    const registros = registrosToDisplay || carregarRegistros();

    if (registros.length === 0) {
        registroTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Nenhum registro cadastrado.</td></tr>';
        return;
    }

    registros.forEach((registro, index) => {
        const row = registroTableBody.insertRow();
        row.insertCell().textContent = limitarTexto(registro.titulo, 20);
        row.insertCell().textContent = limitarTexto(registro.descricao, 50);

        const valorCell = row.insertCell();
        valorCell.textContent = registro.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        valorCell.style.fontWeight = 'bold';
        valorCell.style.color = registro.tipo === 'Entrada' ? 'green' : 'red';

        row.insertCell().textContent = registro.tipo;

        // Data de criação
        const createdAtCell = row.insertCell();
        if (registro.dataCadastro) {
            const dt = new Date(registro.dataCadastro);
            createdAtCell.textContent = dt.toLocaleString('pt-BR', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
        } else {
            createdAtCell.textContent = 'N/A';
        }

        // Ações: Visualizar + Deletar
        const actionCell = row.insertCell();

        const viewBtn = document.createElement('button');
        viewBtn.innerHTML = '<span class="material-symbols-rounded">visibility</span>';
        viewBtn.style.padding = '5px';
        viewBtn.style.marginRight = '5px';
        viewBtn.style.backgroundColor = '#6c757d';
        viewBtn.style.color = 'white';
        viewBtn.style.border = 'none';
        viewBtn.style.borderRadius = '3px';
        viewBtn.style.cursor = 'pointer';
        viewBtn.onclick = () => visualizarRegistro(index);
        actionCell.appendChild(viewBtn);

        const deleteBtn = document.createElement('button');
        deleteBtn.innerHTML = '<span class="material-symbols-rounded">delete</span>';
        deleteBtn.style.padding = '5px';
        deleteBtn.style.backgroundColor = '#e74c3c';
        deleteBtn.style.color = 'white';
        deleteBtn.style.border = 'none';
        deleteBtn.style.borderRadius = '3px';
        deleteBtn.style.cursor = 'pointer';
        deleteBtn.onclick = () => deletarRegistro(index);
        actionCell.appendChild(deleteBtn);
    });
}

// ======================================
// 3. MODAL DE EDIÇÃO/VISUALIZAÇÃO
// ======================================

function visualizarRegistro(index) {
    const registros = carregarRegistros();
    const r = registros[index];

    modalTitle.textContent = `Editar Registro: ${r.titulo}`;
    editTitulo.value = r.titulo;
    editDescricao.value = r.descricao;
    editValor.value = r.valor;
    editTipo.value = r.tipo;
    editRegistroIndex.value = index;

    deleteRegistroBtn.onclick = () => deletarRegistro(index);

    registroModal.style.display = 'block';
}

function fecharModalRegistro() {
    registroModal.style.display = 'none';
}

// ======================================
// 4. MODAL DE CRIAÇÃO
// ======================================

function abrirNovoRegistroModal() {
    newRegistroForm.reset();
    newRegistroModal.style.display = 'block';
}

function fecharNovoRegistroModal() {
    newRegistroModal.style.display = 'none';
}

// ======================================
// 5. INICIALIZAÇÃO E LISTENERS
// ======================================

document.addEventListener('DOMContentLoaded', () => {
    // Popula selects
    tipoSelect.innerHTML = '';
    editTipo.innerHTML = '';
    TIPOS_PREDEFINIDOS.forEach(tipo => {
        tipoSelect.appendChild(new Option(tipo, tipo));
        editTipo.appendChild(new Option(tipo, tipo));
    });

    classificarSelect.innerHTML = '';
    CLASSIFICAR_PREDEFINIDO.forEach(tipo => {
        classificarSelect.appendChild(new Option(tipo, tipo));
    });

    // Eventos
    searchInput.addEventListener('input', filtrarTabela);
    classificarSelect.addEventListener('change', filtrarTabela);
    abrirNovoRegistroBtn.onclick = abrirNovoRegistroModal;
    closeNewRegistroModal.onclick = fecharNovoRegistroModal;
    closeRegistroModal.onclick = fecharModalRegistro;

    window.onclick = e => {
        if (e.target === newRegistroModal) fecharNovoRegistroModal();
        if (e.target === registroModal) fecharModalRegistro();
    };

    // Criação
    newRegistroForm.onsubmit = e => {
        e.preventDefault();
        const registros = carregarRegistros();
        const novoRegistro = {
            titulo: tituloInput.value,
            descricao: descricaoInput.value,
            valor: parseFloat(valorInput.value),
            tipo: tipoSelect.value,
            dataCadastro: new Date().toISOString()
        };
        registros.push(novoRegistro);
        salvarRegistros(registros);
        renderizarTabela();
        fecharNovoRegistroModal();
        alert('Registro adicionado com sucesso!');
    };

    // Edição
    editRegistroForm.onsubmit = e => {
        e.preventDefault();
        const registros = carregarRegistros();
        const index = parseInt(editRegistroIndex.value);
        registros[index].titulo = editTitulo.value;
        registros[index].descricao = editDescricao.value;
        registros[index].valor = parseFloat(editValor.value);
        registros[index].tipo = editTipo.value;
        salvarRegistros(registros);
        renderizarTabela();
        fecharModalRegistro();
        alert('Registro atualizado com sucesso!');
    };

    // Renderiza inicial
    renderizarTabela();
});

// ======================================
// 6. FUNÇÕES AUXILIARES
// ======================================

function limitarTexto(texto, limite) {
    return texto.length > limite ? texto.substring(0, limite) + '...' : texto;
}

// ======================================
// 7. ATUALIZAÇÃO DOS CARDS FINANCEIROS
// ======================================
function atualizarCardsFinanceiros() {
    const registros = carregarRegistros();

    let receitaTotal = 0;
    let despesaTotal = 0;

    registros.forEach(r => {
        const valor = parseFloat(r.valor) || 0;
        if (r.tipo === "Entrada") receitaTotal += valor;
        else if (r.tipo === "Saida") despesaTotal += valor;
    });

    const lucroLiquido = receitaTotal - despesaTotal;
    const margemLucro = receitaTotal ? ((lucroLiquido / receitaTotal) * 100).toFixed(2) : 0;
    const capitalGiro = receitaTotal - despesaTotal; // simplificado
    const indiceLiquidez = despesaTotal ? (receitaTotal / despesaTotal).toFixed(2) : 0;

    // Atualiza os elementos do DOM
    const formatar = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    const receitaElem = document.getElementById('receitaTotal');
    const despesaElem = document.getElementById('despesaTotal');
    const lucroElem = document.getElementById('lucroLiquido');
    const margemElem = document.getElementById('margemLucro');
    const capitalElem = document.getElementById('capitalGiro');
    const indiceElem = document.getElementById('indiceLiquidez');

    if (receitaElem) receitaElem.textContent = formatar(receitaTotal);
    if (despesaElem) despesaElem.textContent = formatar(despesaTotal);
    if (lucroElem) lucroElem.textContent = formatar(lucroLiquido);
    if (margemElem) margemElem.textContent = margemLucro + '%';
    if (capitalElem) capitalElem.textContent = formatar(capitalGiro);
    if (indiceElem) indiceElem.textContent = indiceLiquidez;
}

// Atualiza os cards sempre que a tabela for renderizada
const tabelaOriginal = renderizarTabela;
renderizarTabela = function(...args) {
    tabelaOriginal(...args);
    atualizarCardsFinanceiros();
};

