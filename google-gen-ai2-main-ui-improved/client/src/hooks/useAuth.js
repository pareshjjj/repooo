import { useEffect, useMemo, useRef, useState } from "react";
import { queryClient } from "@/lib/queryClient.js";
import {
  initializeAuth,
  observeAuthState,
  signInWithEmail,
  signUpWithEmail,
  signOutUser,
  signInWithProvider as firebaseSignInWithProvider,
  mapAuthError,
} from "@/lib/firebase.js";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState(null);
  const [signInLoading, setSignInLoading] = useState(false);
  const unsubscribeRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await initializeAuth();
        const unsub = await observeAuthState((u) => {
          if (!mounted) return;
          setUser(u);
          setInitializing(false);
        });
        unsubscribeRef.current = unsub;
      } catch (e) {
        if (!mounted) return;
        setError(mapAuthError(e));
        setInitializing(false);
      }
    })();
    return () => {
      mounted = false;
      if (unsubscribeRef.current) unsubscribeRef.current();
    };
  }, []);

  const signIn = async (
    credentials = {},
    { onSuccess, onError } = {}
  ) => {
    const {
      email = "",
      password = "",
      isSignUp = false,
      firstName = "",
      lastName = "",
    } = credentials || {};

    // If called without credentials (e.g., CTA mistakenly invokes signIn), no-op gracefully
    if (!isSignUp && (!email || !password)) {
      return;
    }

    setSignInLoading(true);
    setError(null);
    try {
      let cred;
      if (isSignUp) {
        const displayName = [firstName, lastName].filter(Boolean).join(" ").trim();
        cred = await signUpWithEmail(email, password, displayName);
      } else {
        cred = await signInWithEmail(email, password);
      }
      const fbUser = cred?.user ?? null;
      const profile = fbUser
        ? {
            id: fbUser.uid,
            email: fbUser.email || undefined,
            firstName: fbUser.displayName || undefined,
            profileImageUrl: fbUser.photoURL || undefined,
          }
        : null;
      // Clear any cached user in react-query usage
      queryClient.setQueryData(["/api/auth/user"], profile);
      onSuccess?.({ user: profile });
    } catch (e) {
      const friendly = mapAuthError(e);
      setError(friendly);
      onError?.(new Error(friendly));
    } finally {
      setSignInLoading(false);
    }
  };

  const signInWithProvider = async (providerName, { onSuccess, onError } = {}) => {
    setSignInLoading(true);
    setError(null);
    try {
      await firebaseSignInWithProvider(providerName);
      // For popup flows, user will be available immediately via observer
      // For redirect flows, control leaves the page; observer will set user on return
      onSuccess?.();
    } catch (e) {
      const friendly = mapAuthError(e);
      setError(friendly);
      onError?.(new Error(friendly));
    } finally {
      setSignInLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await signOutUser();
    } finally {
      // Clear any cached data
      queryClient.clear();
      // Optional: reload to reset app state
      window.location.href = "/";
    }
  };

  return {
    user,
    isLoading: initializing,
    isAuthenticated: !!user,
    error,
    signIn,
    signInLoading,
    signInError: error,
    signOut,
    signInWithProvider,
    refetchUser: async () => {},
  };
}
