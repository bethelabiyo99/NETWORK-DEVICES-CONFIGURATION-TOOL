import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { isSoleAdminAccount, SOLE_ADMIN_EMAIL } from './utils/security';
import {
  resolveFirebaseConfig,
  type FirebaseAppletConfig,
} from './utils/firebaseConfig';

export const BOOTSTRAPPED_ADMIN_EMAIL = SOLE_ADMIN_EMAIL;

const localConfigModules = import.meta.glob('../firebase-applet-config.json', {
  eager: true,
}) as Record<string, { default?: Partial<FirebaseAppletConfig> }>;

const localFirebaseConfig = Object.values(localConfigModules)[0]?.default ?? null;
const firebaseConfig = resolveFirebaseConfig(import.meta.env, localFirebaseConfig);

const app = initializeApp(firebaseConfig);
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);
export const auth = getAuth(app);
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
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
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

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration: client is offline.');
      return false;
    }
    // Permission denied on nonexistent test/connection confirms live server reachability
    return true;
  }
}

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
}

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string,
): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanName = displayName.trim().slice(0, 120) || email.split('@')[0];
  await updateProfile(result.user, { displayName: cleanName });
  try {
    await sendEmailVerification(result.user);
  } catch {
    // Verification email optional if provider throttles
  }
  return result.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

export async function resolveAdminRole(user: User | null): Promise<boolean> {
  if (!user) return false;
  return isSoleAdminAccount(user.email, user.emailVerified);
}

export async function ensureUserProfileDocument(user: User, isAdmin: boolean): Promise<void> {
  if (!user.emailVerified) return;
  const profileRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(profileRef);
    if (!snap.exists()) {
      await setDoc(profileRef, {
        uid: user.uid,
        displayName: (user.displayName || user.email?.split('@')[0] || 'Network Engineer').slice(0, 120),
        email: (user.email || 'engineer@netforge.local').slice(0, 200),
        role: isAdmin ? 'admin' : 'engineer',
        organization: 'NetForge Workspace',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    // Non-blocking profile sync on first login; log structured context
    console.warn('User profile sync skipped:', error instanceof Error ? error.message : String(error));
  }
}

export { firebaseConfig };
