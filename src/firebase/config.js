import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const requiredFirebaseEnv = {
    VITE_FIREBASE_API_KEY: import.meta.env.VITE_FIREBASE_API_KEY,
    VITE_FIREBASE_AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    VITE_FIREBASE_PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    VITE_FIREBASE_STORAGE_BUCKET: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    VITE_FIREBASE_MESSAGING_SENDER_ID: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    VITE_FIREBASE_APP_ID: import.meta.env.VITE_FIREBASE_APP_ID,
};

const firebaseConfig = {
    apiKey: requiredFirebaseEnv.VITE_FIREBASE_API_KEY,
    authDomain: requiredFirebaseEnv.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: requiredFirebaseEnv.VITE_FIREBASE_PROJECT_ID,
    storageBucket: requiredFirebaseEnv.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: requiredFirebaseEnv.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: requiredFirebaseEnv.VITE_FIREBASE_APP_ID,
};

export const missingFirebaseEnv = Object.entries(requiredFirebaseEnv)
    .filter(([, value]) => !value)
    .map(([key]) => key);

export const firebaseReady = missingFirebaseEnv.length === 0;

const app = firebaseReady ? initializeApp(firebaseConfig) : null;

export const auth = app ? getAuth(app) : null;
export const db = app ? getFirestore(app) : null;
