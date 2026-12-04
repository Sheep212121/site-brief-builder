import type { Palette, PaletteArtKind } from "@/lib/brief";

const fallbackArts: PaletteArtKind[] = ["arcs", "stripes", "horizon", "blocks", "orbs", "sun", "split", "dots", "waves"];

function pickArt(palette: Palette, idx = 0): PaletteArtKind {
  if (palette.art) return palette.art;
  return fallbackArts[idx % fallbackArts.length];
}

/** Crisp geometric SVG artwork representing a 3-colour palette card like an art swatch. */
export function PaletteArt({ palette, index = 0 }: { palette: Palette; index?: number }) {
  const kind = pickArt(palette, index);
  const p = palette.accent;
  const s = palette.secondary ?? palette.muted;
  const a = palette.surface;
  const b = palette.bg;

  return (
    <svg viewBox="0 0 220 112" className="block aspect-[2/1] w-full overflow-hidden rounded-lg" aria-hidden>
      <rect width="220" height="112" fill={b} />
      {kind === "arcs" ? (
        <>
          <rect width="220" height="112" fill={p} />
          <path d="M 0 0 L 145 0 A 145 145 0 0 1 0 112 Z" fill={a} />
          <path d="M 0 0 L 105 0 A 105 105 0 0 1 0 112 Z" fill={s} />
          <path d="M 0 42 A 70 70 0 0 1 70 112 L 0 112 Z" fill={p} />
        </>
      ) : kind === "stripes" ? (
        <>
          <rect width="220" height="112" fill={p} />
          <polygon points="36,0 74,0 24,112 -14,112" fill={s} />
          <polygon points="88,0 120,0 70,112 38,112" fill={a} />
          <polygon points="154,0 192,0 142,112 104,112" fill={s} />
        </>
      ) : kind === "horizon" ? (
        <>
          <rect width="220" height="112" fill={p} />
          <path d="M 60 112 A 80 80 0 0 1 220 112 Z" fill={s} />
          <path d="M 46 112 A 54 54 0 0 1 154 112 Z" fill={a} />
        </>
      ) : kind === "blocks" ? (
        <>
          <rect x="0" y="0" width="55" height="72" fill={p} />
          <rect x="55" y="0" width="55" height="72" fill={s} />
          <rect x="110" y="0" width="55" height="72" fill={p} />
          <rect x="165" y="0" width="55" height="72" fill={s} />
          <rect x="0" y="72" width="55" height="40" fill={a} />
          <rect x="55" y="72" width="55" height="40" fill={p} />
          <rect x="110" y="72" width="55" height="40" fill={a} />
          <rect x="165" y="72" width="55" height="40" fill={a} />
        </>
      ) : kind === "orbs" ? (
        <>
          <rect width="220" height="112" fill={p} />
          <circle cx="48" cy="40" r="68" fill={s} />
          <circle cx="194" cy="96" r="82" fill={a} />
        </>
      ) : kind === "sun" ? (
        <>
          <rect width="220" height="84" fill={a} />
          <path d="M 88 84 A 52 52 0 0 1 192 84 Z" fill={s} />
          <rect y="84" width="220" height="28" fill={p} />
        </>
      ) : kind === "split" ? (
        <>
          <rect width="220" height="112" fill={a} />
          <polygon points="145,0 220,0 220,96" fill={p} />
          <polygon points="94,112 145,38 220,112" fill={s} />
        </>
      ) : kind === "dots" ? (
        <>
          <rect width="220" height="112" fill={p} />
          <circle cx="56" cy="56" r="28" fill={s} />
          <circle cx="164" cy="42" r="46" fill={a} />
        </>
      ) : (
        <>
          <rect width="220" height="112" fill={p} />
          <path d="M 0 112 C 42 54, 128 16, 220 12 L 220 112 Z" fill={s} />
          <path d="M 28 112 C 74 66, 146 36, 220 34 L 220 112 Z" fill={p} />
          <path d="M 68 112 C 110 82, 162 56, 220 56 L 220 112 Z" fill={a} />
          <path d="M 118 112 C 148 94, 182 80, 220 80 L 220 112 Z" fill={s} />
        </>
      )}
    </svg>
  );
}
