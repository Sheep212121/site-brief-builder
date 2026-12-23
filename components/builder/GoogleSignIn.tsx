"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle } from "@phosphor-icons/react";
import { inAppBrowser, loadGoogle, useGoogleUser } from "@/lib/google";

/** Google's own sign-in button, or who is signed in. Clients must sign in before they can send the order. */
export function GoogleSignIn({ error }: { error: string }) {
  const user = useGoogleUser((s) => s.user);
  const setUser = useGoogleUser((s) => s.setUser);
  const holder = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [inApp, setInApp] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (user) return;
    let gone = false;
    loadGoogle()
      .then((id) => {
        if (gone || !holder.current) return;
        holder.current.replaceChildren();
        id.renderButton(holder.current, { theme: "outline", size: "large", text: "continue_with", width: 260 });
        setInApp(inAppBrowser());
        setState("ready");
      })
      .catch(() => {
        if (!gone) setState("failed");
      });
    return () => {
      gone = true;
    };
  }, [user, attempt]);

  if (user)
    return (
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-line p-3 text-[13px] text-ink">
        <CheckCircle size={18} weight="fill" className="shrink-0 text-accent" />
        <span className="min-w-0 break-all">
          Signed in as <b>{user.email}</b>
        </span>
        <button type="button" onClick={() => setUser(null)} className="ml-auto text-[12.5px] text-muted underline underline-offset-2 hover:text-ink">
          Use another account
        </button>
      </div>
    );

  return (
    <div role="group" aria-label="Sign in with Google">
      <p className="text-[13px] font-medium text-ink">
        Sign in with Google
      </p>
      <p className="mt-0.5 text-[12.5px] text-muted">
        So we know your email is right. We only see your name, email and profile photo, never your password or your emails.{" "}
        <Link href="/privacy" target="_blank" className="underline underline-offset-2 hover:text-ink">
          Privacy policy
        </Link>
      </p>
      {/* Google's button has a white background of its own; the light scheme stops a white box around it in dark mode. */}
      <div ref={holder} className="mt-2 min-h-[44px]" style={{ colorScheme: "light" }} />
      {state === "loading" ? <p className="text-[12.5px] text-muted">Loading Google sign-in...</p> : null}
      {state === "failed" ? (
        <p role="alert" className="text-[12.5px] text-red-600">
          Google sign-in did not load. Check your internet, or turn off your ad blocker for this page.{" "}
          <button
            type="button"
            className="underline underline-offset-2"
            onClick={() => {
              setState("loading");
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </p>
      ) : null}
      {inApp ? (
        <p className="mt-1 text-[12.5px] text-amber-800">
          Google sign-in doesn&apos;t work inside this app. Press Copy design link below, then open that link in Chrome or Safari.
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="mt-1 text-[12px] text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
