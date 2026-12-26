export function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
}

export function showError(msg) {
    document.getElementById('error-msg').textContent = msg;
    document.getElementById('errorModal').classList.remove('hidden');
}

export function closeError() {
    document.getElementById('errorModal').classList.add('hidden');
}

const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

// Todo nome digitado por usuário precisa passar por aqui antes de entrar em innerHTML.
export function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, c => HTML_ESCAPES[c]);
}
