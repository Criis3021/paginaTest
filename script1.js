const authForm = document.getElementById("authForm");
const authTabs = document.querySelector(".auth-tabs");
const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");
const nameField = document.getElementById("nameField");
const registerNombre = document.getElementById("registerNombre");
const loginCorreo = document.getElementById("loginCorreo");
const loginPassword = document.getElementById("loginPassword");
const loginMensaje = document.getElementById("loginMensaje");
const title = document.getElementById("title");
const subtitle = document.getElementById("subtitle");
const submitButton = document.getElementById("submitButton");
let mode = "login";

function setMode(nextMode) {
    mode = nextMode;
    const registering = mode === "register";

    nameField.classList.toggle("is-visible", registering);
    nameField.setAttribute("aria-hidden", String(!registering));
    registerNombre.required = registering;
    registerNombre.disabled = !registering;
    loginPassword.autocomplete = registering ? "new-password" : "current-password";
    authTabs.classList.toggle("register-active", registering);
    loginTab.classList.toggle("active", !registering);
    loginTab.setAttribute("aria-selected", String(!registering));
    registerTab.classList.toggle("active", registering);
    registerTab.setAttribute("aria-selected", String(registering));
    title.textContent = registering ? "Crear cuenta" : "Iniciar sesión";
    subtitle.textContent = registering
        ? "Regístrate para continuar con tus pedidos"
        : "Accede a tu cuenta para continuar";
    submitButton.textContent = registering ? "Registrarme" : "Entrar";
    loginMensaje.textContent = "";
    loginMensaje.className = "";
}

loginTab.addEventListener("click", () => setMode("login"));
registerTab.addEventListener("click", () => setMode("register"));
setMode(mode);

authForm.addEventListener("submit", (event) => {
    event.preventDefault();
    loginMensaje.textContent = "";
    loginMensaje.className = "";

    const nombre = registerNombre.value.trim();
    const correo = loginCorreo.value.trim();
    const contraseña = loginPassword.value;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (mode === "register" && !nombre) {
        loginMensaje.textContent = "Escribe tu nombre.";
        loginMensaje.classList.add("msg-error");
        return;
    }

    if (!emailRegex.test(correo)) {
        loginMensaje.textContent = "Escribe un correo válido.";
        loginMensaje.classList.add("msg-error");
        return;
    }

    if (contraseña.length < 4) {
        loginMensaje.textContent = "La contraseña debe tener al menos 4 caracteres.";
        loginMensaje.classList.add("msg-error");
        return;
    }

    const usuario = {
        nombre: mode === "register" ? nombre : correo.split("@")[0],
        correo
    };
    localStorage.setItem("sesionDiseñoChavez", JSON.stringify(usuario));

    loginMensaje.textContent = mode === "register"
        ? `Registro exitoso. ¡Bienvenido/a, ${usuario.nombre}!`
        : `¡Bienvenido/a, ${usuario.nombre}!`;
    loginMensaje.classList.add("login-success");
    setTimeout(() => {
        window.location.href = "indexpag.html";
    }, 800);
});
