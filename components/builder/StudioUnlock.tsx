"use client";

import { useEffect, useState } from "react";
import { LockKey, X } from "@phosphor-icons/react";
import { useStudio } from "@/lib/studio";
import { Btn, cx } from "@/components/ui";
import { inputCls } from "./form";

/** Hidden PIN modal for unlocking Designer Studio exports (AI Prompt, Elementor JSON, ZIP, Brief import). */
export function StudioUnlock() {
  const modalOpen = useStudio((s) => s.modalOpen);
  const closeModal = useStudio((s) => s.closeModal);
  const unlock = useStudio((s) => s.unlock);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen, closeModal]);

  if (!modalOpen) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim() || busy) return;
    setBusy(true);
    setError("");
    const ok = await unlock(pin);
    setBusy(false);
    if (ok) {
      setPin("");
    } else {
      setError("Wrong PIN. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4 backdrop-blur-[2px]" onClick={closeModal}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Designer Studio"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[360px] rounded-lg border border-line bg-panel p-5 text-ink shadow-[0_24px_60px_-20px_rgba(21,24,29,0.25)]"
      >
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-[color-mix(in_srgb,var(--studio-brand)_14%,transparent)] text-[var(--studio-brand)]">
            <LockKey size={17} weight="duotone" />
          </span>
          <h2 className="text-[15px] font-semibold">Designer Studio</h2>
          <button type="button" onClick={closeModal} aria-label="Close Designer Studio" className="ml-auto grid size-8 place-items-center rounded-lg text-muted hover:text-ink">
            <X size={16} />
          </button>
        </div>

        <p className="mt-2 text-[13px] leading-snug text-muted">
          Enter your designer PIN to unlock the design library, the design tools, exports and order import.
        </p>

        <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
          <input
            type="password"
            autoFocus
            autoComplete="current-password"
            placeholder="Enter designer PIN"
            aria-label="Designer PIN"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              if (error) setError("");
            }}
            className={cx(inputCls, "h-10", error && "border-red-500")}
          />
          {error ? <span className="text-[12px] text-red-600">{error}</span> : null}
          <div className="flex justify-end gap-2 pt-1">
            <Btn type="button" variant="ghost" size="sm" onClick={closeModal}>
              Cancel
            </Btn>
            <Btn type="submit" size="sm" disabled={busy || !pin.trim()} style={{ background: "var(--studio-brand)", color: "var(--studio-brand-ink)" }}>
              {busy ? "Checking…" : "Unlock"}
            </Btn>
          </div>
        </form>
      </div>
    </div>
  );
}
