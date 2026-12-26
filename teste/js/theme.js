import { activeGroup } from "./config.js";

// Estilos específicos de cada categoria (Azul, Amarelo, Vermelho, Verde)
export const CATEGORY_STYLES = {
    blue: {
        darkCard: "bg-gray-800 border-gray-700",
        darkHeader: "bg-blue-900/40 border-b border-gray-700",
        darkTitle: "font-semibold text-blue-400",
        darkBadge: "bg-blue-900 text-blue-300",
        darkChip: "bg-blue-900/50 text-blue-100 border-blue-700/50",
        pinkCard: "bg-blue-950/90 border-blue-800 text-white",
        pinkHeader: "bg-blue-800 border-b border-blue-700",
        pinkTitle: "font-bold text-white",
        pinkBadge: "bg-blue-600 text-white",
        pinkChip: "bg-blue-900/90 text-white border-blue-700",
        modalDot: "bg-blue-500",
        rankBadgeDark: "text-blue-400",
        rankBadgePink: "bg-blue-800 text-white px-2 py-0.5 rounded-md text-xs font-bold"
    },
    yellow: {
        darkCard: "bg-gray-800 border-gray-700",
        darkHeader: "bg-yellow-900/40 border-b border-gray-700",
        darkTitle: "font-semibold text-yellow-400",
        darkBadge: "bg-yellow-900 text-yellow-300",
        darkChip: "bg-yellow-900/50 text-yellow-100 border-yellow-700/50",
        pinkCard: "bg-amber-950/90 border-amber-800 text-white",
        pinkHeader: "bg-amber-600 border-b border-amber-700",
        pinkTitle: "font-bold text-gray-950",
        pinkBadge: "bg-amber-900 text-amber-100",
        pinkChip: "bg-amber-900/90 text-amber-50 border-amber-700",
        modalDot: "bg-yellow-400",
        rankBadgeDark: "text-yellow-400",
        rankBadgePink: "bg-amber-500 text-gray-950 px-2 py-0.5 rounded-md text-xs font-bold"
    },
    red: {
        darkCard: "bg-gray-800 border-gray-700",
        darkHeader: "bg-red-900/40 border-b border-gray-700",
        darkTitle: "font-semibold text-red-400",
        darkBadge: "bg-red-900 text-red-300",
        darkChip: "bg-red-900/50 text-red-100 border-red-700/50",
        pinkCard: "bg-red-950/90 border-red-800 text-white",
        pinkHeader: "bg-red-800 border-b border-red-700",
        pinkTitle: "font-bold text-white",
        pinkBadge: "bg-red-600 text-white",
        pinkChip: "bg-red-900/90 text-white border-red-700",
        modalDot: "bg-red-500",
        rankBadgeDark: "text-red-400",
        rankBadgePink: "bg-red-800 text-white px-2 py-0.5 rounded-md text-xs font-bold"
    },
    green: {
        darkCard: "bg-gray-800 border-gray-700",
        darkHeader: "bg-green-900/40 border-b border-gray-700",
        darkTitle: "font-semibold text-green-400",
        darkBadge: "bg-green-900 text-green-300",
        darkChip: "bg-green-900/50 text-green-100 border-green-700/50",
        pinkCard: "bg-green-950/90 border-green-800 text-white",
        pinkHeader: "bg-green-800 border-b border-green-700",
        pinkTitle: "font-bold text-white",
        pinkBadge: "bg-green-600 text-white",
        pinkChip: "bg-green-900/90 text-white border-green-700",
        modalDot: "bg-green-500",
        rankBadgeDark: "text-green-400",
        rankBadgePink: "bg-green-800 text-white px-2 py-0.5 rounded-md text-xs font-bold"
    },
    orange: {
        darkCard: "bg-gray-800 border-gray-700",
        darkHeader: "bg-orange-900/40 border-b border-gray-700",
        darkTitle: "font-semibold text-orange-400",
        darkBadge: "bg-orange-900 text-orange-300",
        darkChip: "bg-orange-900/50 text-orange-100 border-orange-700/50",
        pinkCard: "bg-orange-950/90 border-orange-800 text-white",
        pinkHeader: "bg-orange-800 border-b border-orange-700",
        pinkTitle: "font-bold text-white",
        pinkBadge: "bg-orange-600 text-white",
        pinkChip: "bg-orange-900/90 text-white border-orange-700",
        modalDot: "bg-orange-500",
        rankBadgeDark: "text-orange-400",
        rankBadgePink: "bg-orange-800 text-white px-2 py-0.5 rounded-md text-xs font-bold"
    },
    purple: {
        darkCard: "bg-gray-800 border-gray-700",
        darkHeader: "bg-purple-900/40 border-b border-gray-700",
        darkTitle: "font-semibold text-purple-400",
        darkBadge: "bg-purple-900 text-purple-300",
        darkChip: "bg-purple-900/50 text-purple-100 border-purple-700/50",
        pinkCard: "bg-purple-950/90 border-purple-800 text-white",
        pinkHeader: "bg-purple-800 border-b border-purple-700",
        pinkTitle: "font-bold text-white",
        pinkBadge: "bg-purple-600 text-white",
        pinkChip: "bg-purple-900/90 text-white border-purple-700",
        modalDot: "bg-purple-500",
        rankBadgeDark: "text-purple-400",
        rankBadgePink: "bg-purple-800 text-white px-2 py-0.5 rounded-md text-xs font-bold"
    }
};

export function applyThemeAndConfig() {
    document.getElementById('page-title').textContent = `Nivelamento - ${activeGroup.name}`;
    document.getElementById('login-title').textContent = activeGroup.name;
    document.getElementById('voting-header-title').textContent = `Votação (${activeGroup.name})`;
    document.getElementById('admin-main-title').textContent = `Painel Admin - ${activeGroup.name}`;

    const body = document.getElementById('body-theme');

    if (activeGroup.isPink) {
        // Paleta rosa #ffa3c4 e tons #e78dae #ce7798 #b66081 #9d4a6b com textos escuros legíveis
        body.className = "min-h-screen font-sans transition-colors duration-300 text-gray-900";
        body.style.backgroundColor = "#ffa3c4";

        document.getElementById('login-card').className = "p-8 rounded-2xl shadow-xl w-full max-w-sm border text-center transition-colors";
        document.getElementById('login-card').style.backgroundColor = "#e78dae";
        document.getElementById('login-card').style.borderColor = "#ce7798";

        document.getElementById('login-icon').className = "w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-white shadow-sm";
        document.getElementById('login-icon').style.backgroundColor = "#9d4a6b";

        document.getElementById('login-title').className = "text-2xl font-bold mb-2 text-gray-900";
        document.getElementById('login-subtitle').className = "text-gray-800 text-sm mb-6";

        const btnLogin = document.getElementById('btn-login');
        btnLogin.className = "w-full font-bold py-3 px-4 rounded-xl transition-colors duration-200 text-white shadow-md";
        btnLogin.style.backgroundColor = "#9d4a6b";

        document.getElementById('voting-card-bg').className = "rounded-xl p-4 border mb-6 shadow-sm";
        document.getElementById('voting-card-bg').style.backgroundColor = "#e78dae";
        document.getElementById('voting-card-bg').style.borderColor = "#ce7798";

        document.getElementById('progress-bar').style.backgroundColor = "#9d4a6b";

        document.getElementById('pool-title').className = "text-sm font-bold uppercase tracking-wider mb-3 text-gray-900";
        document.getElementById('pool-available').style.backgroundColor = "rgba(255, 255, 255, 0.45)";
        document.getElementById('pool-available').style.borderColor = "#ce7798";

        const submitBtn = document.getElementById('submitBtn');
        submitBtn.className = "w-full font-bold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 text-white shadow-md disabled:opacity-50";
        submitBtn.style.backgroundColor = "#9d4a6b";

        document.getElementById('footer-bar').style.backgroundColor = "rgba(255, 163, 196, 0.95)";
        document.getElementById('footer-bar').style.borderColor = "#ce7798";
        document.getElementById('logout-btn-vote').className = "absolute right-0 top-4 text-sm font-bold text-gray-900 hover:opacity-70";

        // Admin screen styles
        document.getElementById('admin-points-config').style.backgroundColor = "#e78dae";
        document.getElementById('admin-points-config').style.borderColor = "#ce7798";
        document.getElementById('admin-results').style.backgroundColor = "#e78dae";
        document.getElementById('admin-results').style.borderColor = "#ce7798";
        document.getElementById('admin-manage-box').style.backgroundColor = "#e78dae";
        document.getElementById('admin-manage-box').style.borderColor = "#ce7798";
        document.getElementById('admin-history').style.backgroundColor = "#e78dae";
        document.getElementById('admin-history').style.borderColor = "#ce7798";

        document.getElementById('draw-modal-box').style.backgroundColor = "#fce4ec";
        document.getElementById('draw-modal-box').style.borderColor = "#ce7798";
        document.getElementById('draw-modal-box').className += " text-gray-900";

        document.getElementById('success-card').style.backgroundColor = "#e78dae";
        document.getElementById('success-card').style.borderColor = "#ce7798";
        document.getElementById('success-card').className += " text-gray-900";

        document.getElementById('action-sheet-box').style.backgroundColor = "#e78dae";
        document.getElementById('action-sheet-box').style.borderColor = "#ce7798";
        document.getElementById('action-sheet-box').className += " text-gray-900";
    } else {
        body.className = "bg-gray-900 text-gray-100 min-h-screen font-sans transition-colors duration-300";
        document.getElementById('login-card').className = "bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-sm border border-gray-700 text-center transition-colors";
        document.getElementById('login-icon').className = "w-16 h-16 bg-blue-500/20 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4";
        document.getElementById('btn-login').className = "w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-400 text-white font-bold py-3 px-4 rounded-xl transition-colors duration-200";
        document.getElementById('voting-card-bg').className = "bg-gray-800 rounded-xl p-4 border border-gray-700 mb-6";
        document.getElementById('pool-title').className = "text-sm font-bold text-gray-400 uppercase tracking-wider mb-3";
        document.getElementById('pool-available').className = "flex flex-wrap gap-2 min-h-[60px] p-3 bg-gray-800/40 rounded-xl border-2 border-dashed border-gray-600";
        document.getElementById('submitBtn').className = "w-full bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 disabled:text-gray-500 text-white font-bold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2";
        document.getElementById('footer-bar').className = "fixed bottom-0 left-0 right-0 bg-gray-900/90 backdrop-blur border-t border-gray-700 p-4 shadow-lg z-10";
        document.getElementById('logout-btn-vote').className = "absolute right-0 top-4 text-sm text-red-400 hover:text-red-300 font-medium";
        document.getElementById('admin-points-config').className = "bg-gray-800 rounded-xl border border-gray-700 p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-3";
        document.getElementById('admin-results').className = "bg-gray-800 rounded-xl border border-gray-700 overflow-hidden mb-8";
        document.getElementById('admin-manage-box').className = "bg-gray-800 rounded-xl border border-gray-700 p-4 mb-8";
        document.getElementById('admin-history').className = "bg-gray-800 rounded-xl border border-gray-700 overflow-hidden mb-8";
        document.getElementById('draw-modal-box').className = "w-full max-w-lg bg-gray-800 text-white rounded-2xl p-6 shadow-2xl border border-gray-700 max-h-[85vh] flex flex-col";
        document.getElementById('success-card').className = "bg-gray-800 border border-gray-700 p-8 rounded-2xl max-w-sm w-full text-center shadow-2xl text-white";
        document.getElementById('action-sheet-box').className = "bg-gray-800 w-full max-w-md rounded-t-2xl slide-up overflow-hidden border-t border-x border-gray-700 text-white";
    }

    if (activeGroup.easyMode) {
        const { categories } = activeGroup;
        const perLevel = Object.values(categories)[0].requiredCount;
        body.classList.add('modo-facil');
        document.getElementById('login-subtitle').textContent = "Digite a sua senha de 6 números e toque em Entrar";
        document.getElementById('voting-guide-note').textContent = `São ${Object.keys(categories).length} níveis, com ${perLevel} pessoas em cada um. Errou? Toque no nome de novo para trocar. Se preferir, segure o nome e arraste até o nível.`;
        document.getElementById('voting-guide').classList.remove('hidden');
    }

    // Construir HTML dinâmico das categorias de votação mantendo as cores próprias (Azul, Amarelo, Vermelho, Verde)
    const container = document.getElementById('categories-container');
    container.innerHTML = '';

    Object.keys(activeGroup.categories).forEach(key => {
        const cat = activeGroup.categories[key];
        const style = CATEGORY_STYLES[cat.colorClass] || CATEGORY_STYLES.blue;

        const cardBg = activeGroup.isPink ? style.pinkCard : style.darkCard;
        const headerBg = activeGroup.isPink ? style.pinkHeader : style.darkHeader;
        const titleColor = activeGroup.isPink ? style.pinkTitle : style.darkTitle;
        const badgeColor = activeGroup.isPink ? style.pinkBadge : style.darkBadge;

        container.innerHTML += `
        <div class="${cardBg} rounded-xl border flex flex-col overflow-hidden shadow-md">
            <div class="${headerBg} px-3 py-2.5 flex justify-between items-center">
                <h3 class="${titleColor}">${cat.name}</h3>
                <span id="count-${key}" class="text-xs font-bold ${badgeColor} px-2.5 py-1 rounded-full">0/${cat.requiredCount}</span>
            </div>
            ${cat.description ? `<p class="px-3 pt-2 text-sm opacity-90">${cat.description}</p>` : ''}
            <div id="pool-${key}" class="p-3 flex-1 flex flex-col gap-2 min-h-[100px]"></div>
        </div>`;
    });
}
