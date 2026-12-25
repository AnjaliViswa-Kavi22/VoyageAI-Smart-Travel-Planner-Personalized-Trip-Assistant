import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";

import {
    getAuth,
    GoogleAuthProvider
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBT1Mvw7CUqeVTr8CLXS_QBgT1Ix-EqRaY",
    authDomain: "voyage-ai-827a1.firebaseapp.com",
    projectId: "voyage-ai-827a1",
    storageBucket: "voyage-ai-827a1.firebasestorage.app",
    messagingSenderId: "819676714606",
    appId: "1:819676714606:web:1786a4390055394bdd787f"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getFirestore(app);

export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
    prompt: "select_account"
});