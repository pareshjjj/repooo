// Authentication utility functions
import { signOutUser } from "@/lib/firebase.js";

/**
 * Check if an error is an unauthorized error (HTTP 401)
 * @param {Error} error - The error to check
 * @returns {boolean} - True if the error is an unauthorized error
 */
export function isUnauthorizedError(error) {
  return (
    error?.message?.includes('401') ||
    error?.message?.toLowerCase().includes('unauthorized') ||
    error?.status === 401 ||
    error?.statusCode === 401
  );
}

/**
 * Handle sign out by calling managed auth signOut and reloading app
 * @returns {Promise<void>}
 */
export async function handleSignOut() {
  try {
    await signOutUser();
  } catch (error) {
    console.error('Error signing out:', error);
  } finally {
    // Force reload to clear client-side state
    window.location.href = '/';
  }
}