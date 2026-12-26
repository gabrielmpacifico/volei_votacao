import { activeGroup } from "./config.js";
import { escapeHtml } from "./ui.js";

const DRAW_ATTEMPTS = 300;

let players = [];
let currentTeams = [];
const absent = new Set();

export function setDrawPlayers(ranking) {
    players = ranking;
}

function shuffle(list) {
    const result = [...list];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

const totalScore = (team) => team.reduce((sum, p) => sum + p.score, 0);

// Cada "pote" tem um jogador por time, em ordem de ranking; o sorteio é dentro do pote.
function drawOnce(list, numTeams) {
    const sorted = shuffle(list).sort((a, b) => b.score - a.score);
    const teams = Array.from({ length: numTeams }, () => []);
    for (let i = 0; i < sorted.length; i += numTeams) {
        const order = shuffle(teams);
        sorted.slice(i, i + numTeams).forEach((p, idx) => order[idx].push(p));
    }
    return teams;
}

// Gera vários sorteios e escolhe ao acaso um dos 10% mais equilibrados.
export function drawTeams(list, numTeams) {
    const spread = (teams) => {
        const averages = teams.map(t => totalScore(t) / t.length);
        return Math.max(...averages) - Math.min(...averages);
    };
    const options = Array.from({ length: DRAW_ATTEMPTS }, () => drawOnce(list, numTeams))
        .map(teams => ({ teams, spread: spread(teams) }))
        .sort((a, b) => a.spread - b.spread);
    return options[Math.floor(Math.random() * DRAW_ATTEMPTS / 10)].teams;
}

const presentPlayers = () => players.filter(p => !absent.has(p.name));

function clearTeams() {
    currentTeams = [];
    document.getElementById('draw-results-container').innerHTML =
        '<p class="text-sm opacity-70 text-center py-4">Marque quem está presente e clique em "Gerar Sorteio".</p>';
    document.getElementById('btn-copy-teams').classList.add('hidden');
}

function updatePresentCount() {
    document.getElementById('draw-present-count').textContent = `Presentes: ${presentPlayers().length}/${players.length}`;
}

function renderAttendance() {
    const container = document.getElementById('draw-attendance');
    container.innerHTML = '';
    [...players].sort((a, b) => a.name.localeCompare(b.name)).forEach(p => {
        const label = document.createElement('label');
        label.className = "flex items-center gap-2 text-sm px-2 py-1.5 rounded bg-black/10 min-w-0";
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = "shrink-0";
        checkbox.checked = !absent.has(p.name);
        checkbox.onchange = () => {
            if (checkbox.checked) absent.delete(p.name);
            else absent.add(p.name);
            updatePresentCount();
            clearTeams();
        };
        const name = document.createElement('span');
        name.className = "truncate";
        name.textContent = p.name;
        label.append(checkbox, name);
        container.appendChild(label);
    });
    updatePresentCount();
}

export function openDrawModal() {
    if (players.length === 0) {
        alert("Carregando ou sem participantes no ranking.");
        return;
    }
    renderAttendance();
    clearTeams();
    document.getElementById('drawModal').classList.remove('hidden');
}

export function closeDrawModal() {
    document.getElementById('drawModal').classList.add('hidden');
}

export function toggleAllPresent() {
    if (absent.size > 0) absent.clear();
    else players.forEach(p => absent.add(p.name));
    renderAttendance();
    clearTeams();
}

export function generateTeams() {
    const numTeams = parseInt(document.getElementById('num-teams').value);
    const present = presentPlayers();
    if (present.length < numTeams) {
        alert(`Marque pelo menos ${numTeams} presentes para formar ${numTeams} times.`);
        return;
    }

    currentTeams = drawTeams(present, numTeams);
    const teamBg = activeGroup.isPink ? "bg-[#e78dae] border-[#ce7798]" : "bg-gray-700/70 border-gray-600";
    const container = document.getElementById('draw-results-container');
    container.innerHTML = currentTeams.map((team, tIdx) => `
        <div class="${teamBg} border rounded-xl p-4 shadow-sm">
            <div class="flex justify-between items-center mb-2 border-b border-black/15 pb-1">
                <h4 class="font-bold text-base">🏐 Time ${tIdx + 1}</h4>
                <span class="text-xs font-semibold px-2 py-0.5 rounded bg-black/15">Pontuação Total: ${totalScore(team)} pts</span>
            </div>
            <ul class="flex flex-col gap-1 text-sm">${team.map((p, i) => `
                <li class="flex justify-between items-center py-0.5 px-2 rounded bg-black/5">
                    <span>${i + 1}. <strong>${escapeHtml(p.name)}</strong></span>
                    <span class="text-xs opacity-75">${p.score} pts</span>
                </li>`).join('')}
            </ul>
        </div>`).join('');
    document.getElementById('btn-copy-teams').classList.remove('hidden');
    container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export async function copyTeams() {
    const text = currentTeams
        .map((team, i) => `🏐 *Time ${i + 1}*\n${team.map(p => `- ${p.name}`).join('\n')}`)
        .join('\n\n');
    try {
        await navigator.clipboard.writeText(text);
        const btn = document.getElementById('btn-copy-teams');
        btn.textContent = "✅ Copiado!";
        setTimeout(() => { btn.textContent = "📋 Copiar Times"; }, 2000);
    } catch (e) {
        prompt("Copie os times:", text);
    }
}
