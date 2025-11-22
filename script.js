// ===============================
// INDEX.JS UNIFICADO
// ===============================

document.addEventListener("DOMContentLoaded", () => {

    // ------------------------
    // Sistema de abas
    // ------------------------
    const tabs = document.querySelectorAll(".tab");
    const contents = document.querySelectorAll(".tab-content");

    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            contents.forEach(c => c.classList.remove("active"));
            const id = tab.getAttribute("data-tab");
            document.getElementById(id).classList.add("active");
        });
    });

    // ------------------------
    // Toggle bloco data/hora
    // ------------------------
    const datetimeHeader = document.querySelector(".datetime-header");
    const datetime = document.querySelector(".datetime");

    if (datetimeHeader) {
        datetimeHeader.addEventListener("click", () => {
            const content = document.querySelector(".datetime-content");
            if (content) content.style.display = content.style.display === "flex" ? "none" : "flex";
        });
    }

    if (datetime) {
        datetime.addEventListener("click", e => e.stopPropagation());
    }

    // ------------------------
    // Checkbox "Dia todo"
    // ------------------------
    const allDayCheckbox = document.querySelector("#all-day");
    const timeStart = document.querySelector("#time-start");
    const timeEnd = document.querySelector("#time-end");

    if (allDayCheckbox && timeStart && timeEnd) {
        allDayCheckbox.addEventListener("change", () => {
            if (allDayCheckbox.checked) {
                timeStart.value = "00:00";
                timeEnd.value = "23:59";
                timeStart.disabled = true;
                timeEnd.disabled = true;
            } else {
                timeStart.disabled = false;
                timeEnd.disabled = false;
                timeStart.value = "";
                timeEnd.value = "";
            }
        });
    }

    // ------------------------
    // Seletores de cards de desempenho
    // ------------------------
    const receitaCard = document.getElementById('receitaTotal');
    const despesaCard = document.getElementById('despesaTotal');
    const lucroCard = document.getElementById('lucroLiquido');
    const margemCard = document.getElementById('margemLucro');
    const cardsWrapper = document.getElementById("desempenho-cards");

    // ------------------------
    // Atualiza os cards de desempenho
    // ------------------------
    function atualizarCards() {
        const registros = JSON.parse(localStorage.getItem('registros') || '[]');
        const entradas = registros.filter(r => r.tipo === 'Entrada');
        const saidas = registros.filter(r => r.tipo === 'Saida');

        const receitaTotal = entradas.reduce((sum, r) => sum + parseFloat(r.valor), 0);
        const despesaTotal = saidas.reduce((sum, r) => sum + parseFloat(r.valor), 0);
        const lucroLiquido = receitaTotal - despesaTotal;
        const margemLucro = receitaTotal ? ((lucroLiquido / receitaTotal) * 100).toFixed(2) : 0;

        if (receitaCard) receitaCard.textContent = receitaTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        if (despesaCard) despesaCard.textContent = despesaTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        if (lucroCard) lucroCard.textContent = lucroLiquido.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
        if (margemCard) margemCard.textContent = margemLucro + '%';
    }

    atualizarCards();

    // ------------------------
    // Olhinho de privacidade
    // ------------------------
    const privacyBtn = document.querySelector(".desempenho-header .toggle-privacy");
    const privacyOverlay = cardsWrapper?.querySelector(".privacy-overlay");

    if (privacyBtn && privacyOverlay) {
        privacyBtn.addEventListener("click", () => {
            const isVisible = privacyOverlay.style.display === "block";
            privacyOverlay.style.display = isVisible ? "none" : "block";
            privacyBtn.querySelector("span").textContent = isVisible ? "visibility_off" : "visibility";
        });
    }

    // ------------------------
    // FullCalendar
    // ------------------------
    const calendarEl = document.getElementById('calendar');
    let calendar;
    if (calendarEl) {
        calendar = new FullCalendar.Calendar(calendarEl, {
            initialView: 'dayGridMonth',
            locale: 'pt-br',
            height: 'auto',
            events: JSON.parse(localStorage.getItem("eventos"))?.map(ev => ({
                id: ev.id,
                title: ev.nome,
                start: `${ev.dia}T${ev.inicio}`,
                end: `${ev.dia}T${ev.fim}`,
                allDay: ev.allDay
            })) || []
        });
        calendar.render();
    }

    // ------------------------
    // Formulário de eventos
    // ------------------------
    const form = document.querySelector("#agendaForm");
    const eventosContainer = document.getElementById("eventosContainer");

    function clearErrors() {
        if (!form) return;
        form.querySelectorAll(".error").forEach(el => el.classList.remove("error"));
        form.querySelectorAll(".input-error").forEach(el => el.remove());
    }

    function inputError(input, message) {
        input.classList.add("error");
        const span = document.createElement("span");
        span.classList.add("input-error");
        span.textContent = message;
        const old = input.parentElement.querySelector(".input-error");
        if (old) old.remove();
        input.parentElement.appendChild(span);

        input.addEventListener("input", () => {
            input.classList.remove("error");
            span.remove();
        }, { once: true });
    }

    if (form) {
        form.addEventListener("submit", function(e) {
            e.preventDefault();
            clearErrors();

            const nome = form.querySelector("input[placeholder='Nome do compromisso']");
            const desc = form.querySelector("input[placeholder='Descrição']");
            const loc = form.querySelector("input[placeholder='Localização']");
            const dateInput = form.querySelector("input[type='date']");
            const start = document.querySelector("#time-start");
            const end = document.querySelector("#time-end");
            const allDay = document.querySelector("#all-day").checked;

            const eventos = JSON.parse(localStorage.getItem("eventos")) || [];
            const today = new Date().toISOString().split("T")[0];
            let isValid = true;

            if (!nome.value.trim()) { inputError(nome, "O nome do compromisso é obrigatório."); isValid = false; }
            else if (nome.value.length > 50) { inputError(nome, "O nome não pode ter mais de 50 caracteres."); isValid = false; }
            else if (eventos.some(ev => ev.nome === nome.value.trim() && ev.dia === dateInput.value)) { inputError(nome, "Já existe um compromisso com esse nome nessa data."); isValid = false; }

            if (desc.value.length > 100) { inputError(desc, "A descrição não pode ter mais de 100 caracteres."); isValid = false; }
            if (loc.value.length > 50) { inputError(loc, "O local não pode ter mais de 50 caracteres."); isValid = false; }
            if (!dateInput.value) { inputError(dateInput, "A data é obrigatória."); isValid = false; }
            else if (dateInput.value < today) { inputError(dateInput, "Não é possível selecionar datas passadas."); isValid = false; }

            if (!allDay) {
                if (!start.value || !end.value) { inputError(start, "Preencha os horários."); inputError(end, "Preencha os horários."); isValid = false; }
                else if (end.value <= start.value) { inputError(end, "O horário final deve ser maior que o inicial."); isValid = false; }
            }

            if (!isValid) return;

            const data = {
                id: Date.now().toString(),
                nome: nome.value.trim(),
                descricao: desc.value.trim(),
                localizacao: loc.value.trim(),
                dia: dateInput.value,
                inicio: allDay ? "00:00" : start.value,
                fim: allDay ? "23:59" : end.value,
                allDay
            };

            eventos.push(data);
            localStorage.setItem("eventos", JSON.stringify(eventos));

            if (calendar) {
                calendar.addEvent({
                    id: data.id,
                    title: data.nome,
                    start: `${data.dia}T${data.inicio}`,
                    end: `${data.dia}T${data.fim}`,
                    allDay: data.allDay
                });
            }

            form.reset();
            document.querySelector("#all-day").checked = false;
            start.disabled = false;
            end.disabled = false;
            start.value = "";
            end.value = "";
            renderEventos();
        });
    }

    // ------------------------
    // Renderiza eventos e próximos
    // ------------------------
    function renderEventos() {
        const eventos = JSON.parse(localStorage.getItem("eventos")) || [];

        // Eventos completos
        if (eventosContainer) {
            eventosContainer.innerHTML = "";
            eventos.forEach(ev => {
                const card = document.createElement("div");
                card.classList.add("event-card");
                card.innerHTML = `
                    <button class="delete-btn" data-id="${ev.id}">×</button>
                    <p><span class="material-symbols-rounded">schedule</span> ${ev.dia} ${ev.inicio} - ${ev.fim} ${ev.allDay ? "(Dia inteiro)" : ""}</p>
                    <h3>${ev.nome}</h3>
                    <p><span class="material-symbols-rounded">description</span> ${ev.descricao}</p>
                    <p><span class="material-symbols-rounded">place</span> ${ev.localizacao}</p>
                `;
                eventosContainer.appendChild(card);

                card.querySelector(".delete-btn").addEventListener("click", () => {
                    const updated = eventos.filter(e => e.id !== ev.id);
                    localStorage.setItem("eventos", JSON.stringify(updated));
                    if (calendar) {
                        const evToRemove = calendar.getEventById(ev.id);
                        if (evToRemove) evToRemove.remove();
                    }
                    renderEventos();
                });
            });
        }

        // Próximos compromissos
        carregarCompromissosProximos();
    }

    function carregarCompromissosProximos() {
        const container = document.getElementById("compromissosDoDia");
        if (!container) return;

        container.innerHTML = "";
        const eventos = JSON.parse(localStorage.getItem("eventos")) || [];
        const todayStr = new Date().toISOString().split("T")[0];

        eventos.sort((a, b) => a.dia === b.dia ? a.inicio.localeCompare(b.inicio) : a.dia.localeCompare(b.dia));
        const hoje = eventos.filter(ev => ev.dia === todayStr);
        const futuros = eventos.filter(ev => ev.dia > todayStr);
        const proximos = [...hoje, ...futuros].slice(0, 4);

        if (!proximos.length) {
            container.innerHTML = '<p class="nenhum-compromisso">Nenhum compromisso próximo.</p>';
            return;
        }

        proximos.forEach(ev => {
            const div = document.createElement("div");
            div.classList.add("item");
            div.innerHTML = `<strong>${ev.inicio}</strong><p>${ev.nome} (${ev.dia === todayStr ? "Hoje" : ev.dia})</p>`;
            container.appendChild(div);
        });
    }

    // ------------------------
    // Mostrar tarefas próximas
    // ------------------------
    function mostrarTarefasDoDia() {
        const container = document.getElementById('tarefasDoDia');
        if (!container) return;

        container.innerHTML = '';
        const tarefas = JSON.parse(localStorage.getItem('tarefas') || '[]');
        if (!tarefas.length) {
            container.innerHTML = '<p class="nenhuma-tarefa">Nenhuma tarefa cadastrada.</p>';
            return;
        }

        const agora = new Date();
        const tarefasComPrazo = tarefas
            .filter(t => t.prazo)
            .map(t => ({ ...t, prazoDate: new Date(t.prazo) }))
            .filter(t => t.prazoDate >= agora)
            .sort((a, b) => a.prazoDate - b.prazoDate)
            .slice(0, 4);

        if (!tarefasComPrazo.length) {
            container.innerHTML = '<p>Sem tarefas próximas.</p>';
            return;
        }

        tarefasComPrazo.forEach(t => {
            const card = document.createElement('div');
            card.className = 'card';

            let color = 'black';
            if (t.andamento === 'Concluida') color = 'green';
            else if (t.andamento === 'Em Andamento') color = 'orange';
            else if (t.andamento === 'Não Iniciada') color = 'red';

            card.innerHTML = `
                <h3 style="color: ${color}">${t.titulo}</h3>
                <p>${t.descricao}</p>
                <small>Prazo: ${t.prazoDate.toLocaleDateString('pt-BR')} ${t.prazoDate.toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'})}</small>
            `;
            container.appendChild(card);
        });
    }

    mostrarTarefasDoDia();
    renderEventos();

});

// ------------------------
// Mostrar registros recentes no painel
// ------------------------
function mostrarRegistrosRecentes() {
    const container = document.getElementById('registrosDoDia');
    if (!container) return;

    container.innerHTML = '';
    const registros = JSON.parse(localStorage.getItem('registros') || '[]');
    if (!registros.length) {
        container.innerHTML = '<p>Nenhum registro encontrado.</p>';
        return;
    }

    // Ordena do mais recente para o mais antigo usando dataCadastro
    const registrosRecentes = registros
        .sort((a, b) => new Date(b.dataCadastro) - new Date(a.dataCadastro))
        .slice(0, 4); // pega apenas os 2 mais recentes

    registrosRecentes.forEach(r => {
        const card = document.createElement('div');
        card.className = 'card';

        let color = 'black';
        if (r.tipo === 'Entrada') color = 'green';
        else if (r.tipo === 'Saida') color = 'red';

        const dt = new Date(r.dataCadastro);

        card.innerHTML = `
            <h3 style="color: ${color}">${r.tipo}: ${parseFloat(r.valor).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</h3>
            <p>${r.descricao || ''}</p>
            <small>${dt.toLocaleDateString('pt-BR')} ${dt.toLocaleTimeString('pt-BR', {hour:'2-digit',minute:'2-digit'})}</small>
        `;
        container.appendChild(card);
    });
}

// Chama no carregamento do painel
document.addEventListener('DOMContentLoaded', () => {
    mostrarRegistrosRecentes();
});

