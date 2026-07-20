// Only initialized when VITE_AUTH_MODE=firebase and config env vars are present.
// In dev mode (default, no Firebase project required yet) this module is inert.
import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, type Auth } from "firebase/auth";

const authMode = import.meta.env.VITE_AUTH_MODE ?? "dev";

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

export function isFirebaseMode(): boolean {
  return authMode === "firebase";
}

function ensureInitialized(): Auth {
  if (!isFirebaseMode()) {
    throw new Error("Firebase auth is not enabled (VITE_AUTH_MODE != firebase)");
  }
  if (!auth) {
    app = initializeApp({
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    });
    auth = getAuth(app);
  }
  return auth;
}

export async function signInWithGoogle(): Promise<string> {
  const authInstance = ensureInitialized();
  const provider = new GoogleAuthProvider();
  const credential = await signInWithPopup(authInstance, provider);
  return credential.user.getIdToken();
}

export async function firebaseSignOut(): Promise<void> {
  if (auth) await signOut(auth);
}
