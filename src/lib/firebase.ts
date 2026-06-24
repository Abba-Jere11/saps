import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { DEMO_MODE } from './config';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

function assertFirebaseEnv(cfg: Record<string, unknown>) {
  const missing = Object.entries(cfg)
    .filter(([_, v]) => !v || (typeof v === 'string' && (v as string).trim() === ''))
    .map(([k]) => k);
  if (missing.length) {
    throw new Error(
      `Firebase config missing: ${missing.join(', ')}. Ensure .env contains VITE_FIREBASE_* and restart dev server.`
    );
  }
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (!DEMO_MODE) {
  assertFirebaseEnv(firebaseConfig as Record<string, unknown>);
  app = getApps().length ? getApps()[0]! : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export { auth, db };
