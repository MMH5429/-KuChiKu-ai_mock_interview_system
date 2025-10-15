// Import the functions you need from the SDKs you need
import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyA6LES1wDkHIgk2EeTwBdZzQCkB8JpTl-w",
    authDomain: "kuchiku-ad268.firebaseapp.com",
    projectId: "kuchiku-ad268",
    storageBucket: "kuchiku-ad268.firebasestorage.app",
    messagingSenderId: "971680986567",
    appId: "1:971680986567:web:2e085843a61e5e24a2d5e2",
    measurementId: "G-NTWVNT22VE"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
