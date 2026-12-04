"use client";

// Photos and videos a client attaches to a section. The files live in IndexedDB on this
// device (localStorage is far too small); the page data only keeps a small reference.

import { useEffect, useState } from "react";

export type Attachment = { id: string; name: string; kind: "image" | "video"; type: string; size: number };

export const limits = { image: 10 * 1024 * 1024, video: 50 * 1024 * 1024, perSection: 12 };

const DB = "brief-builder-assets";
const STORE = "files";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

const uid = () => Math.random().toString(36).slice(2, 10);

export function kindOf(type: string): Attachment["kind"] | null {
  if (type.startsWith("image/")) return "image";
  if (type.startsWith("video/")) return "video";
  return null;
}

export const prettySize = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** Stores a file and returns its reference, or an error message a client can act on. */
export async function addFile(file: File): Promise<Attachment | string> {
  const kind = kindOf(file.type);
  if (!kind) return `${file.name} is not a photo or video.`;
  if (file.size > limits[kind]) return `${file.name} is ${prettySize(file.size)}. ${kind === "image" ? "Photos" : "Videos"} can be up to ${prettySize(limits[kind])}.`;
  const a: Attachment = { id: uid(), name: file.name, kind, type: file.type, size: file.size };
  await run("readwrite", (s) => s.put(file, a.id));
  return a;
}

export async function putBlob(id: string, blob: Blob) {
  await run("readwrite", (s) => s.put(blob, id));
}

export async function getBlob(id: string): Promise<Blob | undefined> {
  try {
    return (await run("readonly", (s) => s.get(id))) as Blob | undefined;
  } catch {
    return undefined;
  }
}

export async function removeFile(id: string) {
  await run("readwrite", (s) => s.delete(id)).catch(() => undefined);
}

export async function clearFiles() {
  await run("readwrite", (s) => s.clear()).catch(() => undefined);
}

// One object URL per file for the whole session, so every preview of a file shares it.
const urls = new Map<string, Promise<string | null>>();

export function assetUrl(id: string): Promise<string | null> {
  let p = urls.get(id);
  if (!p) {
    p = getBlob(id).then((b) => (b ? URL.createObjectURL(b) : null));
    urls.set(id, p);
  }
  return p;
}

export function forgetUrl(id: string) {
  urls.get(id)?.then((u) => u && URL.revokeObjectURL(u));
  urls.delete(id);
}

export function useAssetUrl(id: string | undefined) {
  const [state, setState] = useState<{ id?: string; url: string | null }>({ url: null });
  useEffect(() => {
    if (!id) return;
    let live = true;
    assetUrl(id).then((url) => live && setState({ id, url }));
    return () => {
      live = false;
    };
  }, [id]);
  return id && state.id === id ? state.url : null;
}

/** File name used inside the zip, kept readable and unique. */
export const zipPath = (a: Attachment) => `assets/${a.id}-${a.name.replace(/[^\w.\-]+/g, "_")}`;

export const attachmentsOf = (props: Record<string, unknown>) => (Array.isArray(props.attachments) ? (props.attachments as Attachment[]) : []);
