import { activeGroup, groupKey } from "./config.js";
import { db, collection, getDocsFromServer, doc, setDoc, getDoc, writeBatch, deleteField } from "./firebase.js";
import { CATEGORY_STYLES } from "./theme.js";
import { escapeHtml } from "./ui.js";
import { computeRanking } from "./ranking.js";
import { setDrawPlayers } from "./draw.js";
import { adminSignIn, loginErrorMessage } from "./auth.js";
import { historyRef, loadHistory } from "./history.js";

let users = [];
let accesses = []; // { id: senha, userId }

async function fetchList(colName) {
    const snap = await getDocsFromServer(collection(db, colName));
    const list = [];
    snap.forEach(d => list.push({ ...d.data(), id: d.id }));
    return list;
}

async function fetchResults() {
    const [votes, userList, configSnap] = await Promise.all([
        fetchList(activeGroup.colVotes),
        fetchList(activeGroup.colUsers),
        getDoc(doc(db, activeGroup.colConfig, 'points'))
    ]);

    const customPoints = configSnap.exists() ? configSnap.data() : {};
    const points = {};
    Object.keys(activeGroup.categories).forEach(k => {
        points[k] = customPoints[k] !== undefined ? customPoints[k] : activeGroup.categories[k].defaultPoints;
    });

    return { votes, users: userList, points, ...computeRanking(userList, votes, points, activeGroup.categories) };
}

const categoryName = (key) => key ? activeGroup.categories[key].name : "Reserva";

export async function loadAdminData() {
    loadHistory();
    try {
        const [results, accessList] = await Promise.all([fetchResults(), fetchList(activeGroup.colAccess)]);
        accesses = accessList;
        users = results.users;
        setDrawPlayers(results.ranking);

        renderPointsConfigUI(results.points);
        document.getElementById('admin-vote-count').textContent = `${results.voteCount} pessoas já votaram`;
        renderRanking(results.ranking);
        renderPlayers();
    } catch (e) {
        console.error(e);
        document.getElementById('admin-results').innerHTML = '<div class="p-4 text-red-400">Erro ao carregar dados do admin.</div>';
    }
}

function renderRanking(ranking) {
    const rowBg = activeGroup.isPink ? "bg-[#e78dae] border-[#ce7798] text-gray-900" : "bg-gray-800 border-gray-700";
    document.getElementById('admin-results').innerHTML = ranking.map((p, index) => {
        let badgeClass = activeGroup.isPink ? "text-gray-800 font-bold text-xs" : "text-gray-400 text-sm font-bold";
        if (p.category) {
            const style = CATEGORY_STYLES[activeGroup.categories[p.category].colorClass] || CATEGORY_STYLES.blue;
            badgeClass = activeGroup.isPink ? style.rankBadgePink : `${style.rankBadgeDark} text-sm font-bold`;
        }
        return `
        <div class="flex justify-between items-center p-3 ${rowBg} border-b last:border-0 gap-2">
            <div class="flex items-center gap-3 min-w-0">
                <span class="opacity-70 font-bold w-4 shrink-0">${index + 1}</span>
                <span class="font-semibold truncate">${escapeHtml(p.name)}</span>
            </div>
            <div class="flex items-center gap-2 shrink-0">
                <span class="${badgeClass}">${categoryName(p.category)}</span>
                <span class="${activeGroup.isPink ? 'bg-[#ce7798] text-gray-900 font-bold' : 'bg-gray-700 text-gray-300'} px-2 py-1 rounded text-sm w-16 text-center">${p.score} pts</span>
            </div>
        </div>`;
    }).join('') || '<div class="p-4 opacity-70">Nenhum participante.</div>';
}

const passwordOf = (userId) => accesses.find(a => a.userId === userId)?.id;

function renderPlayers() {
    const missing = users.filter(u => !passwordOf(u.id)).length;
    document.getElementById('missing-passwords').classList.toggle('hidden', missing === 0);
    document.getElementById('missing-passwords-text').textContent = `${missing === 1 ? '1 participante está' : `${missing} participantes estão`} sem senha e não consegue${missing === 1 ? '' : 'm'} votar.`;

    const itemBg = activeGroup.isPink ? "bg-[#e78dae] border-[#ce7798] text-gray-900" : "bg-gray-700/60 border-gray-600 text-white";
    const neutralBtn = activeGroup.isPink ? 'bg-[#ce7798] text-gray-900 hover:bg-[#b66081] hover:text-white' : 'bg-gray-600 hover:bg-gray-500 text-white';
    const list = document.getElementById('admin-players-list');
    list.innerHTML = [...users].sort((a, b) => a.name.localeCompare(b.name)).map(p => `
        <div class="flex justify-between items-center gap-2 ${itemBg} p-3 rounded-lg border shadow-sm">
            <div class="min-w-0">
                <div class="font-bold flex items-center gap-2">
                    <span class="truncate">${escapeHtml(p.name)}</span>
                    ${p.voted ? '<span class="bg-green-700 text-white text-[10px] px-1.5 py-0.5 rounded uppercase font-bold">Votou</span>' : '<span class="bg-amber-600 text-white text-[10px] px-1.5 py-0.5 rounded uppercase font-bold">Pendente</span>'}
                </div>
                <div class="text-sm mt-1 opacity-90">Senha: <span class="font-mono font-bold tracking-widest">${passwordOf(p.id) || 'sem senha'}</span></div>
            </div>
            <div class="flex gap-2 shrink-0">
                <button data-action="share" data-id="${escapeHtml(p.id)}" class="p-2 bg-green-700 hover:bg-green-600 text-white rounded transition-colors" title="Enviar senha pelo WhatsApp">📲</button>
                <button data-action="reset" data-id="${escapeHtml(p.id)}" class="p-2 ${neutralBtn} rounded transition-colors" title="Gerar nova senha">🔄</button>
                <button data-action="remove" data-id="${escapeHtml(p.id)}" class="p-2 bg-red-900/80 hover:bg-red-700 text-red-100 rounded transition-colors" title="Remover participante">🗑️</button>
            </div>
        </div>`).join('');

    list.onclick = (event) => {
        const btn = event.target.closest('button[data-action]');
        if (!btn) return;
        const user = users.find(u => u.id === btn.dataset.id);
        if (btn.dataset.action === 'share') sharePassword(user);
        else if (btn.dataset.action === 'reset') resetPassword(user);
        else removePlayer(user);
    };
}

function renderPointsConfigUI(currentPoints) {
    const fields = Object.keys(activeGroup.categories).map(k => {
        const cat = activeGroup.categories[k];
        const style = CATEGORY_STYLES[cat.colorClass] || CATEGORY_STYLES.blue;
        return `
        <div class="flex flex-col gap-1">
            <label class="text-xs font-bold opacity-95 flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded-full ${style.modalDot} inline-block"></span>
                <span>${cat.name}</span>
            </label>
            <div class="flex gap-2">
                <input type="number" id="pts-${k}" value="${currentPoints[k]}" class="w-full ${activeGroup.isPink ? 'bg-[#ce7798] text-gray-900 border-[#b66081] font-bold' : 'bg-gray-900 text-white border-gray-600'} border rounded-lg px-3 py-1.5 text-sm focus:outline-none">
            </div>
        </div>`;
    }).join('');
    document.getElementById('admin-points-config').innerHTML = `${fields}
        <div class="sm:col-span-2 pt-2">
            <button onclick="savePointsConfig()" class="w-full ${activeGroup.isPink ? 'bg-[#9d4a6b] hover:bg-[#b66081]' : 'bg-green-700 hover:bg-green-600'} text-white font-bold py-2 px-4 rounded-lg text-sm transition-colors shadow-md">Salvar Nova Pontuação</button>
        </div>`;
}

export async function savePointsConfig() {
    const newPoints = {};
    Object.keys(activeGroup.categories).forEach(k => {
        const val = parseInt(document.getElementById(`pts-${k}`).value);
        newPoints[k] = isNaN(val) ? 1 : val;
    });
    try {
        await setDoc(doc(db, activeGroup.colConfig, 'points'), newPoints);
        alert("Pontuações atualizadas com sucesso!");
        loadAdminData();
    } catch (e) {
        alert("Erro ao salvar pontuações.");
    }
}

// A senha é o id do documento de acesso, então não pode se repetir.
function newPassword(accessList) {
    const used = new Set(accessList.map(a => a.id));
    let pass;
    do {
        pass = (100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000).toString();
    } while (used.has(pass));
    return pass;
}

// Acrescenta ao batch a troca da senha de um participante
function setPassword(batch, userId, accessList) {
    accessList.filter(a => a.userId === userId).forEach(a => batch.delete(doc(db, activeGroup.colAccess, a.id)));
    const pass = newPassword(accessList);
    batch.set(doc(db, activeGroup.colAccess, pass), { userId });
    accessList.push({ id: pass, userId });
}

export async function createMissingPasswords() {
    try {
        const [userList, accessList] = await Promise.all([fetchList(activeGroup.colUsers), fetchList(activeGroup.colAccess)]);
        const batch = writeBatch(db);
        userList.filter(u => !accessList.some(a => a.userId === u.id)).forEach(u => {
            setPassword(batch, u.id, accessList);
            // Versões antigas guardavam a senha no próprio participante, visível a todos
            batch.update(doc(db, activeGroup.colUsers, u.id), { password: deleteField() });
        });
        await batch.commit();
        loadAdminData();
    } catch (e) { alert("Erro ao gerar senhas."); }
}

const normalizeName = (name) => name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR');

export async function addPlayer() {
    const nameInput = document.getElementById('new-player-name');
    const name = nameInput.value.trim().replace(/\s+/g, ' ');
    if (!name) return;
    if (name.includes('/')) {
        alert('O nome não pode conter "/".');
        return;
    }
    try {
        // Consulta o banco na hora: outro admin pode ter cadastrado o mesmo nome
        const [existing, accessList] = await Promise.all([fetchList(activeGroup.colUsers), fetchList(activeGroup.colAccess)]);
        const duplicate = existing.find(u => normalizeName(u.name) === normalizeName(name));
        if (duplicate) {
            alert(`"${duplicate.name}" já está cadastrado neste grupo. Use um nome diferente (ex: com sobrenome).`);
            return;
        }
        const batch = writeBatch(db);
        batch.set(doc(db, activeGroup.colUsers, name), { name: name, voted: false });
        setPassword(batch, name, accessList);
        // Remove voto antigo que tenha sobrado de alguém com o mesmo nome
        batch.delete(doc(db, activeGroup.colVotes, name));
        await batch.commit();
        nameInput.value = '';
        loadAdminData();
    } catch (e) { alert("Erro ao adicionar participante."); }
}

async function removePlayer(user) {
    if (!confirm(`Remover ${user.name} deste grupo?\n\nSe já votou, o voto também será apagado.`)) return;
    try {
        const batch = writeBatch(db);
        batch.delete(doc(db, activeGroup.colUsers, user.id));
        batch.delete(doc(db, activeGroup.colVotes, user.id));
        accesses.filter(a => a.userId === user.id).forEach(a => batch.delete(doc(db, activeGroup.colAccess, a.id)));
        await batch.commit();
        loadAdminData();
    } catch (e) { alert("Erro ao deletar."); }
}

async function resetPassword(user) {
    if (!confirm(`Gerar nova senha para ${user.name}?`)) return;
    try {
        const batch = writeBatch(db);
        setPassword(batch, user.id, await fetchList(activeGroup.colAccess));
        await batch.commit();
        loadAdminData();
    } catch (e) { alert("Erro ao alterar senha."); }
}

function sharePassword(user) {
    const password = passwordOf(user.id);
    if (!password) {
        alert(`${user.name} está sem senha. Gere uma senha primeiro.`);
        return;
    }
    const link = `${window.location.origin}/?grupo=${groupKey}`;
    const text = `Olá, ${user.name}! 🏐\nSua senha para votar no ${activeGroup.name} é: *${password}*\n\nVote aqui: ${link}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}

export async function resetDatabase() {
    const pass = prompt(`ATENÇÃO: Isso apagará TODOS os votos de ${activeGroup.name}!\nO ranking atual será guardado no histórico.\n\nDigite a senha de administrador:`);
    if (!pass) return;
    try {
        if (!await adminSignIn(pass.trim())) {
            alert("Senha incorreta.");
            return;
        }
    } catch (e) {
        alert(loginErrorMessage(e));
        return;
    }

    const btn = document.getElementById('btn-reset');
    btn.disabled = true; btn.textContent = "Apagando dados...";

    try {
        const { votes, users: userList, points, ranking, voteCount } = await fetchResults();

        // Gravação única: os votos só são apagados se o histórico for salvo junto.
        const batch = writeBatch(db);
        if (voteCount > 0) {
            const date = new Date().toISOString();
            batch.set(historyRef(date), {
                date, voteCount, points,
                ranking: ranking.map(p => ({ name: p.name, score: p.score, category: categoryName(p.category) }))
            });
        }
        votes.forEach(v => batch.delete(doc(db, activeGroup.colVotes, v.id)));
        userList.forEach(u => batch.update(doc(db, activeGroup.colUsers, u.id), { voted: false }));
        await batch.commit();

        alert("Sistema resetado com sucesso!");
        loadAdminData();
    } catch (e) { alert("Erro ao resetar. Nenhum voto foi apagado."); }
    btn.disabled = false; btn.textContent = "⚠️ Zerar Todos os Votos (Reset)";
}
