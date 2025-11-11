/**
 * Firebase Configuration
 * クライアントサイドとサーバーサイドのFirebase初期化
 */

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

// Firebase Client Configuration
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Firebase Client App (Singleton)
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

/**
 * Firebase アプリケーションの初期化
 * クライアントサイドで使用
 */
export function initializeFirebase() {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } else {
    app = getApps()[0];
    auth = getAuth(app);
    db = getFirestore(app);
  }

  return { app, auth, db };
}

// Export instances
export const getFirebaseApp = () => {
  if (!app) {
    const initialized = initializeFirebase();
    return initialized.app;
  }
  return app;
};

export const getFirebaseAuth = () => {
  if (!auth) {
    const initialized = initializeFirebase();
    return initialized.auth;
  }
  return auth;
};

export const getFirebaseDb = () => {
  if (!db) {
    const initialized = initializeFirebase();
    return initialized.db;
  }
  return db;
};
