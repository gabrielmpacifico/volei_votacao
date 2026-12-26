import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// getDocs não é exportado de propósito: offline ele devolve lista vazia sem erro.
export { collection, getDocsFromServer, doc, setDoc, updateDoc, getDoc, writeBatch } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyA0a4Bk8OndhRdjjPHdkPMqaYXCxrFTSSo",
    authDomain: "vote-f2924.firebaseapp.com",
    projectId: "vote-f2924",
    storageBucket: "vote-f2924.firebasestorage.app",
    messagingSenderId: "850148429914",
    appId: "1:850148429914:web:6594170f61a0d8a21e4863",
    measurementId: "G-J9Y44RTM0D"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
