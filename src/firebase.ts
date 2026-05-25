import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBaeG7oqbm50fXffLjINYEmCWcR6EiKQio",
  authDomain: "vijayportfolio2007.firebaseapp.com",
  projectId: "vijayportfolio2007",
  storageBucket: "vijayportfolio2007.firebasestorage.app",
  messagingSenderId: "684282719315",
  appId: "1:684282719315:web:de9a34c7f4a3765b72aaa6",
  measurementId: "G-T8YT61BJT0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export { app, analytics };
