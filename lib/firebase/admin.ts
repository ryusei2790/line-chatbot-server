/**
 * Firebase Admin SDK Configuration
 * サーバーサイドでのFirebase操作に使用
 */

import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

// Firebase Admin Configuration
const adminConfig = {
  projectId: process.env.FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
};

let adminApp: App;
let adminAuth: Auth;
let adminDb: Firestore;

/**
 * Firebase Admin の初期化
 * サーバーサイドで使用
 */
export function initializeFirebaseAdmin() {
  if (!getApps().length) {
    adminApp = initializeApp({
      credential: cert({
        projectId: adminConfig.projectId,
        clientEmail: adminConfig.clientEmail,
        privateKey: adminConfig.privateKey,
      }),
    });
    adminAuth = getAuth(adminApp);
    adminDb = getFirestore(adminApp);
  } else {
    adminApp = getApps()[0];
    adminAuth = getAuth(adminApp);
    adminDb = getFirestore(adminApp);
  }

  return { adminApp, adminAuth, adminDb };
}

// Export instances
export const getAdminApp = () => {
  if (!adminApp) {
    const initialized = initializeFirebaseAdmin();
    return initialized.adminApp;
  }
  return adminApp;
};

export const getAdminAuth = () => {
  if (!adminAuth) {
    const initialized = initializeFirebaseAdmin();
    return initialized.adminAuth;
  }
  return adminAuth;
};

export const getAdminDb = () => {
  if (!adminDb) {
    const initialized = initializeFirebaseAdmin();
    return initialized.adminDb;
  }
  return adminDb;
};

/**
 * Firebase ID Token の検証
 * API Routes で認証に使用
 */
export async function verifyIdToken(idToken: string): Promise<string> {
  try {
    const auth = getAdminAuth();
    const decodedToken = await auth.verifyIdToken(idToken);
    return decodedToken.uid;
  } catch (error) {
    throw new Error('Invalid ID token');
  }
}
