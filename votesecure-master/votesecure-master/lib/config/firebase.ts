import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDXJjSzk9mDGrAkVMTB8s5jQVy1MMNRW0g",
  authDomain: "orientation-25.firebaseapp.com",
  projectId: "orientation-25",
  storageBucket: "orientation-25.firebasestorage.app",
  messagingSenderId: "598499800715",
  appId: "1:598499800715:web:1df4d052c86fe6c71bc68e",
  measurementId: "G-P9SNJ0V3B9"
};

// Initialize Firebase only if not already initialized
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(app);

export { app, db };
