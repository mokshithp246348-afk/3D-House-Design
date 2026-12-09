import { create } from 'zustand';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  preferredLanguage: string;
}

interface AuthState {
  user: UserProfile | null;
  initialized: boolean;
  loading: boolean;
  error: string | null;
  initAuth: () => () => void;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  signUpWithEmail: (email: string, password: string, fullName: string) => Promise<boolean>;
  signInWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  initialized: false,
  loading: false,
  error: null,

  initAuth: () => {
    if (!isSupabaseConfigured || !supabase) {
      const saved = localStorage.getItem('ss_local_user');
      if (saved) {
        try {
          set({ user: JSON.parse(saved), initialized: true });
          return () => {};
        } catch {
          localStorage.removeItem('ss_local_user');
        }
      }
      set({ initialized: true });
      return () => {};
    }

    supabase.auth.getSession().then(({ data }) => {
      const s = data.session;
      if (s?.user) {
        set({
          user: {
            id: s.user.id,
            email: s.user.email || '',
            fullName:
              (s.user.user_metadata?.full_name as string) ||
              s.user.email?.split('@')[0] ||
              'Designer',
            avatarUrl: s.user.user_metadata?.avatar_url as string | undefined,
            preferredLanguage: 'en',
          },
          initialized: true,
        });
      } else {
        set({ user: null, initialized: true });
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        set({
          user: {
            id: session.user.id,
            email: session.user.email || '',
            fullName:
              (session.user.user_metadata?.full_name as string) ||
              session.user.email?.split('@')[0] ||
              'Designer',
            avatarUrl: session.user.user_metadata?.avatar_url as string | undefined,
            preferredLanguage: 'en',
          },
          initialized: true,
        });
      } else {
        set({ user: null, initialized: true });
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  },

  signInWithEmail: async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      const normalized = email.trim().toLowerCase();
      if ((normalized === 'mokshithp1212@gmail.com' || normalized === 'mokshithp1212') && password === '123456') {
        const localUser: UserProfile = {
          id: 'local-mokshithp',
          email: 'mokshithp1212@gmail.com',
          fullName: 'mokshithp',
          preferredLanguage: 'en',
        };
        localStorage.setItem('ss_local_user', JSON.stringify(localUser));
        set({ user: localUser, loading: false, error: null });
        return true;
      }
      set({ error: 'Invalid credentials. Use mokshithp1212@gmail.com / 123456.' });
      return false;
    }
    set({ loading: true, error: null });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    set({ loading: false, error: error?.message || null });
    return !error;
  },

  signUpWithEmail: async (email, password, fullName) => {
    if (!isSupabaseConfigured || !supabase) {
      set({ error: 'Supabase is not configured. Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY to .env.' });
      return false;
    }
    set({ loading: true, error: null });
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    set({ loading: false, error: error?.message || null });
    return !error;
  },

  signInWithGoogle: async () => {
    if (!isSupabaseConfigured || !supabase) {
      set({ error: 'Supabase is not configured. Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY to .env.' });
      return;
    }
    set({ loading: true, error: null });
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { queryParams: { prompt: 'select_account' } },
    });
    if (error) set({ loading: false, error: error.message });
  },

  resetPassword: async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      set({ error: 'Supabase is not configured. Add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY to .env.' });
      return false;
    }
    set({ loading: true, error: null });
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    set({ loading: false, error: error?.message || null });
    return !error;
  },

  signOut: async () => {
    localStorage.removeItem('ss_local_user');
    if (supabase) await supabase.auth.signOut();
    set({ user: null });
  },

  clearError: () => set({ error: null }),
}));
