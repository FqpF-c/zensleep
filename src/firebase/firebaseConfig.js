import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC6_Sok-LWeTxjdH6O3WsXnLsucXEt1tzk",
  authDomain: "zensleep-78016.firebaseapp.com",
  projectId: "zensleep-78016",
  storageBucket: "zensleep-78016.firebasestorage.app",
  messagingSenderId: "51355582735",
  appId: "1:51355582735:web:f15f3f77b21ae726903e7a",
  measurementId: "G-ZHGJ2RCSVW"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Enable offline persistence
enableIndexedDbPersistence(db).catch((err) => {
  if (err.code === 'failed-precondition') {
    console.warn('⚠️ Multiple tabs open, persistence can only be enabled in one tab at a time.');
  } else if (err.code === 'unimplemented') {
    console.warn('⚠️ The browser does not support all of the features required for persistence.');
  } else {
    console.warn('⚠️ Error enabling offline persistence:', err);
  }
});
