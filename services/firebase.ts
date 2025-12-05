import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCbcJuuVjiA5ccdcuTpxIJMdmGvVttCKkU",
  authDomain: "kaih7-86cc6.firebaseapp.com",
  projectId: "kaih7-86cc6",
  storageBucket: "kaih7-86cc6.firebasestorage.app",
  messagingSenderId: "256457996168",
  appId: "1:256457996168:web:2d55a68449fdc9eadbac3d",
  measurementId: "G-K6JJXXM110"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const db = getFirestore(app);