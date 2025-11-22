function showError(form, error){
    let errorBox = form.querySelector(".error-box");

    if(!errorBox){
        errorBox = document.createElement("div");
        errorBox.classList.add("error-box");
        errorBox.style.color = "red";
        errorBox.style.fontSize = "14px";
        errorBox.style.marginTop = "10px";
        form.appendChild(errorBox);
    }

    errorBox.textContent = error;
}

// Login
const loginForm = document.querySelector("#login-form");
if(loginForm){
    loginForm.addEventListener("submit", function(e){
        e.preventDefault();

        const email = loginForm.querySelector("#email").value.trim();
        const password = loginForm.querySelector("#password").value.trim();

        if(!email) return showError(loginForm, "Por favor, insira o email.");
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showError(loginForm, "Por favor, insira um email válido.");
        if(!password) return showError(loginForm, "Por favor, insira a senha.");
        if(password.length < 6) return showError(loginForm, "A senha deve ter pelo menos 6 caracteres.");

        // Enviar para o backend (simulado aqui)

        window.location.href = "/public/index.html";

    });
}

// Register
const registerForm = document.querySelector("#register-form");
if(registerForm){
    registerForm.addEventListener("submit", function(e){
        e.preventDefault();

        const name = registerForm.querySelector("#name").value.trim();
        const email = registerForm.querySelector("#email").value.trim();
        const phone = registerForm.querySelector("#phone").value.trim();
        const password = registerForm.querySelector("#password").value.trim();
        const confirmPassword = registerForm.querySelector("#confirm-password").value.trim();

        if(!name) return showError(registerForm, "Digite seu nome completo.");

        if (!email) return showError(registerForm, "Digite seu email.");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showError(registerForm, "Email inválido.");

        if (!phone) return showError(registerForm, "Digite seu telefone.");
        if (phone.length !== 11) return showError(registerForm, "Telefone inválido.");
        if (!/^\d{11}$/.test(phone)) return showError(registerForm, "Telefone deve ter 11 números (somente dígitos).");

        if (!password) return showError(registerForm, "Digite sua senha.");
        if (password.length < 6) return showError(registerForm, "A senha deve ter pelo menos 6 caracteres.");

        if (!confirmPassword) return showError(registerForm, "Confirme sua senha.");

        if (password !== confirmPassword) return showError(registerForm, "As senhas não coincidem.");

        alert("Registro válido! (aqui enviaria para o backend)");

        window.location.href = "cadastro_sucesso.html";
    });

}

// Esqueceu a senha
const forgotForm = document.querySelector("#forgot-form");
if(forgotForm){
    forgotForm.addEventListener("submit", function(e){
        e.preventDefault();

        const email = forgotForm.querySelector("#email").value.trim();

        if(!email) return showError(forgotForm, "Por favor, insira o email.");
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showError(forgotForm, "Por favor, insira um email válido.");

        alert("Email enviado! (aqui enviaria para o backend)");

        window.location.href = "nova_senha.html";
    });
}

// Nova Senha
const newPasswordForm = document.querySelector("#new-password-form");
if(newPasswordForm){
    newPasswordForm.addEventListener("submit", function(e){
        e.preventDefault();

        const password = newPasswordForm.querySelector("#new-password").value.trim();
        const confirmPassword = newPasswordForm.querySelector("#confirm-new-password").value.trim();

        if(!password) return showError(newPasswordForm, "Por favor, insira a nova senha.");
        if(!confirmPassword) return showError(newPasswordForm, "Por favor, confirme a nova senha.");
        if(password.length < 6) return showError(newPasswordForm, "A senha deve ter pelo menos 6 caracteres.");
        if(password !== confirmPassword) return showError(newPasswordForm, "As senhas não coincidem.");

        alert("Senha alterada com sucesso! (aqui enviaria para o backend)");

        window.location.href = "senha_sucesso.html";
    });

}