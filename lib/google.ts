import { create } from "zustand";

/**
 * "Sign in with Google" before an order is sent, so every order carries an email Google has verified.
 *
 * On when NEXT_PUBLIC_GOOGLE_CLIENT_ID is set. The token is only read here to show who signed in; the check that
 * counts is in docs/lead-sheet/Code.gs, which asks Google whether the token is real (set GOOGLE_CLIENT_ID there too).
 */
export const GOOGLE_CLIENT_ID = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "").trim();

export type GoogleUser = { token: string; email: string; name: string; expiresAt: number };

/** Kept in memory only: a sign-in lasts an hour and must not be saved with the client's plan. */
export const useGoogleUser = create<{ user: GoogleUser | null; setUser: (user: GoogleUser | null) => void }>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
}));

/** Still good for at least another minute, so it doesn't run out on the way to the Sheet. */
export const stillSignedIn = (user: GoogleUser | null) => !!user && user.expiresAt > Date.now() + 60_000;

export function readToken(token: string): GoogleUser | null {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(part), (c) => c.charCodeAt(0));
    const c = JSON.parse(new TextDecoder().decode(bytes)) as { email?: string; name?: string; exp?: number };
    return c.email && c.exp ? { token, email: c.email, name: c.name ?? "", expiresAt: c.exp * 1000 } : null;
  } catch {
    return null;
  }
}

type GoogleId = {
  initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void;
  renderButton: (el: HTMLElement, o: Record<string, string | number>) => void;
};
declare global {
  interface Window {
    google?: { accounts?: { id?: GoogleId } };
  }
}

let loading: Promise<GoogleId> | null = null;

/** Loads Google's sign-in script once. A failed load can be tried again. */
export function loadGoogle(): Promise<GoogleId> {
  loading ??= new Promise<GoogleId>((resolve, reject) => {
    const el = document.createElement("script");
    el.src = "https://accounts.google.com/gsi/client";
    el.async = true;
    const fail = () => {
      loading = null;
      el.remove();
      reject(new Error("Google sign-in did not load"));
    };
    el.onload = () => {
      const id = window.google?.accounts?.id;
      if (!id) return fail();
      id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: (r) => useGoogleUser.getState().setUser(readToken(r.credential)),
      });
      resolve(id);
    };
    el.onerror = fail;
    document.head.appendChild(el);
  });
  return loading;
}

/** Google refuses sign-in inside the browsers built into these apps. */
export const inAppBrowser = () => /FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|Line\//i.test(navigator.userAgent);
