// GRUPO TESTE: banco fictício, guardado só no navegador de quem está testando.
// Não acessa o Firebase. Oferece as mesmas funções e restrições que o banco real terá.
const STORAGE_KEY = 'volei_teste';
const ADMIN_PASSWORD = 'voleiteste';
const ADMIN_EMAIL = 'admin-teste@example.com';
const NAMES = ['Aurora', 'Bento', 'Celeste', 'Dirceu', 'Eulália', 'Firmino', 'Glória', 'Horácio', 'Iracema',
    'Joaquim', 'Lourdes', 'Moacir', 'Norma', 'Osvaldo', 'Penha', 'Quirino', 'Rosália', 'Severino'];
const ALREADY_VOTED = 5; // quantos já aparecem com voto, para o ranking não começar vazio

function initialData() {
    const data = { teste_users: {}, teste_access: {}, teste_votes: {}, teste_config: {} };
    NAMES.forEach((name, i) => {
        const password = String(100001 + i);
        const voted = i > 0 && i <= ALREADY_VOTED;
        data.teste_users[name] = { name, voted };
        data.teste_access[password] = { userId: name };
        if (!voted) return;
        const order = NAMES.map((n, j) => ({ n, rank: j + (j * 7 + i * 5) % 6 })).sort((a, b) => a.rank - b.rank);
        const votes = {};
        for (let level = 0; level < 6; level++) {
            votes[`nivel${level + 1}`] = order.slice(level * 3, level * 3 + 3).map(p => p.n);
        }
        data.teste_votes[name] = { voter: name, votes, access: password, timestamp: new Date().toISOString() };
    });
    return data;
}

const save = (data) => localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
const read = () => JSON.parse(localStorage.getItem(STORAGE_KEY));
if (!localStorage.getItem(STORAGE_KEY)) save(initialData());

export function restartTest() {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
}

function fail(code) {
    throw Object.assign(new Error(code), { code });
}

// ---------- Login de admin ----------
export const auth = { user: null };
const isAdmin = () => auth.user === ADMIN_EMAIL;

export async function signInWithEmailAndPassword(authRef, email, password) {
    if (password !== ADMIN_PASSWORD) fail('auth/invalid-credential');
    authRef.user = email;
}

export async function signOut(authRef) {
    authRef.user = null;
}

// ---------- Leitura ----------
export const db = {};
export const collection = (_, col) => col;
export const doc = (_, col, id) => ({ col, id });

export async function getDocsFromServer(col) {
    if (!isAdmin() && col !== 'teste_users') fail('permission-denied');
    const entries = Object.entries(read()[col] || {});
    return { forEach: (fn) => entries.forEach(([id, value]) => fn({ id, data: () => value })) };
}

export async function getDocFromServer({ col, id }) {
    if (!isAdmin() && !['teste_users', 'teste_access'].includes(col)) fail('permission-denied');
    const value = read()[col]?.[id];
    return { exists: () => value !== undefined, data: () => value };
}
export const getDoc = getDocFromServer;

// ---------- Gravação ----------
const DELETE_FIELD = '__delete_field__';
export const deleteField = () => DELETE_FIELD;

// Sem ser admin, só é permitido enviar o próprio voto, uma vez, com a própria senha
function isAllowed({ type, ref: { col, id } }, before, after) {
    if (isAdmin()) return true;
    const oldDoc = before[col]?.[id];
    const newDoc = after[col]?.[id];
    if (col === 'teste_votes') {
        return type === 'set' && !oldDoc
            && before.teste_access[newDoc.access]?.userId === id
            && after.teste_users[id]?.voted === true;
    }
    if (col === 'teste_users') {
        return type === 'update' && newDoc.voted === true && newDoc.name === oldDoc.name
            && !before.teste_votes[id] && !!after.teste_votes[id];
    }
    return false;
}

export function writeBatch() {
    const ops = [];
    return {
        set: (ref, value) => ops.push({ type: 'set', ref, value }),
        update: (ref, value) => ops.push({ type: 'update', ref, value }),
        delete: (ref) => ops.push({ type: 'delete', ref }),
        commit: async () => {
            const before = read();
            const after = read();
            ops.forEach(({ type, ref: { col, id }, value }) => {
                if (type === 'set') after[col][id] = { ...value };
                else if (type === 'delete') delete after[col][id];
                else {
                    if (!after[col][id]) fail('not-found');
                    after[col][id] = Object.fromEntries(
                        Object.entries({ ...after[col][id], ...value }).filter(([, v]) => v !== DELETE_FIELD));
                }
            });
            if (!ops.every(op => isAllowed(op, before, after))) fail('permission-denied');
            save(after);
        }
    };
}

export async function setDoc(ref, value) {
    const batch = writeBatch();
    batch.set(ref, value);
    await batch.commit();
}
