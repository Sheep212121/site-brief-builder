"use client";

import { CaretDown } from "@phosphor-icons/react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function Btn({ variant = "primary", size = "md", className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "quiet"; size?: "sm" | "md" }) {
  return (
    <button
      {...rest}
      className={cx(
        "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-[background-color,border-color,color,transform,opacity] duration-150 ease-[var(--ease-out)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45",
        size === "sm" ? "h-9 px-4 text-[13px]" : "h-11 px-5 text-sm",
        variant === "primary" && "bg-primary text-primary-ink hover:bg-[color-mix(in_srgb,var(--primary)_86%,var(--app-bg))]",
        variant === "ghost" && "border border-line bg-panel text-ink hover:border-[color-mix(in_srgb,var(--app-text)_25%,transparent)]",
        variant === "quiet" && "text-muted hover:bg-[color-mix(in_srgb,var(--app-text)_6%,transparent)] hover:text-ink",
        className,
      )}
    />
  );
}

export function Field({ label, help, error, children, htmlFor }: { label: string; help?: string; error?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {error ? <p className="text-[13px] text-red-600 dark:text-red-400">{error}</p> : help ? <p className="text-[13px] text-muted">{help}</p> : null}
    </div>
  );
}

const inputBase =
  "w-full rounded-lg border border-line bg-panel px-3.5 text-[15px] text-ink placeholder:text-[color-mix(in_srgb,var(--app-muted)_80%,transparent)] outline-none transition-[border-color,box-shadow] duration-150 focus:border-accent focus:ring-4 focus:ring-[color-mix(in_srgb,var(--accent)_16%,transparent)]";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx(inputBase, "h-11", props.className)} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={cx(inputBase, "min-h-24 resize-y py-3 leading-relaxed", props.className)} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cx(inputBase, "h-11 pr-8", props.className)} />;
}

export function Choice({ selected, onClick, children, className }: { selected: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cx(
        "relative rounded-xl border p-4 text-left transition-[border-color,background-color,box-shadow,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.985]",
        selected
          ? "border-accent bg-[color-mix(in_srgb,var(--accent)_7%,var(--app-panel))] shadow-[0_0_0_1px_var(--accent)]"
          : "border-line bg-panel hover:border-[color-mix(in_srgb,var(--app-text)_22%,transparent)]",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** A brief group that starts folded. The closed header shows what is picked, so nothing is hidden. */
export function Fold({ title, desc, summary, children, open, onToggle }: { title: string; desc?: string; summary: string; children: ReactNode; open: boolean; onToggle: (open: boolean) => void }) {
  return (
    <details open={open} onToggle={(e) => onToggle((e.currentTarget as HTMLDetailsElement).open)} className="group border-t border-line">
      <summary className="flex cursor-pointer list-none items-center gap-4 py-6 [&::-webkit-details-marker]:hidden">
        <div className="min-w-0 flex-1 md:grid md:grid-cols-[220px_1fr] md:items-baseline md:gap-10">
          <h2 className="text-base font-semibold tracking-tight">
            {title} <span className="text-sm font-normal text-muted">(optional)</span>
          </h2>
          <p className="mt-1 truncate text-sm text-muted md:mt-0">{open ? desc : summary}</p>
        </div>
        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-muted transition-transform duration-200 group-open:rotate-180" aria-hidden>
          <CaretDown size={13} weight="bold" />
        </span>
      </summary>
      <div className="grid gap-6 pb-10 md:grid-cols-[220px_1fr] md:gap-10">
        <div className="hidden md:block" />
        <div className="flex min-w-0 flex-col gap-6">{children}</div>
      </div>
    </details>
  );
}

export function Section({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-line py-10 first:border-t-0 first:pt-0 md:grid-cols-[220px_1fr] md:gap-10">
      <div>
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        {desc ? <p className="mt-1.5 text-sm leading-relaxed text-muted">{desc}</p> : null}
      </div>
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
    </section>
  );
}
