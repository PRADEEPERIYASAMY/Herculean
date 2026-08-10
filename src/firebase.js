// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyCsYXXrpD83ICVvSar-c5Y8l89y2UaO2Sk",
    authDomain: "herculean-bad11.firebaseapp.com",
    projectId: "herculean-bad11",
    storageBucket: "herculean-bad11.firebasestorage.app",
    messagingSenderId: "85219287790",
    appId: "1:85219287790:web:37199178aa0a25e88549ff",
    measurementId: "G-MC1G7E8YD2"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
import { getFunctions } from "firebase/functions";
export const functions = getFunctions(app, 'us-central1');
export default app;
