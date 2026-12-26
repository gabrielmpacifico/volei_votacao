import { applyThemeAndConfig } from "./theme.js";
import { closeError } from "./ui.js";
import { handleLogin, closeModal, logout } from "./voting.js";
import { addPlayer, resetDatabase, savePointsConfig } from "./admin.js";
import { openDrawModal, closeDrawModal, generateTeams, toggleAllPresent, copyTeams } from "./draw.js";

// Funções chamadas pelos onclick do HTML
Object.assign(window, {
    closeError, closeModal, logout,
    addPlayer, resetDatabase, savePointsConfig,
    openDrawModal, closeDrawModal, generateTeams, toggleAllPresent, copyTeams
});

applyThemeAndConfig();

// A lista de participantes só muda pelo painel admin: abrir a página nunca grava no banco.
const btnLogin = document.getElementById('btn-login');
btnLogin.disabled = false;
btnLogin.textContent = "Entrar";
btnLogin.onclick = handleLogin;
