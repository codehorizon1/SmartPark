
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyA_UyqJeEIWm42vwc7UuR-cfEZZmwbJQx0",
  authDomain: "smartpark-64522.firebaseapp.com",
  projectId: "smartpark-64522",
  storageBucket: "smartpark-64522.firebasestorage.app",
  messagingSenderId: "281460405477",
  appId: "1:281460405477:web:a5056a10acd3a33612900c",
  measurementId: "G-E5K6LEXSVG"
};
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account",
});
