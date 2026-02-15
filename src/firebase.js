// Firebase configuration — connects your app to your Firebase project
// This file initializes Firebase and exports the Firestore database instance

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAyBi96uvaFy-yK_2IBSLIAxUxdl0DxEkI",
  authDomain: "racing-game-19a81.firebaseapp.com",
  projectId: "racing-game-19a81",
  storageBucket: "racing-game-19a81.firebasestorage.app",
  messagingSenderId: "702797204454",
  appId: "1:702797204454:web:9e706987dc94445eb46427",
};

// Initialize Firebase — creates the connection to Google's servers
const app = initializeApp(firebaseConfig);

// Initialize Firestore — the real-time NoSQL database
// This is what we'll use to read/write leaderboard data
export const db = getFirestore(app);
