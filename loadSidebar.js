async function loadSidebar() {
    const container = document.getElementById('sidebar-container');
    
    if (container) {
        try {
            const response = await fetch('/src/components/sidebar.html'); 
            if (!response.ok) throw new Error(`Erro ao carregar a sidebar: ${response.statusText}`);
            
            const sidebarHTML = await response.text();
            container.innerHTML = sidebarHTML;

            // Inicializa o toggle da sidebar
            initSidebarToggle();

        } catch (error) {
            console.error("Não foi possível carregar a sidebar:", error);
            container.innerHTML = `<p>Erro ao carregar a barra lateral.</p>`;
        }
    }
}

loadSidebar();

// Função que ativa o toggle da sidebar e ajusta o conteúdo
function initSidebarToggle() {
    const sidebar = document.querySelector('.sidebar');
    const sidebarToggler = document.querySelector('.sidebar-toggler');
    const menuToggler = document.querySelector('.menu-toggler');
    const mainContent = document.querySelector('main.container');
    const footer = document.querySelector('footer');

    const collapsedSidebarHeight = "56px";

    if (!sidebar || !sidebarToggler || !mainContent) return;

    // Toggle manual da sidebar
    sidebarToggler.addEventListener("click", () => {
        sidebar.classList.toggle("collapsed");

        if (sidebar.classList.contains("collapsed")) {
            mainContent.style.marginLeft = "85px";
            if (footer) footer.style.marginLeft = "85px";
        } else {
            mainContent.style.marginLeft = "270px";
            if (footer) footer.style.marginLeft = "270px";
        }
    });

    // Toggle do menu para mobile
    const toggleMenu = (isMenuActive) => {
        sidebar.style.height = isMenuActive ? `${sidebar.scrollHeight}px` : collapsedSidebarHeight;
    }

    if (menuToggler) {
        menuToggler.addEventListener("click", () => {
            toggleMenu(sidebar.classList.toggle("menu-active"));
        });
    }

    // Ajuste automático no resize (responsivo)
    function handleResize() {
        if (window.innerWidth <= 1024) {
            sidebar.classList.add('collapsed'); // força colapsada
            mainContent.style.marginLeft = "0";
            if (footer) footer.style.marginLeft = "0";
        } else {
            sidebar.classList.remove('collapsed');
            mainContent.style.marginLeft = "270px";
            if (footer) footer.style.marginLeft = "270px";
        }
    }

    window.addEventListener('resize', handleResize);
    handleResize(); // executa ao carregar
}
