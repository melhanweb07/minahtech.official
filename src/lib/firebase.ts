import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseApp = initializeApp({
  apiKey: "AIzaSyByk-ugPfOaHieDVmr5FQ0tZzu35ZBt7JU",
  authDomain: "minah-tech-f4fda.firebaseapp.com",
  projectId: "minah-tech-f4fda",
  storageBucket: "minah-tech-f4fda.firebasestorage.app",
  messagingSenderId: "77807198878",
  appId: "1:77807198878:web:63ff0aadf516e9c01a918f",
});

export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
export const adminEmail = "melhan922@gmail.com";
