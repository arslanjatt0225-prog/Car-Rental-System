import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import appletConfig from '../../firebase-applet-config.json';

export const PRIMARY_ADMIN_EMAIL = 'arslanjatt0225@gmail.com';

const viteEnv = (import.meta.env ?? {}) as Record<string, string | undefined>;

const hasViteEnvConfig = Boolean(
  viteEnv.VITE_FIREBASE_API_KEY &&
    viteEnv.VITE_FIREBASE_PROJECT_ID &&
    viteEnv.VITE_FIREBASE_APP_ID
);

const firebaseConfig = hasViteEnvConfig
  ? {
      apiKey: viteEnv.VITE_FIREBASE_API_KEY as string,
      authDomain: viteEnv.VITE_FIREBASE_AUTH_DOMAIN as string,
      projectId: viteEnv.VITE_FIREBASE_PROJECT_ID as string,
      storageBucket: viteEnv.VITE_FIREBASE_STORAGE_BUCKET as string,
      messagingSenderId: viteEnv.VITE_FIREBASE_MESSAGING_SENDER_ID as string,
      appId: viteEnv.VITE_FIREBASE_APP_ID as string,
      firestoreDatabaseId: viteEnv.VITE_FIREBASE_DATABASE_ID || undefined,
    }
  : appletConfig;

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

function createFirestoreDb() {
  const databaseId = firebaseConfig.firestoreDatabaseId || undefined;
  if (typeof window === 'undefined') {
    return databaseId ? getFirestore(app, databaseId) : getFirestore(app);
  }
  try {
    return initializeFirestore(
      app,
      {
        experimentalForceLongPolling: true,
      },
      databaseId
    );
  } catch {
    return databaseId ? getFirestore(app, databaseId) : getFirestore(app);
  }
}

export const db = createFirestoreDb();
export const storage = getStorage(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
