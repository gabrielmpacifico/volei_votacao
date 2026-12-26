// Detecção do Grupo pela URL (?grupo=domingo ou /tema-rosa)
const urlParams = new URLSearchParams(window.location.search);
const path = window.location.pathname;
let grupoParam = urlParams.get('grupo');
if (!grupoParam) {
    if (path.includes('tema-rosa') || path.includes('domingo')) grupoParam = 'domingo';
    else grupoParam = 'sextou';
}

// Definição dos Grupos com Paletas e Cores de Categorias
export const GROUPS = {
    sextou: {
        name: "Vôlei Sextou",
        adminPass: "18273645",
        colUsers: "volleyball_users",
        colVotes: "volleyball_votes",
        colConfig: "volleyball_config",
        categories: {
            iniciante: { name: "Iniciante", defaultPoints: 2, requiredCount: 3, colorClass: "green" },
            amador: { name: "Amador", defaultPoints: 4, requiredCount: 3, colorClass: "blue" },
            intermediario: { name: "Intermediário", defaultPoints: 7, requiredCount: 3, colorClass: "yellow" },
            avancado: { name: "Avançado", defaultPoints: 10, requiredCount: 3, colorClass: "red" }
        },
        isPink: false
    },
    domingo: {
        name: "Domingo na Quadra",
        adminPass: "87654321",
        colUsers: "domingo_users",
        colVotes: "domingo_votes",
        colConfig: "domingo_config",
        categories: {
            construcao: { name: "Fundamentos em construção", defaultPoints: 1, requiredCount: 6, colorClass: "blue" },
            consistentes: { name: "Fundamentos consistentes", defaultPoints: 2, requiredCount: 6, colorClass: "yellow" },
            avancados: { name: "Fundamentos avançados", defaultPoints: 4, requiredCount: 6, colorClass: "red" }
        },
        isPink: true
    }
};

export const groupKey = GROUPS[grupoParam] ? grupoParam : 'sextou';
export const activeGroup = GROUPS[groupKey];
export const ADMIN_PASS = activeGroup.adminPass;
