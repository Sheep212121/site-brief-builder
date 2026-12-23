"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Palette } from "@phosphor-icons/react";
import { useBuilder } from "@/lib/store";
import { useStudio } from "@/lib/studio";
import { DesignLibrary } from "./DesignLibrary";

const TOOLS = [
  { id: "library", label: "Design library" },
  { id: "picker", label: "Motion picker" },
  { id: "studio", label: "Editor" },
  { id: "whitebox", label: "Whitebox" },
  { id: "palette", label: "Palette" },
] as const;

/** Opens D.M studio (motion picker, editor, whitebox, palette) from anywhere in the builder. */
export function openDMStudio(tool: string) {
  window.dispatchEvent(new CustomEvent("dm-studio-open", { detail: tool }));
}

/** Reads the editor's autosave (localStorage "wbstudio" / "wbscenes") into the brief. Big embedded pictures are dropped to keep the brief small. */
export function pullScene(preview?: string): boolean {
  try {
    const one = JSON.parse(localStorage.getItem("wbstudio") || "null");
    const many = JSON.parse(localStorage.getItem("wbscenes") || "[]");
    const scenes = Array.isArray(many) && many.length ? many : one ? [one] : [];
    const layers = scenes.reduce((n: number, s: { layers?: unknown[] }) => n + (s?.layers?.length ?? 0), 0);
    if (!layers) return false;
    const strip = JSON.stringify(scenes, (_k, v) => (typeof v === "string" && v.startsWith("data:") && v.length > 30000 ? "" : v));
    const data = scenes.length > 1 ? JSON.parse(strip) : JSON.parse(strip)[0];
    const prev = useBuilder.getState().brief.studioScene;
    if (prev && JSON.stringify(prev.data) === JSON.stringify(data) && (!preview || prev.preview)) return true;
    useBuilder.getState().setBrief({ studioScene: { savedAt: new Date().toISOString(), layers, scenes: scenes.length, data, ...(preview ? { preview } : prev?.preview && JSON.stringify(prev.data) === JSON.stringify(data) ? { preview: prev.preview } : {}) } });
    return true;
  } catch {
    return false;
  }
}

/** Saves the editor scene into the brief together with a small picture of the stage taken inside the editor frame. */
async function saveScene(frame: HTMLIFrameElement | null) {
  let preview = "";
  try {
    const w = frame?.contentWindow as (Window & { __sceneThumb?: () => Promise<string> }) | null | undefined;
    if (w?.__sceneThumb) preview = await w.__sceneThumb();
  } catch {}
  pullScene(preview || undefined);
}

/** Only for the designer, after the PIN: the top-bar entry plus the full-screen frame. The picker keeps its ticks in localStorage "picks"; they are mirrored into the brief. */
export function DMStudio() {
  const [tool, setTool] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [reload, setReload] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const scene = useBuilder((st) => st.brief.studioScene);
  const unlocked = useStudio((st) => st.unlocked);
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  useEffect(() => {
    const open = (e: Event) => setTool((e as CustomEvent<string>).detail);
    const pull = () => {
      try {
        const a: [string, { id: string; name: string; url: string }][] = JSON.parse(localStorage.getItem("picks") || "[]");
        const list = a.map(([, m]) => ({ id: m.id, name: m.name, url: m.url })).slice(0, 12);
        if (list.length && JSON.stringify(list) !== JSON.stringify(useBuilder.getState().brief.referenceMotions ?? [])) useBuilder.getState().setBrief({ referenceMotions: list });
      } catch {}
    };
    window.addEventListener("dm-studio-open", open);
    window.addEventListener("storage", pull);
    return () => {
      window.removeEventListener("dm-studio-open", open);
      window.removeEventListener("storage", pull);
    };
  }, []);

  if (!unlocked) return null;
  return (
    <>
      <div className="relative">
        <button type="button" onClick={() => setMenu((m) => !m)} className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-ink transition-colors hover:bg-canvas" aria-expanded={menu} aria-label="Design tools" title="Design tools">
          <Palette size={15} />
          <span className="hidden 2xl:inline">Design tools</span>
        </button>
        {menu ? (
          <div className="absolute right-0 top-full z-40 mt-1 w-44 rounded-lg border border-line bg-panel p-1 shadow-lg">
            {TOOLS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setMenu(false);
                  setTool(t.id);
                }}
                className="block w-full rounded-lg px-3 py-2 text-left text-[13px] text-ink hover:bg-canvas"
              >
                {t.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {/* On the body, not in the header, so the price bar and the header never sit on top of it. */}
      {tool ? createPortal(
        <div className="fixed inset-0 z-[60] flex flex-col bg-canvas">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2 text-[13px]">
            <div className="flex items-center gap-1">
              <span className="mr-2 font-semibold text-ink">Design tools</span>
              {TOOLS.map((t) => (
                <button key={t.id} type="button" onClick={() => {
                    if (tool === "studio") void saveScene(frame.current);
                    setTool(t.id);
                  }}
                  className={"rounded-lg px-3 py-1 " + (tool === t.id ? "bg-ink text-canvas" : "text-muted hover:text-ink")}>
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              {tool === "studio" && scene ? (
                <button
                  type="button"
                  onClick={() => {
                    if (!confirm("Replace what is in the editor now with the scene saved in this brief?")) return;
                    const many = scene.scenes > 1;
                    localStorage.setItem(many ? "wbscenes" : "wbstudio", JSON.stringify(scene.data));
                    if (many) localStorage.removeItem("wbstudio");
                    else localStorage.removeItem("wbscenes");
                    setReload((n) => n + 1);
                  }}
                  className="rounded-lg border border-line px-3 py-1 text-ink"
                >
                  Load scene from brief ({scene.layers} layers)
                </button>
              ) : null}
              <span className="hidden text-muted md:inline">Your picks are saved into this brief.</span>
              <button type="button" onClick={async () => {
                  if (tool === "studio") await saveScene(frame.current);
                  else if (tool !== "library") pullScene();
                  setTool(null);
                }}
                className="rounded-lg border border-line px-3 py-1 text-ink"
              >
                Save to brief and close
              </button>
            </div>
          </div>
          {tool === "library" ? <DesignLibrary /> : <iframe ref={frame} key={tool + reload} title={tool} src={`${base}/tools/${tool}/index.html`} className="h-full w-full flex-1 border-0" />}
        </div>,
        document.body,
      ) : null}
    </>
  );
}
