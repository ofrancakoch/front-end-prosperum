// ======================================
// 0. REFERÊNCIAS GLOBAIS
// ======================================

// Elementos da Tabela e Busca
const clientsTableBody = document.getElementById('clientsTableBody');
const searchInput = document.getElementById('searchClient');

// Botões de Ordenação
const sortNameBtn = document.getElementById('sortNameBtn');
const sortDateBtn = document.getElementById('sortDateBtn');

// Modal de EDIÇÃO/VISUALIZAÇÃO (#clienteModal)
const clienteModal = document.getElementById('clienteModal');
const closeClienteModal = document.getElementById('closeClienteModal');
const modalTitle = document.getElementById('modalTitle');
const editClientForm = document.getElementById('editClientForm');
const editNome = document.getElementById('editNome');
const editEmail = document.getElementById('editEmail');
const editTelefone = document.getElementById('editTelefone');
const editEndereco = document.getElementById('editEndereco');
const editDataEntrega = document.getElementById('editDataEntrega');
const editModelo = document.getElementById('editModelo');
const editClienteIndex = document.getElementById('editClienteIndex');
const verModeloBtn = document.getElementById('verModeloBtn');
const deleteClientBtn = document.getElementById('deleteClientBtn'); 

// Modal de CRIAÇÃO (#newClientModal)
const newClientModal = document.getElementById('newClientModal');
const closeNewClientModal = document.getElementById('closeNewClientModal');
const newClientForm = document.getElementById('newClientForm');
const nomeInput = document.getElementById('nome');
const emailInput = document.getElementById('email');
const telefoneInput = document.getElementById('telefone');
const enderecoInput = document.getElementById('endereco');
const dataEntregaInput = document.getElementById('dataEntrega');
const modeloSelect = document.getElementById('modelo');
const abrirNovoClienteBtn = document.querySelector('.page-header div button:last-child');

// Campos de Status 
const editStatusAtivo = document.getElementById('editStatusAtivo'); 
const statusAtivoSelect = document.getElementById('statusAtivo');

// Chaves do localStorage
const CLIENTES_STORAGE_KEY = 'clientes';
const MODELOS_STORAGE_KEY = 'modelos'; 

let currentSortColumn = null;
let currentSortOrder = 'asc';

// ======================================
// 1. GESTÃO DE DADOS & FUNÇÕES DE STATUS
// ======================================

function carregarClientes() {
    return JSON.parse(localStorage.getItem(CLIENTES_STORAGE_KEY) || '[]');
}

function salvarClientes(clientes) {
    localStorage.setItem(CLIENTES_STORAGE_KEY, JSON.stringify(clientes));
}

function carregarModelos() {
    return JSON.parse(localStorage.getItem(MODELOS_STORAGE_KEY) || '[]');
}

/**
 * Calcula o status de entrega com precisão de hora.
 */
function calcularStatusEntrega(dataEntrega) {
    if (!dataEntrega) {
        return { status: 'PENDENTE', cor: '#95a5a6' }; 
    }

    const hoje = new Date(); 
    const entrega = new Date(dataEntrega); 
    
    // 1. ATRAVESSADO (Deadline já passou, incluindo a hora)
    if (entrega.getTime() < hoje.getTime()) {
        return { status: 'ATRASADO', cor: '#e74c3c' }; 
    } 
    
    // Prepara para comparação apenas da data (para o status URGENTE)
    const hojeDia = new Date(hoje);
    hojeDia.setHours(0, 0, 0, 0);
    
    const entregaDia = new Date(entrega);
    entregaDia.setHours(0, 0, 0, 0);
    
    // 2. URGENTE (Data de entrega é HOJE, mas o prazo (hora) ainda não passou)
    if (entregaDia.getTime() === hojeDia.getTime()) {
        return { status: 'URGENTE', cor: '#f39c12' }; 
    }
    
    // 3. NO PRAZO (Data de entrega é FUTURA)
    return { status: 'NO PRAZO', cor: '#2ecc71' }; 
}

function deletarCliente(index) {
    let clientes = carregarClientes(); 
    const nomeCliente = clientes[index].nome; 

    if (!confirm(`Tem certeza que deseja DELETAR o cliente ${nomeCliente}? Esta ação é irreversível.`)) {
        return;
    }
    
    clientes.splice(index, 1);
    salvarClientes(clientes);
    fecharModalCliente();
    renderizarTabela();
}

function alternarStatusAtivo(index) {
    let clientes = carregarClientes();
    const cliente = clientes[index];
    
    cliente.statusAtivo = (cliente.statusAtivo === 'true' ? 'false' : 'true');
    salvarClientes(clientes);
    renderizarTabela();
}

// ======================================
// 2. BUSCA, ORDENAÇÃO E RENDERIZAÇÃO
// ======================================

function filtrarTabela() {
    const termo = searchInput.value.toLowerCase().trim();
    const clientes = carregarClientes();

    if (!termo) {
        renderizarTabela(clientes);
        return;
    }

    const clientesFiltrados = clientes.filter(cliente => 
        cliente.nome.toLowerCase().includes(termo) ||
        cliente.email.toLowerCase().includes(termo) ||
        cliente.telefone.includes(termo) ||
        cliente.endereco.toLowerCase().includes(termo)
    );

    renderizarTabela(clientesFiltrados);
}

function ordenarTabela(column) {
    let clientes = carregarClientes();

    if (currentSortColumn === column) {
        currentSortOrder = (currentSortOrder === 'asc' ? 'desc' : 'asc');
    } else {
        currentSortOrder = 'asc';
    }
    currentSortColumn = column;

    // Atualiza o texto dos botões
    if (sortNameBtn) sortNameBtn.innerHTML = `<span class="material-symbols-rounded">sort_by_alpha</span> Nome (${currentSortColumn === 'nome' && currentSortOrder === 'desc' ? 'Z-A' : 'A-Z'})`;
    if (sortDateBtn) sortDateBtn.innerHTML = `<span class="material-symbols-rounded">calendar_month</span> Data Final (${currentSortColumn === 'dataEntrega' && currentSortOrder === 'asc' ? 'Antiga' : 'Recente'})`;


    // Executa a ordenação
    clientes.sort((a, b) => {
        let valA, valB;

        if (column === 'nome') {
            valA = a.nome.toLowerCase();
            valB = b.nome.toLowerCase();
            return currentSortOrder === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
        } else if (column === 'dataEntrega') {
            valA = new Date(a.dataEntrega || 0).getTime();
            valB = new Date(b.dataEntrega || 0).getTime();
            return currentSortOrder === 'asc' ? valA - valB : valB - valA; 
        }
        return 0;
    });

    renderizarTabela(clientes);
}

function alternarStatusAtivo(index) {
    let clientes = carregarClientes();
    const cliente = clientes[index];
    
    cliente.statusAtivo = (cliente.statusAtivo === 'true' ? 'false' : 'true');
    salvarClientes(clientes);
    renderizarTabela();
}

function renderizarTabela(clientesToDisplay = null) {
    clientsTableBody.innerHTML = '';
    const clientes = clientesToDisplay || carregarClientes();

    if (clientes.length === 0) {
        // Colspan = 9
        clientsTableBody.innerHTML = '<tr><td colspan="9" style="text-align: center;">Nenhum cliente cadastrado.</td></tr>';
        return;
    }

    clientes.forEach((cliente, index) => {
        const row = clientsTableBody.insertRow();
        
        const dataCadastro = new Date(cliente.dataCadastro).toLocaleDateString('pt-BR');
        
        // NOVO: Exibe Data e Hora da Entrega
        let dataEntregaDisplay = 'N/A';
        if (cliente.dataEntrega) {
            const entregaDate = new Date(cliente.dataEntrega);
            // Formata data e hora
            const dataPart = entregaDate.toLocaleDateString('pt-BR');
            const timePart = entregaDate.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
            dataEntregaDisplay = `${dataPart} ${timePart}`;
        }

        row.insertCell().textContent = cliente.nome || 'N/A';
        row.insertCell().textContent = cliente.email || 'N/A';
        row.insertCell().textContent = cliente.telefone || 'N/A';
        row.insertCell().textContent = dataCadastro;
        row.insertCell().textContent = dataEntregaDisplay; // Campo de Data/Hora
        row.insertCell().textContent = cliente.endereco || 'N/A';
        
        
        // COLUNA STATUS (COMBINADA)
        const statusCell = row.insertCell();
        statusCell.style.display = 'flex';
        statusCell.style.flexDirection = 'column';
        statusCell.style.gap = '5px';
        statusCell.style.alignItems = 'flex-start'; 
        
        // 1. Indicador Status de Entrega
        const deliveryStatus = calcularStatusEntrega(cliente.dataEntrega);
        const deliveryStatusSpan = document.createElement('span');
        deliveryStatusSpan.textContent = deliveryStatus.status;
        deliveryStatusSpan.style.padding = '3px 6px';
        deliveryStatusSpan.style.backgroundColor = deliveryStatus.cor;
        deliveryStatusSpan.style.color = 'white';
        deliveryStatusSpan.style.borderRadius = '3px';
        deliveryStatusSpan.style.fontWeight = 'bold';
        deliveryStatusSpan.style.fontSize = '12px';
        statusCell.appendChild(deliveryStatusSpan);
        
        // 2. Botão Status Ativo (para alternar)
        const statusBtn = document.createElement('button');
        statusBtn.textContent = cliente.statusAtivo === 'true' ? 'ATIVA' : 'INATIVA';
        statusBtn.style.padding = '3px 6px';
        statusBtn.style.backgroundColor = cliente.statusAtivo === 'true' ? '#3498db' : '#f39c12';
        statusBtn.style.color = 'white';
        statusBtn.style.border = 'none';
        statusBtn.style.borderRadius = '3px';
        statusBtn.style.cursor = 'pointer';
        statusBtn.style.fontSize = '12px';
        
        statusBtn.onclick = () => alternarStatusAtivo(index); 

        statusCell.appendChild(statusBtn);

        
        // Coluna Ação (Botão de Visualizar/Editar)
        const actionCell = row.insertCell();
        const viewButton = document.createElement('button');
        viewButton.innerHTML = '<span class="material-symbols-rounded">visibility</span>';
        viewButton.style.padding = '5px';
        viewButton.style.backgroundColor = '#6c757d';
        viewButton.style.color = 'white';
        viewButton.style.border = 'none';
        viewButton.style.borderRadius = '3px';
        viewButton.style.cursor = 'pointer';
        
        viewButton.onclick = () => visualizarCliente(index); 
        actionCell.appendChild(viewButton);
    });
}

// ======================================
// 3. MODAL DE EDIÇÃO/VISUALIZAÇÃO
// ======================================

function visualizarCliente(index) {
    const clientes = carregarClientes();
    const cliente = clientes[index];
    const modelos = carregarModelos();
    
    // 1. Preenche o SELECT de Modelos
    editModelo.innerHTML = '';
    modelos.forEach(modelo => {
        const option = document.createElement('option');
        const titleText = modelo.titulo || `Modelo ${modelo.id}`;
        option.value = titleText;
        option.textContent = titleText;
        editModelo.appendChild(option);
    });
    
    if (modelos.length === 0) {
        const option = document.createElement('option');
        option.value = 'Sem Modelo';
        option.textContent = 'Sem Modelo';
        editModelo.appendChild(option);
    }
    
    // 2. Preenche os campos do formulário
    modalTitle.textContent = `Editar Cliente: ${cliente.nome}`;
    editNome.value = cliente.nome || '';
    editEmail.value = cliente.email || '';
    editTelefone.value = cliente.telefone || '';
    editEndereco.value = cliente.endereco || '';
    
    // CORREÇÃO: Formata a data/hora para o formato exigido pelo input datetime-local (YYYY-MM-DDTHH:MM)
    if (cliente.dataEntrega) {
        const dateObj = new Date(cliente.dataEntrega);
        // Garante o formato YYYY-MM-DDTHH:MM (local time)
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        const hour = String(dateObj.getHours()).padStart(2, '0');
        const minute = String(dateObj.getMinutes()).padStart(2, '0');
        
        editDataEntrega.value = `${year}-${month}-${day}T${hour}:${minute}`;
    } else {
        editDataEntrega.value = '';
    }

    editModelo.value = cliente.modelo || 'Sem Modelo';
    editStatusAtivo.value = cliente.statusAtivo || 'false';
    editClienteIndex.value = index; 
    
    // 3. Define a ação do botão deletar
    if (deleteClientBtn) {
        deleteClientBtn.onclick = () => deletarCliente(index);
        deleteClientBtn.style.display = 'inline-block'; 
        editClientForm.querySelector('#saveClientBtn').insertAdjacentElement('beforebegin', deleteClientBtn);
    }

    // 4. Atualiza a ação do botão Ver Modelo
    verModeloBtn.onclick = () => {
        abrirModeloSelecionado(editModelo.value);
    };

    // 5. Exibe o modal
    clienteModal.style.display = 'block';
}

function abrirModeloSelecionado(tituloModelo) {
    if (tituloModelo === 'Sem Modelo') {
        alert('Este cliente não tem um modelo associado para visualização.');
        return;
    }

    const modelos = carregarModelos();
    const modeloIndex = modelos.findIndex(m => m.titulo === tituloModelo);

    if (modeloIndex === -1) {
        alert(`Modelo "${tituloModelo}" não encontrado no cadastro de modelos.`);
        return;
    }

    window.open(`/src/pages/clientes/modelos.html?viewModelIndex=${modeloIndex}`, '_blank');
}

function fecharModalCliente() {
    if (clienteModal) {
        if (deleteClientBtn) deleteClientBtn.style.display = 'none';
        clienteModal.style.display = 'none';
    }
}

// ======================================
// 4. MODAL DE CRIAÇÃO
// ======================================

function abrirNovoClienteModal() {
    const modelos = carregarModelos();

    // Preenche o SELECT de modelos no modal de criação
    modeloSelect.innerHTML = '';
    modelos.forEach(modelo => {
        const option = document.createElement('option');
        const titleText = modelo.titulo || `Modelo ${modelo.id}`;
        option.value = titleText;
        option.textContent = titleText;
        modeloSelect.appendChild(option);
    });

    if (modelos.length === 0) {
        modeloSelect.innerHTML = '<option value="Sem Modelo">Sem Modelo</option>';
    }
    
    // Limpa o formulário e abre
    newClientForm.reset();
    newClientModal.style.display = 'block';
}

function fecharNovoClienteModal() {
    newClientModal.style.display = 'none';
}

// ======================================
// 5. LISTENERS E INICIALIZAÇÃO
// ======================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. Inicializa a tabela
    renderizarTabela();
    
    // 2. Listener da Busca
    if (searchInput) {
        searchInput.addEventListener('input', filtrarTabela);
    }
    
    // 3. Listeners dos Botões de Ordenação
    if (sortNameBtn) {
        sortNameBtn.onclick = () => ordenarTabela('nome');
    }
    if (sortDateBtn) {
        sortDateBtn.onclick = () => ordenarTabela('dataEntrega');
    }
    
    // 4. Listener para abrir o Modal de Criação
    if (abrirNovoClienteBtn) {
        abrirNovoClienteBtn.onclick = abrirNovoClienteModal;
    }

    // 5. Listener do botão de fechar (X) do Modal de Criação
    if (closeNewClientModal) {
        closeNewClientModal.onclick = fecharNovoClienteModal;
    }
    
    // 6. Listener do Modal de Edição/Visualização
    if (closeClienteModal) {
        closeClienteModal.onclick = fecharModalCliente;
    }
    
    // 7. Fechar modais clicando fora
    window.onclick = (event) => {
        if (event.target === clienteModal) fecharModalCliente();
        if (event.target === newClientModal) fecharNovoClienteModal();
    };
    
    // 8. Evento de submissão do formulário de EDIÇÃO
    editClientForm.onsubmit = (e) => {
        e.preventDefault();
        
        // VALIDAÇÃO DE DATA E HORA (COM PRECISÃO)
        if (editDataEntrega.value) {
            const hoje = new Date();
            const entrega = new Date(editDataEntrega.value); 

            if (entrega.getTime() < hoje.getTime()) {
                alert('A Data e Hora de Entrega não podem ser um momento passado.');
                return;
            }
        }
        
        const clientes = carregarClientes();
        const index = parseInt(editClienteIndex.value); 
        
        // Atualiza os dados do cliente
        clientes[index].nome = editNome.value;
        clientes[index].email = editEmail.value;
        clientes[index].telefone = editTelefone.value;
        clientes[index].endereco = editEndereco.value;
        clientes[index].dataEntrega = editDataEntrega.value; // Salva o formato YYYY-MM-DDTHH:MM
        clientes[index].modelo = editModelo.value;
        clientes[index].statusAtivo = editStatusAtivo.value; 
        
        salvarClientes(clientes);
        renderizarTabela();
        fecharModalCliente();
        alert('Cliente atualizado com sucesso!');
    };
    
    // 9. Evento de submissão do formulário de CRIAÇÃO
    newClientForm.onsubmit = (e) => {
        e.preventDefault();

        // VALIDAÇÃO DE DATA E HORA (COM PRECISÃO)
        if (dataEntregaInput.value) {
            const hoje = new Date();
            const entrega = new Date(dataEntregaInput.value); 

            if (entrega.getTime() < hoje.getTime()) {
                alert('A Data e Hora de Entrega não podem ser um momento passado.');
                return;
            }
        }

        let clientes = carregarClientes();
        
        const novoCliente = {
            nome: nomeInput.value,
            email: emailInput.value,
            telefone: telefoneInput.value,
            endereco: enderecoInput.value,
            dataEntrega: dataEntregaInput.value, // Salva o formato YYYY-MM-DDTHH:MM
            modelo: modeloSelect.value,
            dataCadastro: new Date().toISOString(),
            statusAtivo: 'true' 
        };

        clientes.push(novoCliente);
        salvarClientes(clientes);
        renderizarTabela();
        fecharNovoClienteModal();
        alert('Novo cliente adicionado com sucesso!');
    };
});