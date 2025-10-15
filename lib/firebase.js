// lib/firebase.js
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBwoDH3r2b1U16RGfQ_pjXGAr9IWqwDjMc",
  authDomain: "neighborhood-app-a72d6.firebaseapp.com",
  projectId: "neighborhood-app-a72d6",
  storageBucket: "neighborhood-app-a72d6.firebasestorage.app",
  messagingSenderId: "546225164233",
  appId: "1:546225164233:web:4b410ce8deb08e7234a218"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
