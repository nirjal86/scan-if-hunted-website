import React, { createContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';

export const AuthContext = createContext(undefined);

const missingSupabaseError = new Error(
  'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment.'
);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isSupabaseConfigured = !!supabase;

  useEffect(() => {
    let isMounted = true;
    let subscription;

    const boot = async () => {
      setLoading(true);
      setError(null);

      if (!supabase) {
        if (isMounted) {
          setUser(null);
          setSession(null);
          setError(missingSupabaseError.message);
          setLoading(false);
        }
        return;
      }

      try {
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;

        if (isMounted) {
          setSession(data?.session ?? null);
          setUser(data?.session?.user ?? null);
          setLoading(false);
        }

        const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
          setSession(nextSession ?? null);
          setUser(nextSession?.user ?? null);
        });

        subscription = authListener?.subscription;
      } catch (err) {
        if (isMounted) {
          setError(err?.message ?? 'Auth initialization failed');
          setUser(null);
          setSession(null);
          setLoading(false);
        }
      }
    };

    boot();

    return () => {
      isMounted = false;
      subscription?.unsubscribe?.();
    };
  }, []);

  const signUp = async (email, password, profile = {}) => {
    try {
      setError(null);

      if (!supabase) throw missingSupabaseError;

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: profile?.name || profile?.full_name || '',
            full_name: profile?.full_name || profile?.name || '',
          },
        },
      });

      if (signUpError) throw signUpError;
      return { data, error: null };
    } catch (err) {
      setError(err?.message ?? 'Sign up failed');
      return { data: null, error: err };
    }
  };

  const signIn = async (email, password) => {
    try {
      setError(null);

      if (!supabase) throw missingSupabaseError;

      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) throw signInError;
      setSession(data?.session ?? null);
      setUser(data?.user ?? null);
      return { data, error: null };
    } catch (err) {
      setError(err?.message ?? 'Sign in failed');
      return { data: null, error: err };
    }
  };

  const signOut = async () => {
    try {
      setError(null);

      if (!supabase) throw missingSupabaseError;

      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;

      setUser(null);
      setSession(null);
      return { error: null };
    } catch (err) {
      setError(err?.message ?? 'Sign out failed');
      return { error: err };
    }
  };

  const resetPassword = async (email) => {
    try {
      setError(null);

      if (!supabase) throw missingSupabaseError;

      const { data, error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + '/security',
      });

      if (resetError) throw resetError;
      return { data, error: null };
    } catch (err) {
      setError(err?.message ?? 'Password reset failed');
      return { data: null, error: err };
    }
  };

  const updatePassword = async (newPassword) => {
    try {
      setError(null);

      if (!supabase) throw missingSupabaseError;

      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) throw updateError;
      return { error: null };
    } catch (err) {
      setError(err?.message ?? 'Update password failed');
      return { error: err };
    }
  };

  const value = useMemo(
    () => ({
      user,
      session,
      loading,
      error,
      signUp,
      signIn,
      signOut,
      resetPassword,
      updatePassword,
      isSupabaseConfigured,
    }),
    [user, session, loading, error, isSupabaseConfigured]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
