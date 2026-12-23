import { supabase, supabaseConfigured } from "./supabase.js";

export const authState = {
  ready: false,
  user: null,
  session: null,
};

const listeners = new Set();

export function onAuthChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function emit() {
  for (const listener of listeners) listener(authState);
}

export function displayName(user = authState.user) {
  if (!user) return "";
  const meta = user.user_metadata || {};
  const named = String(meta.full_name || meta.name || "").trim();
  if (named) return named;
  const email = String(user.email || "");
  return email.includes("@") ? email.split("@")[0] : email;
}

export function isSignedIn() {
  return Boolean(authState.user);
}

export async function initAuth() {
  if (!supabase) {
    authState.ready = true;
    emit();
    return authState;
  }
  const { data } = await supabase.auth.getSession();
  authState.session = data.session || null;
  authState.user = data.session?.user || null;
  authState.ready = true;
  supabase.auth.onAuthStateChange((_event, session) => {
    authState.session = session;
    authState.user = session?.user || null;
    authState.ready = true;
    emit();
  });
  emit();
  return authState;
}

export async function signInWithGoogle() {
  if (!supabase) return { error: { message: "unavailable" } };
  return supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin },
  });
}

export async function signInWithPassword(email, password) {
  if (!supabase) return { error: { message: "unavailable" } };
  return supabase.auth.signInWithPassword({ email, password });
}

export async function signUpWithPassword(email, password, fullName) {
  if (!supabase) return { error: { message: "unavailable" } };
  return supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
}

export async function signOut() {
  if (!supabase) return { error: null };
  return supabase.auth.signOut();
}

export { supabaseConfigured };
