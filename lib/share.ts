"use client";

import type { Brief } from "./brief";
import type { SitePage } from "./store";
import type { Opened } from "./import";

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  const chunk = 8192;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(s: string): Uint8Array {
  const pad = s.length % 4 ? "=".repeat(4 - (s.length % 4)) : "";
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function readStreamBytes(stream: ReadableStream<Uint8Array>): Promise<Uint8Array> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      total += value.length;
    }
  }
  const out = new Uint8Array(total);
  let off = 0;
  for (const c of chunks) {
    out.set(c, off);
    off += c.length;
  }
  return out;
}

async function deflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  const cs = new CompressionStream("deflate-raw");
  const reading = readStreamBytes(cs.readable);
  const writer = cs.writable.getWriter();
  await writer.write(new Uint8Array(bytes));
  await writer.close();
  return reading;
}

async function inflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream("deflate-raw");
  const reading = readStreamBytes(ds.readable);
  const writer = ds.writable.getWriter();
  await writer.write(new Uint8Array(bytes));
  await writer.close();
  return reading;
}

async function encodeSnapshotToken(brief: Brief, pages: SitePage[], version: number): Promise<string> {
  const { buildSpec } = await import("./prompt");
  const json = JSON.stringify(buildSpec(brief, pages, version));
  const raw = new TextEncoder().encode(json);
  if (typeof CompressionStream !== "undefined") {
    const compressed = await deflateRaw(raw);
    return `z1.${toBase64Url(compressed)}`;
  }
  return `p1.${toBase64Url(raw)}`;
}

/**
 * Encodes the full site design spec (brief + all pages/sections/styles) into a compressed
 * URL fragment (`#order=...`) so the designer can reopen and inspect/export it with zero backend.
 */
export async function encodeOrderSnapshot(
  brief: Brief,
  pages: SitePage[],
  version: number,
): Promise<{ token: string; url: string; tooLongForWa: boolean }> {
  const token = await encodeSnapshotToken(brief, pages, version);
  const base = typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}` : "";
  const url = `${base}?studio=1#order=${token}`;
  return { token, url, tooLongForWa: url.length > 4500 };
}

/**
 * Encodes a client-safe shareable draft link (`#draft=...`) without `?studio=1` so clients
 * can continue on another device or share with partners without unlocking Designer Studio.
 */
export async function encodeDraftSnapshot(
  brief: Brief,
  pages: SitePage[],
  version: number,
): Promise<{ token: string; url: string }> {
  const token = await encodeSnapshotToken(brief, pages, version);
  const base = typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}` : "";
  return { token, url: `${base}#draft=${token}` };
}

/**
 * Decodes either a `#draft=...` or `#order=...` URL fragment back into an `Opened` object.
 * Returns null if neither key is present.
 */
export async function decodeUrlSnapshot(hash: string): Promise<{ kind: "order" | "draft"; opened: Opened } | null> {
  if (!hash) return null;
  const orderIdx = hash.indexOf("order=");
  const draftIdx = hash.indexOf("draft=");
  if (orderIdx < 0 && draftIdx < 0) return null;
  const kind: "order" | "draft" = draftIdx >= 0 && (orderIdx < 0 || draftIdx < orderIdx) ? "draft" : "order";
  const idx = kind === "draft" ? draftIdx : orderIdx;
  const rawToken = hash.slice(idx + 6).split("&")[0].trim();
  if (!rawToken) return null;

  let bytes: Uint8Array;
  if (rawToken.startsWith("z1.")) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("This browser cannot open compressed links. Please use a modern browser.");
    }
    bytes = await inflateRaw(fromBase64Url(rawToken.slice(3)));
  } else if (rawToken.startsWith("p1.")) {
    bytes = fromBase64Url(rawToken.slice(3));
  } else {
    throw new Error("Unknown snapshot link format.");
  }

  const text = new TextDecoder().decode(bytes);
  const { readBrief } = await import("./import");
  return { kind, opened: readBrief(text) };
}

/** Backwards-compatible wrapper for decoding `#order=...` URLs. */
export async function decodeOrderSnapshot(hash: string): Promise<Opened | null> {
  const res = await decodeUrlSnapshot(hash);
  return res?.kind === "order" ? res.opened : null;
}
