export interface FirebaseAppletConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId: string;
  storageBucket: string;
  messagingSenderId: string;
  measurementId?: string;
}

export interface FirebaseEnvSource {
  VITE_FIREBASE_API_KEY?: string;
  VITE_FIREBASE_AUTH_DOMAIN?: string;
  VITE_FIREBASE_PROJECT_ID?: string;
  VITE_FIREBASE_STORAGE_BUCKET?: string;
  VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  VITE_FIREBASE_APP_ID?: string;
  VITE_FIREBASE_DATABASE_ID?: string;
  VITE_FIREBASE_MEASUREMENT_ID?: string;
}

function pickValue(envVal: string | undefined, localVal: string | undefined): string {
  const fromEnv = envVal?.trim();
  if (fromEnv && !fromEnv.startsWith('MY_') && !fromEnv.startsWith('YOUR_')) {
    return fromEnv;
  }
  return localVal?.trim() || '';
}

/**
 * Resolves Firebase web configuration by preferring VITE_FIREBASE_* environment
 * variables (for GitHub/external builds where firebase-applet-config.json is
 * gitignored) and falling back to the local AI Studio provisioned config file.
 */
export function resolveFirebaseConfig(
  env: FirebaseEnvSource,
  localConfig?: Partial<FirebaseAppletConfig> | null,
): FirebaseAppletConfig {
  return {
    apiKey: pickValue(env.VITE_FIREBASE_API_KEY, localConfig?.apiKey),
    authDomain: pickValue(env.VITE_FIREBASE_AUTH_DOMAIN, localConfig?.authDomain),
    projectId: pickValue(env.VITE_FIREBASE_PROJECT_ID, localConfig?.projectId),
    storageBucket: pickValue(env.VITE_FIREBASE_STORAGE_BUCKET, localConfig?.storageBucket),
    messagingSenderId: pickValue(
      env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      localConfig?.messagingSenderId,
    ),
    appId: pickValue(env.VITE_FIREBASE_APP_ID, localConfig?.appId),
    firestoreDatabaseId: pickValue(
      env.VITE_FIREBASE_DATABASE_ID,
      localConfig?.firestoreDatabaseId,
    ),
    measurementId: pickValue(
      env.VITE_FIREBASE_MEASUREMENT_ID,
      localConfig?.measurementId,
    ),
  };
}
