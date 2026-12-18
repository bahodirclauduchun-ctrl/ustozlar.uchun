import { supabase } from './supabase';
import { db } from './db';

/** Register, login, logout, password flows and the teacher profile — all in Supabase. */

export const defaultPreferences = {
  emailNotifications: true,
  smsNotifications: false,
  attendanceAlerts: true,
  gradeUpdates: true,
  weeklyReport: true,
};

const friendlyError = (error) => {
  const msg = error?.message ?? 'Something went wrong';
  if (/invalid login credentials/i.test(msg)) return 'Invalid email or password';
  if (/email not confirmed/i.test(msg)) return 'This email has not been confirmed. Email confirmation must be disabled in Supabase.';
  if (/already registered|already exists/i.test(msg)) return 'An account with this email already exists';
  if (/password should be at least/i.test(msg)) return 'Password is too short for the server’s policy';
  if (/should be different from the old password/i.test(msg)) return 'New password must be different';
  if (/rate limit|security purposes/i.test(msg)) return 'Too many attempts. Please wait a moment and try again.';
  if (/failed to fetch|network/i.test(msg)) return 'Cannot reach the server. Check your internet connection.';
  return msg;
};

/** Auth user + profile row → the user object the app uses. */
const buildUser = (authUser, profile) => {
  const meta = authUser.user_metadata ?? {};
  return {
    id: authUser.id,
    email: authUser.email,
    createdAt: authUser.created_at,
    fullName: profile?.fullName || meta.full_name || authUser.email.split('@')[0],
    phone: profile?.phone || meta.phone || '',
    subject: profile?.subject ?? '',
    school: profile?.school ?? '',
    bio: profile?.bio ?? '',
    avatar: profile?.avatar ?? null,
    preferences: { ...defaultPreferences, ...(profile?.preferences ?? {}) },
  };
};

/** Load the profile; create it from sign-up metadata the first time. */
const loadUser = async (authUser) => {
  if (!authUser) return null;
  let profile = null;
  try {
    profile = await db.profiles.get(authUser.id);
    if (!profile) {
      const meta = authUser.user_metadata ?? {};
      profile = await db.profiles.upsert(authUser.id, { fullName: meta.full_name ?? '', phone: meta.phone ?? '', preferences: defaultPreferences });
    }
  } catch (e) {
    // The profiles table may not exist yet; keep the app usable with metadata only.
    console.warn('Profile unavailable:', e.message);
  }
  return buildUser(authUser, profile);
};

export const authService = {
  async getSessionUser() {
    const { data } = await supabase.auth.getSession();
    return loadUser(data.session?.user ?? null);
  },

  /** Calls back with (event, user). Supabase calls must not run inside the listener itself. */
  onAuthChange(callback) {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setTimeout(async () => callback(event, await loadUser(session?.user ?? null)), 0);
    });
    return () => data.subscription.unsubscribe();
  },

  async login({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
    if (error) throw new Error(friendlyError(error));
    return loadUser(data.user);
  },

  async register({ fullName, email, phone, password }) {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: { data: { full_name: fullName.trim(), phone: phone.trim() } },
    });
    if (error) throw new Error(friendlyError(error));
    if (!data.session) {
      throw new Error('Account created, but email confirmation is enabled in Supabase. Disable “Confirm email” to sign in instantly.');
    }
    return loadUser(data.user);
  },

  async logout() {
    await supabase.auth.signOut();
  },

  /** Sends Supabase's reset email; the link opens /reset-password. */
  async requestPasswordReset(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw new Error(friendlyError(error));
    return true;
  },

  /** Used on /reset-password after the user arrives from the email link. */
  async setNewPassword(password) {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw new Error(friendlyError(error));
  },

  async hasSession() {
    const { data } = await supabase.auth.getSession();
    return !!data.session;
  },

  async updateProfile(user, updates) {
    const { id, email, createdAt, ...fields } = { ...updates };
    const profile = await db.profiles.upsert(user.id, fields);
    const { data } = await supabase.auth.getUser();
    return buildUser(data.user, profile);
  },

  /** Verifies the current password by signing in again, then sets the new one. */
  async changePassword(email, currentPassword, newPassword) {
    const check = await supabase.auth.signInWithPassword({ email, password: currentPassword });
    if (check.error) throw new Error('Current password is incorrect');
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw new Error(friendlyError(error));
  },
};
