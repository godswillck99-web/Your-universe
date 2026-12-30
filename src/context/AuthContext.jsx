
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

const getAuthRedirectUrl = () =>
  `${window.location.origin}${import.meta.env.BASE_URL}`;

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) {
        setSession(nextSession);
        setLoading(false);
      }
    });

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) throw error;
        if (active) setSession(data.session);
      })
      .catch((error) => {
        console.error("Could not restore the Supabase session:", error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signUp = useCallback(async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      return { error: new Error("Enter your email and password.") };
    }

    if (password.length < 8) {
      return {
        error: new Error("Your password must contain at least 8 characters."),
      };
    }

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        emailRedirectTo: getAuthRedirectUrl(),
      },
    });

    return { data, error };
  }, []);

  const signIn = useCallback(async (email, password) => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      return { error: new Error("Enter your email and password.") };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    return { data, error };
  }, []);

  const resendVerification = useCallback(async (email) => {
    const cleanEmail = email.trim().toLowerCase();

    const { error } = await supabase.auth.resend({
      type: "signup",
      email: cleanEmail,
      options: {
        emailRedirectTo: getAuthRedirectUrl(),
      },
    });

    return { error };
  }, []);

  const resetPassword = useCallback(async (email) => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      return { error: new Error("Enter your email address first.") };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(
      cleanEmail,
      {
        redirectTo: getAuthRedirectUrl(),
      },
    );

    return { error };
  }, []);

  const updatePassword = useCallback(async (password) => {
    if (!password || password.length < 8) {
      return {
        error: new Error("Your password must contain at least 8 characters."),
      };
    }

    const { data, error } = await supabase.auth.updateUser({ password });
    return { data, error };
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  }, []);

  const user = session?.user ?? null;
  const isEmailVerified = Boolean(user?.email_confirmed_at);

  const value = {
    session,
    user,
    loading,
    isEmailVerified,
    isAuthenticated: Boolean(user && isEmailVerified),
    signUp,
    signIn,
    resendVerification,
    resetPassword,
    updatePassword,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }

  return context;
}
