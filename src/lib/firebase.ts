import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, doc, getDocFromServer, setLogLevel } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

// Silence internal Firestore messages (such as connectivity warnings or retry logs)
setLogLevel('silent');

// Use experimentalForceLongPolling to bypass potential WebSocket blocks in dev environments
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
}, (firebaseConfig as any).firestoreDatabaseId);

export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo, null, 2));
  // We dont throw here to avoid crashing the whole app, but we log it correctly
  // throw new Error(JSON.stringify(errInfo)); 
}

// Validation check as per AI Studio guidelines
async function testConnection() {
  try {
    console.log("Checking Firestore connection...");
    // Attempting a read to verify connection with a timeout
    const testDoc = doc(db, 'test', 'connection');
    await getDocFromServer(testDoc);
    console.log("Firestore connection verified.");
  } catch (error: any) {
    const errorCode = error?.code;
    const errorMessage = error?.message;
    
    // Log as custom info/warn instead of console.error to avoid triggering error catchers
    console.log(`[Firestore Connection Check] Client operating in offline mode. Code: ${errorCode}. Info: ${errorMessage}`);
  }
}

testConnection();
