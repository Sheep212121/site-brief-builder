"use client";

import { useEffect, useState, type ComponentType } from "react";
import { ArrowClockwise, Check, Eye } from "@phosphor-icons/react";
import { addonPrice, addons, type FxCategory } from "@/lib/pricing";
import { useBuilder } from "@/lib/store";
import { cx } from "@/components/ui";
import { SectionChooser } from "./AnimationShowcase";
import { ByDevice } from "./StartStep";
import * as P from "./fx-previews";
import * as RB from "./fx-previews-reactbits";
import * as C from "./fx-previews-canvas";
import * as G from "./fx-previews-gallery";
import * as I from "./fx-previews-images";

const brandBtn = {
  background: "var(--studio-brand)",
  color: "var(--studio-brand-ink)",
};
const effects = addons.filter((a) => a.group === "Special effects");
const FX_CATS: FxCategory[] = [
  "Text",
  "Scroll",
  "Drawing",
  "3D",
  "Interactive",
  "Showpiece",
];
const CAT_LABEL: Record<FxCategory, string> = {
  Text: "Text",
  Scroll: "Scroll",
  Drawing: "Lines & shapes",
  "3D": "3D",
  Interactive: "Mouse & touch",
  Showpiece: "Showpiece",
};
export const PREVIEWS: Record<string, ComponentType> = {
  fxSplit: P.SplitPreview,
  fxTypewriter: P.TypewriterPreview,
  fxScramble: P.ScramblePreview,
  fxReveal: P.RevealPreview,
  fxParallax: P.ParallaxPreview,
  fxStack: P.StackPreview,
  fxHorizontal: P.HorizontalPreview,
  fxSmooth: P.SmoothPreview,
  fxLayers: P.LayersPreview,
  fxDraw: P.DrawPreview,
  fxMorph: P.MorphPreview,
  fxLottie: P.LottiePreview,
  fxRing: P.RingPreview,
  fxTilt: P.TiltPreview,
  fxCarousel: P.CarouselPreview,
  fxMagnetic: P.MagneticPreview,
  fxLayout: P.LayoutPreview,
  fxMarquee: P.MarqueePreview,
  fxSpring: P.SpringPreview,
  fxConfetti: P.ConfettiPreview,
  fxSpotlight: P.SpotlightPreview,
  fxAurora: P.AuroraPreview,
  fxBeam: P.BeamPreview,
  fxNeon: P.NeonPreview,
  fxNeural: C.NeuralPreview,
  fxGlowWave: C.GlowWavePreview,
  fxCircuit: C.CircuitPreview,
  fxNeuralFloat: C.NeuralFloatPreview,
  fxRising: C.RisingLinesPreview,
  fxFallingRays: C.FallingRaysPreview,
  fxAuroraBeam: C.AuroraBeamPreview,
  fxAxialBeam: C.AxialBeamPreview,
  fxStipple: C.StipplePreview,
  fxSwirl: C.SwirlPreview,
  fxWatercolor: C.WatercolorPreview,
  fxBars: C.GradientBarsPreview,
  fxAuroraBlur: C.AuroraBlurPreview,
  fxLoops: C.ColorLoopsPreview,
  fxFilaments: C.FilamentsPreview,
  fxVoxel: C.VoxelArcPreview,
  fxGalaxy: C.GalaxyPreview,
  fxStarGlobe: C.StarGlobePreview,
  fxTide: C.ParticleTidePreview,
  fxRisingStars: C.RisingStarsPreview,
  fxCanyon: C.CanyonPreview,
  fxAlbumRail: G.AlbumRailPreview,
  fxBendGallery: G.BendGalleryPreview,
  fxCircleGallery: G.CircleGalleryPreview,
  fxConcave: G.ConcaveCarouselPreview,
  fxConstellation: G.ConstellationPreview,
  fxRibbon: G.DepthRibbonPreview,
  fxDolly: G.DollyGalleryPreview,
  fxElasticReel: G.ElasticReelPreview,
  fxLenticular: G.LenticularPreview,
  fxTintCarousel: G.GradientCarouselPreview,
  fxMomentumRing: G.MomentumRingPreview,
  fxOrbitReel: G.OrbitReelPreview,
  fxParallaxCarousel: G.ParallaxCarouselPreview,
  fxPassage: G.PassagePreview,
  fxPrism: G.PrismCarouselPreview,
  fxRotatingCards: G.RotatingCardsPreview,
  fxSkewed: G.SkewedCarouselPreview,
  fxScrollBend: G.ScrollBendPreview,
  fxReels: G.ReelGalleryPreview,
  fxShutter: G.SpinShutterPreview,
  fxTiltedTiles: G.TiltedTilesPreview,
  fxTumble: G.TumbleCarouselPreview,
  fxTwist: G.TwistingGalleryPreview,
  fxCompare: I.CompareSliderPreview,
  fxEmber: I.EmberRevealPreview,
  fxParticleImage: I.ParticleImagePreview,
  fxPixelReveal: I.PixelRevealPreview,
  fxPixelSculpt: I.PixelSculptPreview,
  fxLiquidReveal: I.LiquidRevealPreview,
  fxScrollMask: I.ScrollMaskPreview,
  fxPortal: I.ScrollPortalPreview,
  fxTileReveal: I.TileRevealPreview,
  // The free React Bits components.
  fxRotate: RB.RotatePreview,
  fxShine: RB.ShinePreview,
  fxBlur: RB.BlurPreview,
  fxGradient: RB.GradientPreview,
  fxExpand: RB.ExpandPreview,
  fxBadge: RB.BadgePreview,
  fxGlare: RB.GlarePreview,
  fxDeck: RB.DeckPreview,
  fxWaves: RB.WavesPreview,
  fxDots: RB.DotsPreview,
};

/** Glass pieces: a polygon each, and where it flies to (x, y in %, turn in degrees). */
const SHARDS: { clip: string; x: number; y: number; r: number }[] = [
  { clip: "polygon(0 0, 46% 0, 38% 34%, 0 22%)", x: -60, y: -50, r: -40 },
  {
    clip: "polygon(46% 0, 100% 0, 100% 18%, 58% 40%, 38% 34%)",
    x: 50,
    y: -60,
    r: 35,
  },
  { clip: "polygon(0 22%, 38% 34%, 30% 62%, 0 70%)", x: -80, y: 10, r: -25 },
  { clip: "polygon(38% 34%, 58% 40%, 52% 58%, 30% 62%)", x: 5, y: 80, r: 60 },
  {
    clip: "polygon(58% 40%, 100% 18%, 100% 60%, 52% 58%)",
    x: 80,
    y: -5,
    r: 30,
  },
  { clip: "polygon(0 70%, 30% 62%, 44% 100%, 0 100%)", x: -50, y: 70, r: -50 },
  {
    clip: "polygon(30% 62%, 52% 58%, 70% 100%, 44% 100%)",
    x: -10,
    y: 90,
    r: 45,
  },
  {
    clip: "polygon(52% 58%, 100% 60%, 100% 100%, 70% 100%)",
    x: 60,
    y: 70,
    r: -35,
  },
];

function GlassPreview({ play }: { play: number }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setBroken(true), 700);
    return () => window.clearTimeout(t);
  }, [play]);
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f4f1ea]">
      <div className="absolute inset-0 grid place-content-center text-center">
        <div className="text-[11px] uppercase tracking-[0.2em] text-[#8a7f6a]">
          Welcome to
        </div>
        <div className="mt-1 text-[22px] font-semibold text-[#1d1b16]">
          Your company
        </div>
      </div>
      {SHARDS.map((s, i) => (
        <div
          key={i}
          aria-hidden
          className="absolute inset-0 bg-gradient-to-br from-[#1f2a37] via-[#344a5f] to-[#0f1720]"
          style={{
            clipPath: s.clip,
            transform: broken
              ? `translate(${s.x}%, ${s.y}%) rotate(${s.r}deg) scale(0.9)`
              : "none",
            opacity: broken ? 0 : 1,
            transition: broken
              ? `transform 900ms cubic-bezier(.2,.7,.3,1) ${i * 25}ms, opacity 700ms ease ${250 + i * 25}ms`
              : "none",
          }}
        >
          <div className="absolute inset-0 grid place-content-center text-center">
            <div className="text-[20px] font-semibold tracking-tight text-white">
              Break through
            </div>
          </div>
        </div>
      ))}
      {/* Crack lines that flash just before it breaks */}
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        style={{ opacity: broken ? 0 : 0.7, transition: "opacity 150ms" }}
      >
        <polyline
          points="46,0 38,34 30,62 44,100"
          fill="none"
          stroke="white"
          strokeWidth="0.4"
        />
        <polyline
          points="0,22 38,34 58,40 100,18"
          fill="none"
          stroke="white"
          strokeWidth="0.4"
        />
        <polyline
          points="0,70 30,62 52,58 100,60"
          fill="none"
          stroke="white"
          strokeWidth="0.4"
        />
        <polyline
          points="58,40 52,58 70,100"
          fill="none"
          stroke="white"
          strokeWidth="0.4"
        />
      </svg>
    </div>
  );
}

function ShipPreview({ play }: { play: number }) {
  const [go, setGo] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setGo(true), 60);
    return () => window.clearTimeout(t);
  }, [play]);
  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#dceefb] to-[#f5fbff]">
      <div
        className="absolute left-3 top-3 text-[11px] font-medium text-[#1b4b72]"
        style={{ opacity: go ? 1 : 0, transition: "opacity 600ms 1.6s" }}
      >
        Port Klang → Singapore → Jakarta
      </div>
      {/* Two wave layers drifting the other way */}
      <svg
        aria-hidden
        viewBox="0 0 400 60"
        preserveAspectRatio="none"
        className="absolute bottom-0 h-[42%] w-[200%]"
        style={{
          transform: go ? "translateX(-25%)" : "translateX(0)",
          transition: "transform 3.2s linear",
        }}
      >
        <path
          d="M0 20 Q25 8 50 20 T100 20 T150 20 T200 20 T250 20 T300 20 T350 20 T400 20 V60 H0Z"
          fill="#7cb8e4"
        />
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 400 60"
        preserveAspectRatio="none"
        className="absolute bottom-0 h-[30%] w-[200%]"
        style={{
          transform: go ? "translateX(-40%)" : "translateX(0)",
          transition: "transform 3.2s linear",
        }}
      >
        <path
          d="M0 22 Q25 12 50 22 T100 22 T150 22 T200 22 T250 22 T300 22 T350 22 T400 22 V60 H0Z"
          fill="#2f7fbf"
        />
      </svg>
      {/* The ship, bobbing as it sails across */}
      <div
        className="absolute bottom-[27%] left-0"
        style={{
          transform: go
            ? "translateX(calc(100cqw - 70px))"
            : "translateX(-80px)",
          transition: "transform 3.2s cubic-bezier(.45,.05,.4,1)",
        }}
      >
        <svg
          viewBox="0 0 64 40"
          width="64"
          height="40"
          aria-hidden
          className="fx-bob"
        >
          <rect x="22" y="6" width="8" height="12" fill="#e94f37" />
          <rect x="32" y="10" width="14" height="8" fill="#f2c14e" />
          <rect x="16" y="12" width="6" height="6" fill="#3d9970" />
          <path d="M4 18 H60 L52 32 H12 Z" fill="#1d3557" />
          <rect x="10" y="22" width="44" height="2" fill="#f1faee" />
        </svg>
      </div>
    </div>
  );
}

const STATS = [
  { to: 15, suffix: "+", label: "Years" },
  { to: 1200, suffix: "", label: "Clients" },
  { to: 98, suffix: "%", label: "On time" },
];

function CounterPreview({ play, reduced }: { play: number; reduced: boolean }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1600);
      setT(1 - Math.pow(1 - p, 3));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [play, reduced]);
  return (
    <div className="grid h-full w-full grid-cols-3 place-items-center bg-[#111827] px-3 text-center text-white">
      {STATS.map((s) => (
        <div key={s.label}>
          <div className="text-[24px] font-semibold tabular-nums tracking-tight">
            {Math.round(s.to * (reduced ? 1 : t)).toLocaleString("en-MY")}
            {s.suffix}
          </div>
          <div className="mt-0.5 text-[11px] uppercase tracking-wide text-white/60">
            {s.label}
          </div>
        </div>
      ))}
    </div>
  );
}

const GlassFx = () => <GlassPreview play={0} />;
const ShipFx = () => <ShipPreview play={0} />;
function CounterFx() {
  const reduced = P.useReducedMotion();
  return <CounterPreview play={0} reduced={reduced} />;
}
/** The live preview of any special effect, drawn for a 440px frame. Remount it to play it again. */
export const fxPreview = (id: string): ComponentType | undefined =>
  id === "fxGlass" ? GlassFx : id === "fxShip" ? ShipFx : id === "fxCounter" ? CounterFx : PREVIEWS[id];

/**
 * Special effects with a live preview. Not standard: ticking one adds it to the brief as quoted separately,
 * and the designer builds it on the real site in Stage 2.
 */
export function EffectsLibrary() {
  const brief = useBuilder((s) => s.brief);
  const pages = useBuilder((s) => s.pages);
  const setBrief = useBuilder((s) => s.setBrief);
  const picked = new Set(brief.addons ?? []);
  const reduced = P.useReducedMotion();
  const [cat, setCat] = useState<FxCategory | "All">("All");
  const [plays, setPlays] = useState<Record<string, number>>({});
  /** The effect whose preview is open: the one under the mouse, or the one tapped on a touch screen. */
  const [open, setOpen] = useState<string | null>(null);
  /** Open above the card when there is room on screen, otherwise below it. */
  const [below, setBelow] = useState(false);
  const show = (id: string, el?: HTMLElement | null) => {
    if (open === id) return;
    if (el) setBelow(el.getBoundingClientRect().top < 300);
    setOpen(id);
    setPlays((p) => ({ ...p, [id]: (p[id] ?? 0) + 1 }));
  };

  const toggle = (id: string) => {
    const next = new Set(picked);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setBrief({ addons: addons.filter((a) => next.has(a.id)).map((a) => a.id) });
  };
  const fx = brief.fxSections ?? {};
  /** A section has one special effect at most: ticking it here takes it off any other effect. */
  const toggleSection = (id: string) => (_pid: string, sid: string) => {
    const had = (fx[id] ?? []).includes(sid);
    const next = Object.fromEntries(
      Object.entries(fx).map(([k, v]) => [k, v.filter((x) => x !== sid)]),
    );
    next[id] = had
      ? (fx[id] ?? []).filter((x) => x !== sid)
      : [...(next[id] ?? []), sid];
    setBrief({ fxSections: next });
  };
  const shown = effects.filter((a) => cat === "All" || a.cat === cat);

  return (
    <section className="mt-10">
      <h2 className="text-[14px] font-semibold text-ink">
        Special effects library
      </h2>
      <p className="mt-0.5 text-[12.5px] text-muted">
        {effects.length} eye-catching effects our designer builds for your site,
        priced per section.{" "}
        <ByDevice
          mouse="Point at one to see it."
          touch="Tap the eye on one to see it."
        />{" "}
        Tick one, then choose its sections.
      </p>
      <div
        role="tablist"
        aria-label="Kinds of effect"
        className="mt-3 flex flex-wrap gap-1.5"
      >
        {(["All", ...FX_CATS] as const).map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cat === c}
            onClick={() => setCat(c)}
            className={cx(
              "h-8 rounded-full border px-3 text-[12.5px]",
              cat === c
                ? "border-[var(--studio-brand)] bg-[color-mix(in_srgb,var(--studio-brand)_10%,transparent)] font-medium text-ink"
                : "border-line bg-panel text-muted hover:text-ink",
            )}
          >
            {c === "All" ? "All" : CAT_LABEL[c]}{" "}
            <span className="tabular-nums opacity-70">
              {c === "All"
                ? effects.length
                : effects.filter((a) => a.cat === c).length}
            </span>
          </button>
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((a) => {
          const Preview = PREVIEWS[a.id];
          const on = picked.has(a.id);
          const n = plays[a.id] ?? 0;
          return (
            <li
              key={a.id}
              onMouseEnter={(e) => show(a.id, e.currentTarget)}
              onMouseLeave={() => setOpen((o) => (o === a.id ? null : o))}
              className={cx(
                "relative rounded-xl border bg-panel",
                on ? "border-[var(--studio-brand)]" : "border-line",
                open === a.id && "z-30",
              )}
            >
              {open === a.id ? (
                // The gap is padding, not margin, so the mouse can move into the preview without closing it.
                <div
                  className={cx(
                    "absolute left-1/2 z-30 w-[440px] max-w-[92vw] -translate-x-1/2",
                    below ? "top-full pt-2" : "bottom-full pb-2",
                  )}
                >
                  <div
                    data-fx={a.id}
                    className="relative aspect-[16/9] overflow-hidden rounded-xl border border-line shadow-[0_22px_50px_-18px_rgba(0,0,0,0.55)] [container-type:inline-size]"
                  >
                    {a.id === "fxGlass" ? (
                      <GlassPreview key={n} play={n} />
                    ) : a.id === "fxShip" ? (
                      <ShipPreview key={n} play={n} />
                    ) : a.id === "fxCounter" || !Preview ? (
                      <CounterPreview key={n} play={n} reduced={reduced} />
                    ) : (
                      <Preview key={n} />
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setPlays((p) => ({ ...p, [a.id]: (p[a.id] ?? 0) + 1 }))
                      }
                      className="absolute bottom-2 right-2 inline-flex h-7 items-center gap-1 rounded-full bg-black/55 px-2.5 text-[11.5px] font-medium text-white backdrop-blur hover:bg-black/70"
                    >
                      <ArrowClockwise size={12} weight="bold" /> Play again
                    </button>
                  </div>
                </div>
              ) : null}
              <div className="flex items-start gap-1">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggle(a.id)}
                  onFocus={(e) => show(a.id, e.currentTarget.closest("li"))}
                  className="flex min-w-0 flex-1 items-start gap-3 p-3 text-left"
                >
                  <span
                    className={cx(
                      "mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border",
                      on ? "border-transparent" : "border-line",
                    )}
                    style={on ? brandBtn : undefined}
                  >
                    {on ? <Check size={12} weight="bold" /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="text-[13.5px] font-medium text-ink">
                        {a.label}
                      </span>
                      <span className="shrink-0 text-[12px] text-muted">
                        {addonPrice(a)}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">
                      {a.text}
                    </span>
                  </span>
                </button>
                {/* Touch screens have no hover: a tap opens and closes the preview. */}
                <button
                  type="button"
                  aria-label={`${open === a.id ? "Hide" : "Show"} the preview of ${a.label}`}
                  aria-expanded={open === a.id}
                  onClick={(e) =>
                    open === a.id
                      ? setOpen(null)
                      : show(a.id, e.currentTarget.closest("li"))
                  }
                  className="m-2 grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-ink/5 hover:text-ink"
                >
                  <Eye size={16} />
                </button>
              </div>
              {on ? (
                <div className="border-t border-line px-3 pb-3 pt-2.5">
                  <div className="mb-2 text-[12.5px] font-medium text-ink">
                    Which sections?
                  </div>
                  <SectionChooser
                    pages={pages}
                    label={`Sections for ${a.label}`}
                    isOn={(sid) => (fx[a.id] ?? []).includes(sid)}
                    onToggle={toggleSection(a.id)}
                  />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
