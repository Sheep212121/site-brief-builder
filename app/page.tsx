import Link from "next/link";
import { ArrowRight, ChatsCircle, SquaresFour, PaperPlaneTilt, CheckCircle } from "@phosphor-icons/react/dist/ssr";
import { Logo } from "@/components/Logo";
import { LiveDemo } from "@/components/landing/LiveDemo";
import { OutputPreview } from "@/components/landing/OutputPreview";
import { Thumb } from "@/components/editor/fields";
import { sectionMeta } from "@/lib/sections-meta";

const cta =
  "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary px-6 text-[15px] font-medium text-primary-ink transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--primary)_86%,var(--app-bg))] active:scale-[0.97]";
const ghost =
  "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-line bg-panel px-6 text-[15px] font-medium transition-[border-color,transform] duration-150 hover:border-[color-mix(in_srgb,var(--app-text)_25%,transparent)] active:scale-[0.97]";

const flow = [
  {
    icon: ChatsCircle,
    label: "Describe",
    title: "Your client answers the questions you always ask",
    text: "Business, goal, audience, colours, fonts, corners, spacing, what content and photos they already have, and sites they like. Every pick updates a live style preview.",
  },
  {
    icon: SquaresFour,
    label: "Arrange",
    title: "They build each page from real sections",
    text: "Drag in a hero, services, pricing, FAQ or contact block. Choose each section's layout, title position, background and exact padding, then write their own text in place.",
  },
  {
    icon: PaperPlaneTilt,
    label: "Send",
    title: "You receive one pack, already approved",
    text: "A detailed AI prompt, an image of every page and a JSON spec, all generated from the same choices. The client ticks “this is the website I want” before it reaches you.",
  },
];

const faqs = [
  {
    q: "Does my client need an account?",
    a: "No. Everything runs in the browser and saves on their device, so they can close the tab and carry on later. Nothing is uploaded until they send you the pack.",
  },
  {
    q: "Which AI tools can use the prompt?",
    a: "Any of them. The prompt is plain text that describes pages, sections, layout, spacing in pixels, colours in hex and fonts by name, so it works in Claude, ChatGPT, v0, Lovable, Bolt or in a human developer's hands.",
  },
  {
    q: "What if the client changes their mind?",
    a: "They reopen the builder, adjust it and send again. Each approved pack carries a version number, so you always know which brief you are building from.",
  },
  {
    q: "Is it free to use?",
    a: "Yes. It is built only on open-source parts under MIT and similar licences, and it needs no paid services to run.",
  },
];

const library = ["Navbar", "Hero", "Features", "ImageText", "Gallery", "Stats", "Testimonials", "Pricing", "Team", "Faq", "Cta", "Contact", "Footer", "Logos"];

export default function Home() {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-[var(--app-bg)]">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-6 px-5 md:px-8">
          <Link href="/">
            <Logo />
          </Link>
          <nav className="ml-auto hidden items-center gap-6 text-sm text-muted md:flex">
            <a href="#how" className="transition-colors hover:text-ink">How it works</a>
            <a href="#output" className="transition-colors hover:text-ink">What you get</a>
            <a href="#faq" className="transition-colors hover:text-ink">FAQ</a>
          </nav>
          <Link href="/build" className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-[13px] font-medium text-primary-ink transition-transform active:scale-[0.97] md:ml-0">
            Start a brief <ArrowRight size={14} weight="bold" />
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 pb-20 pt-14 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:pt-20">
          <div className="flex flex-col items-start gap-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-[12px] font-medium text-muted">
              <span className="size-1.5 rounded-full bg-accent" /> For web designers and their clients
            </span>
            <h1 className="max-w-[14ch] text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.035em] md:text-6xl xl:text-[4.25rem]">
              Clients design the brief. You get the prompt and the picture.
            </h1>
            <p className="max-w-[44ch] text-lg leading-relaxed text-muted">
              Explore palettes, shortlist up to three visual styles, compose and drag sections in Canva Free Canvas, then export a design brief, AI prompt, and Elementor JSON.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/build" className={cta}>
                Start in Style Studio <ArrowRight size={16} weight="bold" />
              </Link>
              <a href="#output" className={ghost}>
                See what you receive
              </a>
            </div>
            <ul className="mt-2 grid gap-2.5 text-[14px] text-muted sm:grid-cols-2">
              {["6 visual styles compared side by side", "29 palettes + 24 font pairings", "24 sections + Canva Free Canvas", "Brief, AI Prompt & Elementor JSON"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <CheckCircle size={17} weight="fill" className="shrink-0 text-accent" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="min-w-0">
            <LiveDemo />
          </div>
        </section>

        {/* Problem */}
        <section className="border-y border-line bg-panel">
          <div className="mx-auto grid max-w-[1280px] gap-8 px-5 py-16 md:grid-cols-[1fr_1.4fr] md:px-8 md:py-20">
            <h2 className="max-w-[16ch] text-3xl font-semibold leading-tight tracking-tight md:text-4xl">Stop guessing what &ldquo;make it pop&rdquo; means.</h2>
            <div className="grid gap-6 sm:grid-cols-3">
              {[
                ["Layout", "Which hero, how many columns, where the title sits. Picked from thumbnails, not described in a voice note."],
                ["Spacing", "Compact, comfortable, airy or exact pixels for every section, so “more breathing room” becomes a number."],
                ["Sign-off", "The client approves the picture before you start, and later changes arrive as a new version."],
              ].map(([n, t]) => (
                <div key={n} className="border-t border-line pt-4">
                  <div className="text-lg font-semibold tracking-tight text-accent">{n}</div>
                  <p className="mt-2 text-[14px] leading-relaxed text-muted">{t}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="mx-auto max-w-[1280px] scroll-mt-20 px-5 py-20 md:px-8 md:py-28">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="max-w-[14ch] text-3xl font-semibold leading-tight tracking-tight md:text-5xl">From a chat full of screenshots to one clear brief.</h2>
              <p className="mt-5 max-w-[40ch] text-muted">Send your client one link. They do the deciding, in plain language, with a live picture of the result.</p>
            </div>
            <ol className="flex flex-col">
              {flow.map(({ icon: Icon, label, title, text }) => (
                <li key={label} className="grid gap-4 border-t border-line py-8 first:border-t-0 first:pt-0 sm:grid-cols-[150px_1fr]">
                  <div className="flex items-center gap-2.5 self-start text-sm font-medium text-accent">
                    <span className="grid size-9 place-items-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_10%,transparent)]">
                      <Icon size={18} weight="duotone" />
                    </span>
                    {label}
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
                    <p className="mt-2 max-w-[56ch] leading-relaxed text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Section library */}
        <section className="border-y border-line bg-panel">
          <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-24">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="max-w-[18ch] text-3xl font-semibold leading-tight tracking-tight md:text-4xl">Every section a small-business site needs.</h2>
              <p className="max-w-[40ch] text-muted">Each one comes in several layouts. Clients see a thumbnail, you get the exact words in the prompt.</p>
            </div>
            <div className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-7">
              {library.map((type) => {
                const m = sectionMeta[type];
                return (
                  <div key={type} className="rounded-2xl border border-line bg-[var(--app-bg)] p-2.5 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[color-mix(in_srgb,var(--accent)_40%,transparent)]">
                    <Thumb rects={m.variants[0].thumb} className="border border-line" />
                    <div className="mt-2.5 px-0.5 text-[13px] font-medium">{m.label}</div>
                    <div className="px-0.5 text-[12px] text-muted">{m.variants.length} layouts</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Output */}
        <section id="output" className="mx-auto max-w-[1280px] scroll-mt-20 px-5 py-20 md:px-8 md:py-28">
          <div className="mb-12 grid gap-4 md:grid-cols-2 md:items-end">
            <h2 className="max-w-[16ch] text-3xl font-semibold leading-tight tracking-tight md:text-5xl">What lands in your inbox.</h2>
            <p className="max-w-[46ch] text-muted md:justify-self-end">
              A real pack for a sample bakery, generated by the same code your clients use. Paste the prompt into your AI tool, then check the result against the image.
            </p>
          </div>
          <OutputPreview />
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 border-t border-line">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-20 md:px-8 md:py-24 lg:grid-cols-[0.8fr_1.2fr]">
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Questions</h2>
            <div className="divide-y divide-line border-y border-line">
              {faqs.map((f) => (
                <details key={f.q} className="group py-1">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-[17px] font-medium [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden className="relative size-4 shrink-0 text-muted">
                      <span className="absolute left-0 top-1/2 h-px w-4 bg-current" />
                      <span className="absolute left-1/2 top-0 h-4 w-px bg-current transition-transform duration-200 group-open:rotate-90 group-open:opacity-0" />
                    </span>
                  </summary>
                  <p className="max-w-[62ch] pb-5 leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-5 pb-20 md:px-8">
          <div className="relative mx-auto max-w-[1280px] overflow-hidden rounded-2xl bg-primary px-6 py-16 text-primary-ink md:px-14 md:py-20">
            <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 className="max-w-[18ch] text-3xl font-semibold leading-tight tracking-tight md:text-5xl">Send your next client one link.</h2>
                <p className="mt-4 max-w-[44ch] text-[color-mix(in_srgb,var(--primary-ink)_75%,transparent)]">Try it yourself first. A full brief takes about ten minutes.</p>
              </div>
              <Link href="/build" className="inline-flex h-12 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[var(--primary-ink)] px-6 text-[15px] font-medium text-primary transition-transform duration-150 active:scale-[0.97]">
                Start your brief <ArrowRight size={16} weight="bold" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 py-8 text-[13px] text-muted md:px-8">
          <Logo />
          <span>Built with Next.js, Puck and Tailwind. Free and open source.</span>
        </div>
      </footer>
    </div>
  );
}
