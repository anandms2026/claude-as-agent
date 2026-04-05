import { createClient } from '@supabase/supabase-js';

import type { AuthToken, User } from '@/types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const authService = {
  async login(email: string, password: string): Promise<{ user: User; token: AuthToken }> {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);

    const session = data.session;
    const supabaseUser = data.user;

    if (!session || !supabaseUser) {
      throw new Error('Login succeeded but no session was returned.');
    }

    const user: User = {
      id: supabaseUser.id,
      email: supabaseUser.email ?? '',
      name: (supabaseUser.user_metadata?.['name'] as string | undefined) ?? '',
      createdAt: supabaseUser.created_at,
    };

    const token: AuthToken = {
      accessToken: session.access_token,
      refreshToken: session.refresh_token,
      expiresAt: session.expires_at ?? 0,
    };

    return { user, token };
  },

  async logout(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
  },

  async getCurrentUser(): Promise<User | null> {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;

    return {
      id: data.user.id,
      email: data.user.email ?? '',
      name: (data.user.user_metadata?.['name'] as string | undefined) ?? '',
      createdAt: data.user.created_at,
    };
  },

  async refreshToken(): Promise<AuthToken> {
    const { data, error } = await supabase.auth.refreshSession();
    if (error || !data.session) throw new Error(error?.message ?? 'Failed to refresh token.');

    return {
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      expiresAt: data.session.expires_at ?? 0,
    };
  },
};
