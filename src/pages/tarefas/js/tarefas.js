// ======================================
// 0. REFERÊNCIAS GLOBAIS
// ======================================

const tasksTableBody = document.getElementById('tasksTableBody');
const searchInput = document.getElementById('searchTask');
const classificarSelect = document.getElementById('classificarPor');

const taskModal = document.getElementById('taskModal');
const closeTaskModal = document.getElementById('closeTaskModal');
const modalTitle = document.getElementById('modalTitle');
const editTaskForm = document.getElementById('editTaskForm');
const editTitulo = document.getElementById('editTitulo');
const editDescricao = document.getElementById('editDescricao');
const editPrazo = document.getElementById('editPrazo');
const editTipo = document.getElementById('editTipo');
const editAndamento = document.getElementById('editAndamento');
const editTaskIndex = document.getElementById('editTaskIndex');
const deleteTaskBtn = document.getElementById('deleteTaskBtn');

const newTaskModal = document.getElementById('newTaskModal');
const closeNewTaskModal = document.getElementById('closeNewTaskModal');
const newTaskForm = document.getElementById('newTaskForm');
const tituloInput = document.getElementById('titulo');
const descricaoInput = document.getElementById('descricao');
const prazoInput = document.getElementById('prazo');
const tipoSelect = document.getElementById('tipo');
const abrirNovaTarefaBtn = document.getElementById('abrirNovaTarefaBtn');

const TASKS_STORAGE_KEY = 'tarefas';
const TIPOS_PREDEFINIDOS = ["Recorrentes", "Afazeres", "Delegadas"];
const CLASSIFICAR_PREDEFINIDO = ["Todos", "Concluida", "Em Andamento", "Não Iniciada"];

// ======================================
// 1. FUNÇÕES DE GESTÃO DE DADOS
// ======================================

function carregarTarefas() {
    return JSON.parse(localStorage.getItem(TASKS_STORAGE_KEY) || '[]');
}

function salvarTarefas(tarefas) {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tarefas));
}

function deletarTarefa(index) {
    let tarefas = carregarTarefas();
    if (!confirm(`Tem certeza que deseja DELETAR a tarefa "${tarefas[index].titulo}"?`)) return;
    tarefas.splice(index, 1);
    salvarTarefas(tarefas);
    fecharModalTarefa();
    renderizarTabela();
}

// ======================================
// 2. BUSCA, FILTRO E RENDERIZAÇÃO
// ======================================

function filtrarTabela() {
    const termo = searchInput.value.toLowerCase().trim();
    let tarefas = carregarTarefas();

    if (classificarSelect.value && classificarSelect.value !== "Todos") {
        tarefas = tarefas.filter(t => t.andamento === classificarSelect.value);
    }

    if (termo) {
        tarefas = tarefas.filter(t =>
            t.titulo.toLowerCase().includes(termo) ||
            t.descricao.toLowerCase().includes(termo) ||
            t.tipo.toLowerCase().includes(termo)
        );
    }

    renderizarTabela(tarefas);
}

function renderizarTabela(tarefasToDisplay = null) {
    tasksTableBody.innerHTML = '';
    const tarefas = tarefasToDisplay || carregarTarefas();

    if (tarefas.length === 0) {
        tasksTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;">Nenhuma tarefa cadastrada.</td></tr>';
        return;
    }

    tarefas.forEach((tarefa, index) => {
        const row = tasksTableBody.insertRow();
        row.insertCell().textContent = limitarTexto(tarefa.titulo, 20);
        row.insertCell().textContent = limitarTexto(tarefa.descricao, 50);

        let prazoDisplay = 'N/A';
        if (tarefa.prazo) {
            const dt = new Date(tarefa.prazo);
            prazoDisplay = dt.toLocaleDateString('pt-BR') + ' ' + dt.toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'});
        }
        row.insertCell().textContent = prazoDisplay;
        row.insertCell().textContent = tarefa.tipo;

        // Andamento com cores
        const andamentoCell = row.insertCell();
        andamentoCell.textContent = tarefa.andamento;
        andamentoCell.style.fontWeight = 'bold';
        if (tarefa.andamento === 'Concluida') andamentoCell.style.color = 'green';
        else if (tarefa.andamento === 'Em Andamento') andamentoCell.style.color = 'orange';
        else if (tarefa.andamento === 'Não Iniciada') andamentoCell.style.color = 'red';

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
        viewBtn.onclick = () => visualizarTarefa(index);
        actionCell.appendChild(viewBtn);

        const deleteBtn = document.createElement('button');
        deleteBtn.innerHTML = '<span class="material-symbols-rounded">delete</span>';
        deleteBtn.style.padding = '5px';
        deleteBtn.style.backgroundColor = '#e74c3c';
        deleteBtn.style.color = 'white';
        deleteBtn.style.border = 'none';
        deleteBtn.style.borderRadius = '3px';
        deleteBtn.style.cursor = 'pointer';
        deleteBtn.onclick = () => deletarTarefa(index);
        actionCell.appendChild(deleteBtn);
    });
}

// ======================================
// 3. MODAL DE EDIÇÃO/VISUALIZAÇÃO
// ======================================

function visualizarTarefa(index) {
    const tarefas = carregarTarefas();
    const t = tarefas[index];

    modalTitle.textContent = `Editar Tarefa: ${t.titulo}`;
    editTitulo.value = t.titulo;
    editDescricao.value = t.descricao;
    editPrazo.value = t.prazo || '';
    editTipo.value = t.tipo;
    editAndamento.value = t.andamento;
    editTaskIndex.value = index;

    deleteTaskBtn.onclick = () => deletarTarefa(index);

    taskModal.style.display = 'block';
}

function fecharModalTarefa() {
    taskModal.style.display = 'none';
}

// ======================================
// 4. MODAL DE CRIAÇÃO
// ======================================

function abrirNovoTaskModal() {
    newTaskForm.reset();
    newTaskModal.style.display = 'block';
}

function fecharNovoTaskModal() {
    newTaskModal.style.display = 'none';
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
    CLASSIFICAR_PREDEFINIDO.forEach(a => {
        classificarSelect.appendChild(new Option(a, a));
    });

    // Eventos
    searchInput.addEventListener('input', filtrarTabela);
    classificarSelect.addEventListener('change', filtrarTabela);
    abrirNovaTarefaBtn.onclick = abrirNovoTaskModal;
    closeNewTaskModal.onclick = fecharNovoTaskModal;
    closeTaskModal.onclick = fecharModalTarefa;

    window.onclick = e => {
        if (e.target === newTaskModal) fecharNovoTaskModal();
        if (e.target === taskModal) fecharModalTarefa();
    };

    // Criação
    newTaskForm.onsubmit = e => {
        e.preventDefault();

        if (tituloInput.value.length > 50) { alert('O título não pode ter mais de 50 caracteres.'); return; }
        if (descricaoInput.value.length > 200) { alert('A descrição não pode ter mais de 200 caracteres.'); return; }

        const prazo = new Date(prazoInput.value);
        if (prazo < new Date()) { alert('O prazo não pode ser anterior à data/hora atual.'); return; }

        const tarefas = carregarTarefas();
        const novaTarefa = {
            titulo: tituloInput.value,
            descricao: descricaoInput.value,
            prazo: prazoInput.value,
            tipo: tipoSelect.value,
            andamento: document.getElementById('andamento') ? document.getElementById('andamento').value : "Não Iniciada",
            dataCadastro: new Date().toISOString()
        };
        tarefas.push(novaTarefa);
        salvarTarefas(tarefas);
        renderizarTabela();
        fecharNovoTaskModal();
        alert('Tarefa adicionada com sucesso!');
    };

    // Edição
    editTaskForm.onsubmit = e => {
        e.preventDefault();

        if (editTitulo.value.length > 50) { alert('O título não pode ter mais de 50 caracteres.'); return; }
        if (editDescricao.value.length > 200) { alert('A descrição não pode ter mais de 200 caracteres.'); return; }

        const prazo = new Date(editPrazo.value);
        if (prazo < new Date()) { alert('O prazo não pode ser anterior à data/hora atual.'); return; }

        const tarefas = carregarTarefas();
        const index = parseInt(editTaskIndex.value);
        tarefas[index].titulo = editTitulo.value;
        tarefas[index].descricao = editDescricao.value;
        tarefas[index].prazo = editPrazo.value;
        tarefas[index].tipo = editTipo.value;
        tarefas[index].andamento = editAndamento.value;
        salvarTarefas(tarefas);
        renderizarTabela();
        fecharModalTarefa();
        alert('Tarefa atualizada com sucesso!');
    };

    renderizarTabela();
});

// ======================================
// 6. FUNÇÕES AUXILIARES
// ======================================

function limitarTexto(texto, limite) {
    return texto.length > limite ? texto.substring(0, limite) + '...' : texto;
}
