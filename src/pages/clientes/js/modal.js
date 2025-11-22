const modal = document.getElementById("myModal");
const btn = document.getElementById("openModal");
const span = document.querySelector(".close");
const saveBtn = document.getElementById('saveModelo');
const modeloCardsContainer = document.querySelector('.modelo-cards');
const modeloTitleInput = document.getElementById('modeloTitle');

// Referência para o campo de busca (assumindo que este ID existe no HTML)
const searchInput = document.getElementById('searchInput'); 

// Variável para rastrear se estamos em modo de edição e qual índice estamos editando
let editandoIndex = -1;

// Abrir modal (Criação)
btn.onclick = () => {
    // Modo de CRIAÇÃO
    quill.root.innerHTML = ''; 
    modeloTitleInput.value = '';
    saveBtn.textContent = 'Salvar Modelo'; 
    saveBtn.style.display = 'block'; 
    editandoIndex = -1; 
    
    quill.enable(true); // Habilita o editor Quill
    modeloTitleInput.disabled = false; // HABILITA o campo de título
    
    // Remove o botão temporário de exclusão
    const tempDeleteBtn = document.getElementById('tempDeleteBtn');
    if (tempDeleteBtn) tempDeleteBtn.remove();
    
    // Garante que o listener principal de salvamento está ativo
    saveBtn.onclick = salvarModeloListener; 

    modal.style.display = "block";
}

// Fechar modal (Criação/Visualização/Edição)
span.onclick = () => {
    modal.style.display = "none";
}

// Fechar modal clicando fora do conteúdo
window.onclick = (event) => {
    if (event.target == modal) {
        modal.style.display = "none";
    }
}

var quill = new Quill('#editor', {
    theme: 'snow',
    modules: {
        toolbar: [
            ['bold', 'italic', 'underline'],
            [{ 'list': 'ordered'}, { 'list': 'bullet' }],
            ['link']
        ]
    }
});

// Função para carregar e renderizar os modelos (com suporte a filtro)
function carregarModelos(modelosFiltrados = null) {
    modeloCardsContainer.innerHTML = ''; 
    
    const modelos = modelosFiltrados || JSON.parse(localStorage.getItem('modelos') || '[]');

    if (modelos.length === 0 && !modelosFiltrados) {
        modeloCardsContainer.innerHTML = '<p>Você não possui modelos salvos.</p>';
        return;
    }
    
    if (modelos.length === 0 && modelosFiltrados) {
        modeloCardsContainer.innerHTML = '<p>Nenhum modelo encontrado com este termo.</p>';
        return;
    }

    modelos.forEach((modelo, index) => {
        const cardDiv = document.createElement('div');
        cardDiv.classList.add('modelo-card');
        
        let indiceOriginal = index;
        if (modelosFiltrados) {
            const modelosCompletos = JSON.parse(localStorage.getItem('modelos') || '[]');
            indiceOriginal = modelosCompletos.findIndex(m => 
                m.titulo === modelo.titulo && m.conteudo === modelo.conteudo
            );
        }

        if (indiceOriginal !== -1) {
            cardDiv.innerHTML = `
                <button onclick="verModelo(${indiceOriginal})">${modelo.titulo}</button>
            `;
            modeloCardsContainer.appendChild(cardDiv);
        }
    });
}

// Função para filtrar modelos
function filtrarModelos() {
    if (!searchInput) return; 

    const termo = searchInput.value.toLowerCase().trim();
    const modelos = JSON.parse(localStorage.getItem('modelos') || '[]');
    
    if (!termo) {
        carregarModelos(null);
        return;
    }

    const modelosFiltrados = modelos.filter(modelo => 
        modelo.titulo.toLowerCase().includes(termo) || 
        modelo.conteudo.toLowerCase().includes(termo)
    );

    carregarModelos(modelosFiltrados);
}

// Função para excluir um modelo
function excluirModelo(index) {
    let modelos = JSON.parse(localStorage.getItem('modelos') || '[]');
    if (confirm(`Tem certeza que deseja excluir o modelo "${modelos[index].titulo}"?`)) {
        modelos.splice(index, 1); 
        localStorage.setItem('modelos', JSON.stringify(modelos)); 
        carregarModelos(); 
    }
}


function verModelo(index) {
    const modelos = JSON.parse(localStorage.getItem('modelos') || '[]');
    const modelo = modelos[index];

    // **MODO VISUALIZAÇÃO (QUILL E TÍTULO DISABLED)**

    // 1. Preenche o modal de edição/criação com os dados do modelo
    quill.root.innerHTML = modelo.conteudo;
    modeloTitleInput.value = modelo.titulo;
    
    // 2. Desabilita o Quill e o campo de título
    quill.enable(false); 
    modeloTitleInput.disabled = true; // BLOQUEIA O TÍTULO
    
    // 3. Muda o botão Salvar para "Editar Modelo" e o mostra
    saveBtn.textContent = 'Editar Modelo'; 
    saveBtn.style.display = 'block'; 

    // Remove o event listener original do saveBtn (se houver) e define o novo para "Editar"
    saveBtn.removeEventListener('click', salvarModeloListener);
    
    // 4. Se o usuário clicar em "Editar Modelo", habilita o modo edição
    saveBtn.onclick = () => {
        // Habilita o editor Quill e o campo de título
        quill.enable(true); 
        modeloTitleInput.disabled = false; // DESBLOQUEIA O TÍTULO

        // Adiciona ou exibe o botão de Excluir temporário e o wrapper Flexbox
        let tempDeleteBtn = document.getElementById('tempDeleteBtn');
        let buttonWrapper = document.getElementById('buttonWrapper');
        
        if (!buttonWrapper) {
            buttonWrapper = document.createElement('div');
            buttonWrapper.id = 'buttonWrapper';
            buttonWrapper.style.display = 'flex';
            buttonWrapper.style.justifyContent = 'flex-end';
            buttonWrapper.style.alignItems = 'center';
            buttonWrapper.style.marginTop = '10px'; 
            
            modal.querySelector('.modal-content').appendChild(buttonWrapper);
            buttonWrapper.appendChild(saveBtn);
        }

        if (!tempDeleteBtn) {
            const deleteHtml = `<button id="tempDeleteBtn">Excluir Modelo</button>`;
            buttonWrapper.insertAdjacentHTML('afterbegin', deleteHtml);
            tempDeleteBtn = document.getElementById('tempDeleteBtn');
        } else {
            tempDeleteBtn.style.display = 'block';
        }
        
        // Define o event listener para o botão de exclusão temporário
        tempDeleteBtn.onclick = () => {
             modal.style.display = 'none';
             excluirModelo(index);
        }

        // Redefine o listener principal de salvamento
        saveBtn.onclick = salvarModeloListener; 

        editandoIndex = index;
        saveBtn.textContent = 'Salvar Alterações'; 
    }
    
    modal.style.display = 'block';
}


// Listener principal de salvamento (função nomeada para facilitar a remoção/adição)
const salvarModeloListener = () => {
    let modelos = JSON.parse(localStorage.getItem('modelos') || '[]');
    const conteudo = quill.root.innerHTML;
    let titulo = modeloTitleInput.value.trim();

    if (!titulo) {
        titulo = conteudo.replace(/<[^>]+>/g, '').slice(0, 20) || 'Sem título';
    }

    // VERIFICAR NOMES REPETIDOS
    const tituloExistente = modelos.some((modelo, i) => 
        modelo.titulo.toLowerCase() === titulo.toLowerCase() && i !== editandoIndex
    );

    if (tituloExistente) {
        alert(`O modelo com o título "${titulo}" já existe. Por favor, escolha um título diferente.`);
        return; 
    }

    // LÓGICA DE SALVAR/EDITAR
    if (editandoIndex !== -1) {
        modelos[editandoIndex] = { titulo, conteudo };
        editandoIndex = -1; 
    } else {
        modelos.push({ titulo, conteudo });
    }

    localStorage.setItem('modelos', JSON.stringify(modelos));

    quill.root.innerHTML = ''; 
    modeloTitleInput.value = ''; 
    modeloTitleInput.disabled = false; 
    saveBtn.textContent = 'Salvar Modelo'; 
    
    // Limpeza: Remove o botão de exclusão temporário e o wrapper
    const buttonWrapper = document.getElementById('buttonWrapper');
    if (buttonWrapper) {
        // Move o saveBtn de volta para o modal-content antes de remover o wrapper
        modal.querySelector('.modal-content').appendChild(saveBtn);
        buttonWrapper.remove();
    }
    
    modal.style.display = 'none';
    carregarModelos(); 
}

// Inicializa cards e busca ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    carregarModelos();
    if (searchInput) {
        searchInput.addEventListener('input', filtrarModelos);
    }
    // Adiciona o listener principal de salvamento no DOMContentLoaded
    saveBtn.addEventListener('click', salvarModeloListener);

    // Lógica para abrir modelo via URL (se vier da página de clientes)
    const urlParams = new URLSearchParams(window.location.search);
    const modelIndex = urlParams.get('viewModelIndex');
    
    if (modelIndex !== null) {
        const index = parseInt(modelIndex);
        if (!isNaN(index)) {
            // Abre o modal de modelos no modo visualização
            verModelo(index); 
            // Limpa o parâmetro da URL (opcional, mas bom para evitar reabertura)
            history.replaceState({}, document.title, window.location.pathname);
        }
    }
});