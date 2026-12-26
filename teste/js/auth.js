import { activeGroup } from "./config.js";
import { auth, signInWithEmailAndPassword, signOut } from "./firebase.js";

const WRONG_PASSWORD = ['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-login-credentials'];

// Devolve false se a senha estiver errada; outros problemas (ex: sem internet) viram erro.
export async function adminSignIn(password) {
    try {
        await signInWithEmailAndPassword(auth, activeGroup.adminEmail, password);
        return true;
    } catch (e) {
        if (WRONG_PASSWORD.includes(e.code)) return false;
        throw e;
    }
}

export function adminSignOut() {
    return signOut(auth);
}

export function loginErrorMessage(e) {
    if (e.code === 'auth/too-many-requests') return "Muitas tentativas seguidas. Espere alguns minutos e tente de novo.";
    return "Erro ao verificar senha. Verifique sua conexão e tente novamente.";
}
