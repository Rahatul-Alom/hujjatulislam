'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured, isDemoMode, supabaseProjectUrl, supabaseAnonKey } from '../lib/supabase';
import { Profile } from '../types/database';

interface AuthContextType {
  user: any | null;
  profile: Profile | null;
  isAdmin: boolean;
  isLoading: boolean;
  signIn: (email: string, pass: string) => Promise<{ error?: string }>;
  signUp: (email: string, pass: string, fullName: string) => Promise<{ error?: string; needsConfirmation?: boolean }>;
  /** sign in / sign up with Google (comes back to /<lang><next>) */
  signInWithGoogle: (lang: string, next?: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  /** e-mail a password-reset link (lands on /<lang>/reset-password) */
  sendPasswordReset: (email: string, lang?: string) => Promise<{ error?: string }>;
  /** set a new password for the signed-in (or recovery-link) session */
  updatePassword: (password: string) => Promise<{ error?: string }>;
  toggleDemoAdmin: () => void;
  /** true only on a dev server without Supabase configured (sample data, fake login) */
  isDemoMode: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_ADMIN_PROFILE: Profile = {
  id: '00000000-0000-0000-0000-000000000001',
  email: 'admin@albayan.org',
  full_name: 'হযরতুল আল্লামা মাওলানা নাজমুল হুদা ফরাজী / Maulana Nazmul Huda Farazi',
  avatar_url: 'https://images.unsplash.com/photo-1776893597594-2f16d4151849?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  role: 'admin',
  bio: 'Platform Chief Editor & Researcher in Quranic Studies',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const DEMO_USER_PROFILE: Profile = {
  id: '00000000-0000-0000-0000-000000000002',
  email: 'reader@albayan.org',
  full_name: 'আব্দুর রহমান / Abdur Rahman',
  avatar_url: null,
  role: 'user',
  bio: 'Avid reader and student of sacred knowledge',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (isSupabaseConfigured) {
      let active = true;

      // Safety net: if the auth client never answers (blocked storage, network, stuck tab lock),
      // stop showing "Loading…" forever and treat the visitor as signed out.
      const watchdog = setTimeout(() => active && setIsLoading(false), 8000);

      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!active) return;
        if (session?.user) {
          setUser(session.user);
          fetchProfile(session.user);
        } else {
          setUser(null);
          setProfile(null);
          setIsLoading(false);
        }
      }).catch((err) => {
        console.warn('getSession failed', err);
        if (active) setIsLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return;
        if (session?.user) {
          setUser(session.user);
          // defer: calling supabase from inside this callback can deadlock the auth client
          setTimeout(() => active && fetchProfile(session.user), 0);
        } else {
          setUser(null);
          setProfile(null);
          setIsLoading(false);
        }
      });

      return () => {
        active = false;
        clearTimeout(watchdog);
        subscription.unsubscribe();
      };
    }

    if (isDemoMode) {
      // Local dev preview without a backend: sample data + a fake admin session.
      setUser({ id: DEMO_ADMIN_PROFILE.id, email: DEMO_ADMIN_PROFILE.email });
      setProfile(DEMO_ADMIN_PROFILE);
    } else {
      // Production build with no backend configured: everyone is an anonymous visitor.
      setUser(null);
      setProfile(null);
    }
    setIsLoading(false);
  }, []);

  // The `email` column is intentionally not readable through the public API (see migration 001),
  // so we take it from the authenticated session instead of from the profiles table.
  const fetchProfile = async (authUser: { id: string; email?: string | null }) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url, bio, role, created_at, updated_at')
        .eq('id', authUser.id)
        .maybeSingle();
      if (error) {
        console.warn('Error fetching user profile', error.message);
        setProfile(null);
      } else if (data) {
        setProfile({ ...data, email: authUser.email ?? '' } as Profile);
      } else {
        setProfile(null);
      }
    } catch (err) {
      console.warn('Error fetching user profile', err);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (email: string, pass: string): Promise<{ error?: string }> => {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pass });
      if (error) return { error: error.message };
      if (data.user) {
        setUser(data.user);
        await fetchProfile(data.user);
      }
      return {};
    }

    if (!isDemoMode) {
      return { error: 'Authentication is not configured for this site.' };
    }

    // Demo mode (dev server only)
    if (email.includes('admin')) {
      setUser({ id: DEMO_ADMIN_PROFILE.id, email: DEMO_ADMIN_PROFILE.email });
      setProfile(DEMO_ADMIN_PROFILE);
    } else {
      setUser({ id: DEMO_USER_PROFILE.id, email });
      setProfile({ ...DEMO_USER_PROFILE, email, full_name: email.split('@')[0] });
    }
    return {};
  };

  const signUp = async (
    email: string,
    pass: string,
    fullName: string
  ): Promise<{ error?: string; needsConfirmation?: boolean }> => {
    const cleanName = fullName.trim().slice(0, 100);
    if (!cleanName) return { error: 'Please enter your name.' };

    if (isSupabaseConfigured) {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: pass,
        // Only the display name is sent. The database ignores any "role" a client might add.
        options: { data: { full_name: cleanName } },
      });
      if (error) return { error: error.message };

      // With e-mail confirmation enabled Supabase returns a user but NO session yet.
      if (!data.session) {
        return { needsConfirmation: true };
      }
      if (data.user) {
        setUser(data.user);
        await fetchProfile(data.user);
      }
      return {};
    }

    if (!isDemoMode) {
      return { error: 'Registration is not available for this site.' };
    }

    // Demo mode (dev server only)
    const newUserProfile: Profile = {
      id: `usr_${Date.now()}`,
      email,
      full_name: cleanName,
      avatar_url: null,
      role: 'user',
      bio: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setUser({ id: newUserProfile.id, email });
    setProfile(newUserProfile);
    return {};
  };

  const signInWithGoogle = async (lang: string, next = '/'): Promise<{ error?: string }> => {
    if (!isSupabaseConfigured) return { error: 'Google sign-in is not available in demo mode.' };
    const path = /^\/(?!\/)[\w\-/]*$/.test(next) ? next : '/';
    const off = { error: 'Google লগইন এখনও চালু করা হয়নি। (Google sign-in is not enabled yet.)' };
    // the provider can be switched off in Supabase → Authentication → Providers; check first so the
    // visitor gets a message here instead of Supabase's raw error page
    try {
      const r = await fetch(`${supabaseProjectUrl}/auth/v1/settings`, { headers: { apikey: supabaseAnonKey } });
      if (r.ok && (await r.json())?.external?.google === false) return off;
    } catch {
      /* settings unreachable: try anyway */
    }
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/${lang}${path === '/' ? '' : path}`, skipBrowserRedirect: true },
    });
    if (!error && data?.url) {
      window.location.assign(data.url);
      return {};
    }
    if (error && /provider is not enabled|unsupported provider/i.test(error.message)) return off;
    return { error: error?.message || 'Google sign-in failed.' };
  };

  const signOut = async (): Promise<void> => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setProfile(null);
  };

  const sendPasswordReset = async (email: string, lang = 'bn'): Promise<{ error?: string }> => {
    if (!isSupabaseConfigured) return { error: 'Password reset is not available in demo mode.' };
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/${lang}/reset-password`,
    });
    // never reveal whether an address is registered
    if (error && !/not found|user/i.test(error.message)) return { error: error.message };
    return {};
  };

  const updatePassword = async (password: string): Promise<{ error?: string }> => {
    if (!isSupabaseConfigured) return { error: 'Not available in demo mode.' };
    const { error } = await supabase.auth.updateUser({ password });
    return error ? { error: error.message } : {};
  };

  const toggleDemoAdmin = () => {
    if (!isDemoMode) return; // never grant UI-admin in production
    if (profile?.role === 'admin') {
      setProfile(DEMO_USER_PROFILE);
      setUser({ id: DEMO_USER_PROFILE.id, email: DEMO_USER_PROFILE.email });
    } else {
      setProfile(DEMO_ADMIN_PROFILE);
      setUser({ id: DEMO_ADMIN_PROFILE.id, email: DEMO_ADMIN_PROFILE.email });
    }
  };

  const isAdmin = profile?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        isLoading,
        signIn,
        signUp,
        signInWithGoogle,
        signOut,
        sendPasswordReset,
        updatePassword,
        toggleDemoAdmin,
        isDemoMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
