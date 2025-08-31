// Firebase client-only auth integration
// This module initializes Firebase and exposes helper methods for auth flows

import { initializeApp, getApps } from "firebase/app";
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  GoogleAuthProvider,
  GithubAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut,
} from "firebase/auth";

let appInstance = null;
let authInstance = null;
let initialized = false;

function getConfig() {
  const cfg = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAymdwdCfRVWmkW0BpOjZwcrySbJAPHdBk",
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "ai-marketplace-assistant-30001.firebaseapp.com",
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "ai-marketplace-assistant-30001",
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "ai-marketplace-assistant-30001.firebasestorage.app",
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "568573685110",
    appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:568573685110:web:39d457af1228b870875e57",
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-M7KEQSJGL3",
  };
  return cfg;
}

function validateConfig(cfg) {
  const required = [
    "apiKey",
    "authDomain",
    "projectId",
    "appId",
  ];
  const missing = required.filter((k) => !cfg?.[k]);
  if (missing.length) {
    const msg = `Missing Firebase config: ${missing.join(", ")}. Please set VITE_FIREBASE_* variables in client/.env.local or ensure defaults are present.`;
    throw new Error(msg);
  }
}

export async function initializeAuth() {
  if (initialized && authInstance) return authInstance;
  const cfg = getConfig();
  validateConfig(cfg);

  appInstance = getApps().length ? getApps()[0] : initializeApp(cfg);
  authInstance = getAuth(appInstance);
  await setPersistence(authInstance, browserLocalPersistence);

  // Complete any pending redirect flow (ignore errors but allow UI to surface if needed)
  try {
    await getRedirectResult(authInstance);
  } catch (_e) {
    // swallow; callers can also query redirect result if they want
  }

  initialized = true;
  return authInstance;
}

export function getAuthInstance() {
  if (!authInstance) throw new Error("Auth not initialized. Call initializeAuth() first.");
  return authInstance;
}

export async function signInWithProvider(providerName) {
  const auth = await initializeAuth();
  let provider;
  if (providerName === "google") provider = new GoogleAuthProvider();
  else if (providerName === "github") provider = new GithubAuthProvider();
  else throw new Error(`Unsupported provider: ${providerName}`);

  try {
    // Try popup first
    return await signInWithPopup(auth, provider);
  } catch (e) {
    // Fallback to redirect for popup-blocked or mobile
    const code = e?.code || "";
    if (
      code.includes("popup-blocked") ||
      code.includes("popup-closed-by-user") ||
      code.includes("operation-not-supported-in-this-environment")
    ) {



      return null; // flow will complete after redirect
    }
    throw e;
  }
}

export async function signInWithEmail(email, password) {
  const auth = await initializeAuth();
  return await signInWithEmailAndPassword(auth, email, password);
}

export async function signUpWithEmail(email, password, displayName) {
  const auth = await initializeAuth();
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) {
    try { await updateProfile(cred.user, { displayName }); } catch (_) {}
  }
  return cred;
}

export async function signOutUser() {
  const auth = await initializeAuth();
  await signOut(auth);
}

export async function observeAuthState(callback) {
  const auth = await initializeAuth();
  const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
    if (!fbUser) return callback(null);
    const profile = {
      id: fbUser.uid,
      email: fbUser.email || undefined,
      firstName: fbUser.displayName || undefined,
      profileImageUrl: fbUser.photoURL || undefined,
      providerId: fbUser.providerData?.[0]?.providerId,
    };
    callback(profile);
  });
  return unsubscribe;
}

export function mapAuthError(e) {
  const code = e?.code || e?.message || "unknown";
  const table = {
    "auth/wrong-password": "Wrong password. Please try again.",
    "auth/user-not-found": "No account found for that email.",
    "auth/invalid-credential": "Invalid or expired credentials.",
    "auth/popup-closed-by-user": "Popup closed before completing sign-in.",
    "auth/popup-blocked": "Popup was blocked by the browser.",
    "auth/weak-password": "Password is too weak.",
    "auth/email-already-in-use": "Email is already in use.",
  };
  // Find by exact code or fallback
  const keys = Object.keys(table);
  const match = keys.find((k) => code.includes(k));
  return match ? table[match] : "Sign-in failed. Please try again.";
}