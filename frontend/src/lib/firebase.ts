import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAtmPjJGRhiBhKs90jlm3GHmOQ2MCNff7k",
  authDomain: "livestock-application.firebaseapp.com",
  projectId: "livestock-application",
  storageBucket: "livestock-application.firebasestorage.app",
  messagingSenderId: "1054967593634",
  appId: "1:1054967593634:web:eb41f7dee43c82440275fb",
  measurementId: "G-P88JJ714ZG"
};

// Initialize Firebase only once
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
