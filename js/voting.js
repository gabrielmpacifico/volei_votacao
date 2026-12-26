import { activeGroup, ADMIN_PASS } from "./config.js";
import { db, collection, getDocsFromServer, doc, writeBatch } from "./firebase.js";
import { CATEGORY_STYLES } from "./theme.js";
import { escapeHtml, showError, showScreen } from "./ui.js";
import { loadAdminData } from "./admin.js";

let PLAYERS_LIST = [];
let currentUserDocId = null;
let currentUserName = null;
let playerAssignments = {};

export async function handleLogin() {
    const pass = document.getElementById('password-input').value;
    if(!pass) return;

    const btn = document.getElementById('btn-login');
    btn.disabled = true; btn.textContent = "Verificando...";

    if (pass === ADMIN_PASS) {
        showScreen('admin-screen');
        loadAdminData();
        btn.disabled = false; btn.textContent = "Entrar";
        document.getElementById('password-input').value = "";
        return;
    }

    try {
        const usersRef = collection(db, activeGroup.colUsers);
        const snap = await getDocsFromServer(usersRef);
        let foundUser = null;

        PLAYERS_LIST = [];
        snap.forEach(docSnap => {
            const data = docSnap.data();
            PLAYERS_LIST.push(data.name);
            if (data.password === pass) foundUser = { id: docSnap.id, ...data };
        });
        PLAYERS_LIST.sort();

        if (foundUser) {
            if (foundUser.voted) {
                showError("Você já enviou seus votos! Não é possível votar novamente.");
            } else {
                currentUserDocId = foundUser.id;
                currentUserName = foundUser.name;
                document.getElementById('current-user-name').textContent = currentUserName;
                initVotingState();
                showScreen('voting-screen');
            }
        } else {
            showError("Senha incorreta!");
        }
    } catch (e) {
        showError("Erro ao verificar senha. Verifique sua conexão e tente novamente.");
    }
    btn.disabled = false; btn.textContent = "Entrar";
    document.getElementById('password-input').value = "";
}

function initVotingState() {
    playerAssignments = {};
    PLAYERS_LIST.forEach(p => playerAssignments[p] = 'available');
    document.getElementById('submitBtn').textContent = "Enviar Votos";
    renderVotingUI();
}

function renderVotingUI() {
    document.getElementById('pool-available').innerHTML = '';
    Object.keys(activeGroup.categories).forEach(catKey => {
        const el = document.getElementById(`pool-${catKey}`);
        if (el) el.innerHTML = '';
    });

    let distributedCount = 0;
    let categoryCounts = {};
    Object.keys(activeGroup.categories).forEach(k => categoryCounts[k] = 0);

    PLAYERS_LIST.forEach(player => {
        const catId = playerAssignments[player];
        if (catId !== 'available') {
            distributedCount++;
            if (categoryCounts[catId] !== undefined) categoryCounts[catId]++;
        }

        const btn = document.createElement('button');
        btn.textContent = player;
        btn.className = getPlayerStyle(catId);
        btn.onclick = () => openActionModal(player);

        if (catId === 'available') {
            document.getElementById('pool-available').appendChild(btn);
        } else {
            const poolEl = document.getElementById(`pool-${catId}`);
            if (poolEl) poolEl.appendChild(btn);
        }
    });

    const totalPlayers = PLAYERS_LIST.length;
    document.getElementById('progress-text').textContent = `${distributedCount}/${totalPlayers}`;
    document.getElementById('progress-bar').style.width = `${(distributedCount / totalPlayers) * 100}%`;

    let allValid = true;
    Object.keys(activeGroup.categories).forEach(catKey => {
        const count = categoryCounts[catKey];
        const required = activeGroup.categories[catKey].requiredCount;
        const badge = document.getElementById(`count-${catKey}`);
        if (badge) {
            badge.textContent = `${count}/${required}`;
            if (count === required) badge.classList.add('ring-2', 'ring-white/80');
            else badge.classList.remove('ring-2', 'ring-white/80');
        }
        if (count !== required) allValid = false;
    });

    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = !allValid || distributedCount !== totalPlayers;
    submitBtn.onclick = submitBtn.disabled ? null : submitVotesToFirebase;
}

function getPlayerStyle(catId) {
    const base = "px-3 py-2 rounded-lg text-sm font-medium transition-transform active:scale-95 text-left truncate border";
    if (catId === 'available') {
        if (activeGroup.isPink) {
            return `${base} bg-[#e78dae] text-gray-900 font-semibold border-[#ce7798] shadow-sm w-auto inline-block`;
        }
        return `${base} bg-gray-800 text-gray-200 border-gray-700 w-auto inline-block`;
    }

    const cat = activeGroup.categories[catId];
    const style = CATEGORY_STYLES[cat?.colorClass] || CATEGORY_STYLES.blue;
    const chipColor = activeGroup.isPink ? style.pinkChip : style.darkChip;

    return `${base} ${chipColor} w-full flex items-center justify-between before:content-['≡'] before:mr-2 before:opacity-60 shadow-sm`;
}

function openActionModal(player) {
    const currentCat = playerAssignments[player];
    document.getElementById('modalTitle').innerHTML = `Mover <span class="${activeGroup.isPink ? 'text-gray-950 font-extrabold underline' : 'text-blue-400'}">${escapeHtml(player)}</span>`;
    const opts = document.getElementById('modalOptions');
    opts.innerHTML = '';

    let localCounts = {};
    Object.keys(activeGroup.categories).forEach(k => localCounts[k] = 0);
    PLAYERS_LIST.forEach(p => { 
        const assigned = playerAssignments[p];
        if (assigned !== 'available' && localCounts[assigned] !== undefined) localCounts[assigned]++; 
    });

    if (currentCat !== 'available') {
        const btn = document.createElement('button');
        btn.className = "w-full text-left px-4 py-3 rounded-xl border font-medium flex justify-between shadow-sm " + (activeGroup.isPink ? "bg-[#ce7798] border-[#b66081] text-gray-900 font-semibold" : "bg-gray-700 border-gray-600 text-white");
        btn.innerHTML = `<span>Remover para Disponíveis</span>`;
        btn.onclick = () => { playerAssignments[player] = 'available'; closeModal(); renderVotingUI(); };
        opts.appendChild(btn);
    }

    Object.keys(activeGroup.categories).forEach(catKey => {
        if (catKey === currentCat) return;
        const cat = activeGroup.categories[catKey];
        const style = CATEGORY_STYLES[cat.colorClass] || CATEGORY_STYLES.blue;
        const isFull = localCounts[catKey] >= cat.requiredCount;

        const btn = document.createElement('button');
        let btnStyle = "";
        if (activeGroup.isPink) {
            btnStyle = isFull ? "bg-[#ce7798] border-[#b66081] text-gray-700 opacity-50" : "bg-[#ce7798] border-[#b66081] text-gray-900 font-bold hover:bg-[#b66081] hover:text-white";
        } else {
            btnStyle = isFull ? "bg-gray-800 border-gray-700 text-gray-500 opacity-60" : "bg-gray-700 border-gray-600 text-white";
        }

        btn.className = `w-full text-left px-4 py-3 rounded-xl border font-medium flex justify-between items-center shadow-sm transition-colors ${btnStyle}`;
        btn.innerHTML = `
            <span class="flex items-center gap-2.5">
                <span class="w-3 h-3 rounded-full ${style.modalDot} inline-block shadow-sm"></span>
                <span>${cat.name}</span>
            </span>
            <span class="text-xs px-2 py-1 rounded ${activeGroup.isPink ? 'bg-[#9d4a6b] text-white' : 'bg-gray-800'}">${localCounts[catKey]}/${cat.requiredCount}</span>`;
        btn.disabled = isFull;
        if(!isFull) {
            btn.onclick = () => { playerAssignments[player] = catKey; closeModal(); renderVotingUI(); };
        }
        opts.appendChild(btn);
    });
    document.getElementById('actionModal').classList.remove('hidden');
}

export function closeModal() {
    document.getElementById('actionModal').classList.add('hidden');
}

async function submitVotesToFirebase() {
    if(!currentUserDocId) return;
    const btn = document.getElementById('submitBtn');
    btn.disabled = true; btn.textContent = "Salvando...";

    const finalData = {};
    Object.keys(activeGroup.categories).forEach(k => finalData[k] = []);
    for (const [p, c] of Object.entries(playerAssignments)) { 
        if(c !== 'available' && finalData[c]) finalData[c].push(p); 
    }

    try {
        // Gravação única: ou salva o voto e marca "votou", ou não salva nada.
        const batch = writeBatch(db);
        batch.set(doc(db, activeGroup.colVotes, currentUserDocId), { voter: currentUserName, votes: finalData, timestamp: new Date().toISOString() });
        batch.update(doc(db, activeGroup.colUsers, currentUserDocId), { voted: true });
        await batch.commit();

        showScreen('success-screen');
    } catch (e) {
        showError("Erro ao salvar votos. Verifique a conexão.");
        btn.disabled = false; btn.textContent = "Enviar Votos";
    }
}

export function logout() {
    currentUserDocId = null;
    currentUserName = null;
    showScreen('login-screen');
}
