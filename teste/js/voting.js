import { activeGroup } from "./config.js";
import { db, collection, getDocsFromServer, getDocFromServer, doc, writeBatch } from "./firebase.js";
import { CATEGORY_STYLES } from "./theme.js";
import { escapeHtml, showError, showScreen } from "./ui.js";
import { loadAdminData } from "./admin.js";
import { adminSignIn, adminSignOut, loginErrorMessage } from "./auth.js";
import { enableDrag } from "./drag.js";

let PLAYERS_LIST = [];
let currentUserDocId = null;
let currentUserName = null;
let currentAccess = null; // senha usada no login; as regras do banco a conferem ao gravar o voto
let adminMode = false;
let playerAssignments = {};

// No modo admin o celular abre o teclado completo, já que a senha pode ter letras
export function toggleAdminMode() {
    adminMode = !adminMode;
    const input = document.getElementById('password-input');
    input.value = '';
    input.inputMode = adminMode ? 'text' : 'numeric';
    input.placeholder = adminMode ? "Senha de admin" : "Sua Senha";
    document.getElementById('btn-admin-mode').textContent = adminMode ? "Voltar para a votação" : "Entrar como administrador";
}

export async function handleLogin() {
    const input = document.getElementById('password-input');
    const pass = input.value.trim();
    if (!pass) return;

    const btn = document.getElementById('btn-login');
    btn.disabled = true; btn.textContent = "Verificando...";
    try {
        if (adminMode) await loginAdmin(pass);
        else await loginVoter(pass);
    } catch (e) {
        console.error(e);
        showError(loginErrorMessage(e));
    }
    btn.disabled = false; btn.textContent = "Entrar";
    input.value = "";
}

async function loginAdmin(pass) {
    if (!await adminSignIn(pass)) {
        showError("Senha incorreta!");
        return;
    }
    toggleAdminMode();
    showScreen('admin-screen');
    loadAdminData();
}

async function loginVoter(pass) {
    // Consulta só a senha digitada; a lista de senhas nunca vem para o navegador
    const access = /^\d{6}$/.test(pass) ? await getDocFromServer(doc(db, activeGroup.colAccess, pass)) : null;
    if (!access?.exists()) {
        showError("Senha incorreta!");
        return;
    }

    const snap = await getDocsFromServer(collection(db, activeGroup.colUsers));
    let foundUser = null;
    PLAYERS_LIST = [];
    snap.forEach(docSnap => {
        const data = docSnap.data();
        PLAYERS_LIST.push(data.name);
        if (docSnap.id === access.data().userId) foundUser = { ...data, id: docSnap.id };
    });
    PLAYERS_LIST.sort();

    if (!foundUser) {
        showError("Senha incorreta!");
    } else if (foundUser.voted) {
        showError("Você já enviou seus votos! Não é possível votar novamente.");
    } else {
        currentUserDocId = foundUser.id;
        currentUserName = foundUser.name;
        currentAccess = pass;
        document.getElementById('current-user-name').textContent = currentUserName;
        initVotingState();
        showScreen('voting-screen');
    }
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
        btn.dataset.player = player;
        if (activeGroup.easyMode && catId !== 'available') {
            const hint = document.createElement('span');
            hint.className = "text-sm font-normal underline shrink-0 ml-2";
            hint.textContent = "Trocar";
            btn.appendChild(hint);
        }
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
    if (activeGroup.easyMode) {
        const remaining = totalPlayers - distributedCount;
        document.getElementById('pool-title').textContent = remaining > 0 ? "Toque em um nome para escolher o nível" : "Tudo pronto!";
        if (remaining === 0) {
            document.getElementById('pool-available').innerHTML = '<p class="text-lg">Todos já têm um nível. Confira abaixo e toque em <strong>Enviar Votos</strong>.</p>';
        }
        submitBtn.textContent = remaining > 0 ? (remaining === 1 ? "Falta 1 pessoa" : `Faltam ${remaining} pessoas`) : "Enviar Votos";
        const slots = Object.values(activeGroup.categories).reduce((sum, cat) => sum + cat.requiredCount, 0);
        if (totalPlayers !== slots) {
            document.getElementById('pool-title').textContent = `Avise quem organiza: a lista tem ${totalPlayers} pessoas e precisa ter ${slots} para votar.`;
            submitBtn.textContent = "Votação indisponível";
        }
    }
    submitBtn.onclick = submitBtn.disabled ? null : submitVotesToFirebase;
}

if (activeGroup.easyMode) {
    enableDrag(document.getElementById('voting-screen'), {
        getTargets: (player) => {
            const current = playerAssignments[player];
            const targets = Object.entries(activeGroup.categories).map(([id, cat]) => {
                const count = PLAYERS_LIST.filter(p => playerAssignments[p] === id).length;
                const isFull = count >= cat.requiredCount;
                return {
                    id,
                    label: cat.name,
                    description: cat.description,
                    info: id === current ? "Está aqui" : isFull ? "Completo" : `${count}/${cat.requiredCount}`,
                    dotClass: CATEGORY_STYLES[cat.colorClass].modalDot,
                    disabled: isFull || id === current
                };
            });
            if (current !== 'available') targets.push({ id: 'available', label: "Tirar deste nível", info: "", dotClass: "bg-white", disabled: false });
            return targets;
        },
        onDrop: (player, id) => {
            playerAssignments[player] = id;
            renderVotingUI();
        }
    });
}

function getPlayerStyle(catId) {
    const size = activeGroup.easyMode ? "px-4 py-3 text-lg" : "px-3 py-2 text-sm";
    const base = `${size} rounded-lg font-medium transition-transform active:scale-95 text-left truncate border`;
    if (catId === 'available') {
        if (activeGroup.isPink) {
            return `${base} bg-[#e78dae] text-gray-900 font-semibold border-[#ce7798] shadow-sm w-auto inline-block`;
        }
        return `${base} bg-gray-800 text-gray-200 border-gray-700 w-auto inline-block`;
    }

    const cat = activeGroup.categories[catId];
    const style = CATEGORY_STYLES[cat?.colorClass] || CATEGORY_STYLES.blue;
    const chipColor = activeGroup.isPink ? style.pinkChip : style.darkChip;

    if (activeGroup.easyMode) return `${base} ${chipColor} w-full flex items-center justify-between shadow-sm`;
    return `${base} ${chipColor} w-full flex items-center justify-between before:content-['≡'] before:mr-2 before:opacity-60 shadow-sm`;
}

function openActionModal(player) {
    const currentCat = playerAssignments[player];
    document.getElementById('modalTitle').innerHTML = `${activeGroup.easyMode ? 'Escolha o nível de' : 'Mover'} <span class="${activeGroup.isPink ? 'text-gray-950 font-extrabold underline' : 'text-blue-400'}">${escapeHtml(player)}</span>`;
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
        btn.innerHTML = `<span>${activeGroup.easyMode ? 'Tirar deste nível' : 'Remover para Disponíveis'}</span>`;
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
                <span class="w-3 h-3 rounded-full ${style.modalDot} inline-block shadow-sm shrink-0"></span>
                <span>${cat.name}${cat.description ? `<span class="block ${activeGroup.easyMode ? 'text-base' : 'text-sm'} font-normal">${cat.description}</span>` : ''}</span>
            </span>
            <span class="text-xs px-2 py-1 ml-2 shrink-0 rounded ${activeGroup.isPink ? 'bg-[#9d4a6b] text-white' : 'bg-gray-800'}">${activeGroup.easyMode && isFull ? 'Completo' : `${localCounts[catKey]}/${cat.requiredCount}`}</span>`;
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
        batch.set(doc(db, activeGroup.colVotes, currentUserDocId), { voter: currentUserName, votes: finalData, timestamp: new Date().toISOString(), access: currentAccess });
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
    currentAccess = null;
    adminSignOut();
    showScreen('login-screen');
}
