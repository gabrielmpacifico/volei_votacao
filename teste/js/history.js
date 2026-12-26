import { activeGroup } from "./config.js";
import { db, collection, getDocsFromServer, doc } from "./firebase.js";
import { escapeHtml } from "./ui.js";

// O histórico fica na coleção de configuração do grupo, ao lado do documento "points".
const PREFIX = 'historico_';

export function historyRef(isoDate) {
    return doc(db, activeGroup.colConfig, PREFIX + isoDate);
}

export async function loadHistory() {
    const container = document.getElementById('admin-history');
    try {
        const snap = await getDocsFromServer(collection(db, activeGroup.colConfig));
        const entries = [];
        snap.forEach(d => { if (d.id.startsWith(PREFIX)) entries.push(d.data()); });
        entries.sort((a, b) => b.date.localeCompare(a.date));

        const rowBorder = activeGroup.isPink ? "border-[#ce7798]" : "border-gray-700";
        container.innerHTML = entries.map(h => `
            <details class="p-3 border-b last:border-0 ${rowBorder}">
                <summary class="cursor-pointer font-semibold">${new Date(h.date).toLocaleDateString('pt-BR')} <span class="text-sm font-normal opacity-80">(${h.voteCount} votos)</span></summary>
                <ol class="mt-2 text-sm flex flex-col gap-1">${h.ranking.map((p, i) => `
                    <li class="flex justify-between gap-2">
                        <span class="truncate">${i + 1}. ${escapeHtml(p.name)}</span>
                        <span class="shrink-0 opacity-80">${escapeHtml(p.category)} · ${p.score} pts</span>
                    </li>`).join('')}
                </ol>
            </details>`).join('') || '<div class="p-4 text-sm opacity-70">Nenhuma votação encerrada ainda.</div>';
    } catch (e) {
        console.error(e);
        container.innerHTML = '<div class="p-4 text-sm">Erro ao carregar o histórico.</div>';
    }
}
