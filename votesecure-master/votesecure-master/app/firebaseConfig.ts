// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore} from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDXJjSzk9mDGrAkVMTB8s5jQVy1MMNRW0g",
  authDomain: "orientation-25.firebaseapp.com",
  projectId: "orientation-25",
  storageBucket: "orientation-25.firebasestorage.app",
  messagingSenderId: "598499800715",
  appId: "1:598499800715:web:1df4d052c86fe6c71bc68e",
  measurementId: "G-P9SNJ0V3B9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);