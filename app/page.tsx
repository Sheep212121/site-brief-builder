import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { Logo, STUDIO_NAME } from "@/components/Logo";
import { ExampleSites, HeroExample } from "@/components/landing/ExampleSites";
import { WhatsAppHelp } from "@/components/WhatsAppHelp";
import { extras, packages, rm } from "@/lib/pricing";

/** The year in the footer, baked in from next.config.ts so both cacheComponents and static export work. */
const COPYRIGHT_YEAR = process.env.NEXT_PUBLIC_BUILD_YEAR ?? "2026";

const cta =
  "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary px-6 text-[15px] font-medium text-primary-ink transition-[background-color,transform] duration-150 hover:bg-[color-mix(in_srgb,var(--primary)_86%,var(--app-text))] active:scale-[0.98]";
const ghost =
  "inline-flex h-12 items-center justify-center whitespace-nowrap rounded-lg border border-line bg-panel px-6 text-[15px] font-medium transition-[border-color,transform] duration-150 hover:border-ink/30 active:scale-[0.98]";
const h2 = "text-[28px] font-semibold leading-tight tracking-tight md:text-[38px]";

const flow = [
  {
    title: "Your business",
    text: "Pick your kind of business and what the website should do for you.",
  },
  {
    title: "Your pages",
    text: "We tick the pages and sections most businesses like yours need. Add or remove any of them.",
  },
  {
    title: "Your look",
    text: "See your own pages in three designs. Then choose the design and animation you prefer for any section.",
  },
  {
    title: "Price and send",
    text: "Read the full price list and send the plan to our designer on WhatsApp.",
  },
];

const list = [packages.landing, packages.business, packages.enhanced];
const goodFor: Record<string, string> = {
  landing: "One offer, one event or a small business that needs a single page.",
  business: "Most companies: Home, About, Services, Contact and one more.",
  enhanced: "Companies with several services, branches or a lot to show.",
};
const rows: { label: string; value: (p: (typeof list)[number]) => string }[] = [
  { label: "Pages", value: (p) => (p.pages === 1 ? "1" : `Up to ${p.pages}`) },
  { label: "Content sections", value: (p) => `Up to ${p.sections}` },
  { label: "Working days", value: (p) => p.timeline.replace(" working days", "") },
];
const revisions: Record<string, string> = { landing: "1 round", business: "Up to 2 rounds", enhanced: "Up to 3 rounds" };

const faqs = [
  {
    q: "Do I pay anything to plan?",
    a: "No. Choosing pages, trying designs and checking the price are free. You pay only after we confirm the scope together.",
  },
  {
    q: "How long does the website take?",
    a: "Starter takes 5 to 10 working days, Business 10 to 15 and Professional 15 to 25, counted from the day work officially starts.",
  },
  {
    q: "Can my boss or partner see the plan?",
    a: "Yes. Press Share draft at the top of the planner to copy a link. They can look at it or keep editing on their own device.",
  },
  {
    q: "What is included after the design?",
    a: "Every website works on phones, tablets and computers. You get 1 to 3 rounds of changes and a 7-day warranty on technical defects.",
  },
  {
    q: "What if I would rather talk to someone?",
    a: "Press WhatsApp us, tell us about your business, and we will go through it with you.",
  },
];

export default function Home() {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-[var(--app-bg)]">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-5 md:px-8">
          <Link href="/">
            <Logo />
          </Link>
          <nav aria-label="Main" className="ml-auto hidden items-center gap-7 text-[14px] text-muted md:flex">
            <a href="#how" className="transition-colors hover:text-ink">How it works</a>
            <a href="#packages" className="transition-colors hover:text-ink">Packages</a>
            <a href="#faq" className="transition-colors hover:text-ink">FAQ</a>
          </nav>
          <Link href="/build" className="inline-flex h-10 items-center whitespace-nowrap rounded-lg bg-primary px-4 text-[14px] font-medium text-primary-ink transition-transform duration-150 active:scale-[0.98]">
            Start planning
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid max-w-[1280px] grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 pb-20 pt-12 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:pb-24 lg:pt-14">
          <div>
            <h1 className="text-[38px] font-semibold leading-[1.08] tracking-tight md:text-[52px]">Plan your business website. See your price.</h1>
            <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-muted">
              Choose your pages and a design, then send the plan to our designer on WhatsApp.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/build" className={cta}>
                Start planning <ArrowRight size={16} />
              </Link>
              <a href="#packages" className={ghost}>
                View packages
              </a>
            </div>
          </div>
          <HeroExample />
        </section>

        <section id="how" className="scroll-mt-16 border-t border-line bg-panel">
          <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
            <h2 className={h2}>How it works</h2>
            <p className="mt-3 max-w-[56ch] text-[16px] text-muted">Four short screens. Your answers are saved on your device, so you can stop and come back.</p>
            <ol className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {flow.map((f) => (
                <li key={f.title}>
                  <h3 className="text-[18px] font-semibold tracking-tight">{f.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{f.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-t border-line">
          <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
            <h2 className={h2}>See what you would start with</h2>
            <p className="mb-10 mt-3 max-w-[62ch] text-[16px] text-muted">
              These pages were made with the planner. The businesses are examples, and the text and photos are samples until you add your own.
            </p>
            <ExampleSites />
          </div>
        </section>

        <section id="packages" className="scroll-mt-16 border-t border-line bg-panel">
          <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
            <h2 className={h2}>Packages</h2>
            <p className="mt-3 max-w-[62ch] text-[16px] text-muted">
              The planner suggests the package that fits your pages, and you can change it. The menu bar and footer are not counted as sections.
            </p>

            {/* Computers: one table. */}
            <table className="mt-10 hidden w-full table-fixed border-collapse text-left md:table">
              <thead>
                <tr className="align-top">
                  <td className="w-[17%]" />
                  {list.map((p) => (
                    <th key={p.id} scope="col" className="pb-7 pr-8 font-normal">
                      <span className="block text-[16px] font-medium">{p.label}</span>
                      <span className="mt-1 block text-[32px] font-semibold tabular-nums tracking-tight">{p.price === null ? "To confirm" : rm(p.price)}</span>
                      <span className="mt-2 block max-w-[34ch] text-[14.5px] leading-relaxed text-muted">{goodFor[p.id]}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="border-t border-line text-[15px]">
                {rows.map((r, n) => (
                  <tr key={r.label}>
                    <th scope="row" className={`py-2 font-normal text-muted ${n === 0 ? "pt-6" : ""}`}>{r.label}</th>
                    {list.map((p) => (
                      <td key={p.id} className={`py-2 tabular-nums ${n === 0 ? "pt-6" : ""}`}>{r.value(p)}</td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row" className="py-2 font-normal text-muted">Changes included</th>
                  {list.map((p) => (
                    <td key={p.id} className="py-2">{revisions[p.id]}</td>
                  ))}
                </tr>
              </tbody>
            </table>

            {/* Phones: the same facts, one package after another. */}
            <div className="mt-8 divide-y divide-line md:hidden">
              {list.map((p) => (
                <div key={p.id} className="py-6 first:pt-0">
                  <h3 className="text-[16px] font-medium">{p.label}</h3>
                  <div className="mt-0.5 text-[28px] font-semibold tabular-nums tracking-tight">{p.price === null ? "To confirm" : rm(p.price)}</div>
                  <p className="mt-1 text-[14.5px] leading-relaxed text-muted">{goodFor[p.id]}</p>
                  <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-6 gap-y-1.5 text-[14.5px]">
                    {rows.map((r) => (
                      <div key={r.label} className="contents">
                        <dt className="text-muted">{r.label}</dt>
                        <dd className="text-right tabular-nums">{r.value(p)}</dd>
                      </div>
                    ))}
                    <dt className="text-muted">Changes included</dt>
                    <dd className="text-right">{revisions[p.id]}</dd>
                  </dl>
                </div>
              ))}
            </div>

            <p className="mt-8 max-w-[62ch] text-[15px] leading-relaxed text-muted">
              Need more? An extra page is {rm(extras.page)} and an extra section is {rm(extras.section)}. Features such as online booking are priced in the planner before you send anything.
            </p>
          </div>
        </section>

        <section id="faq" className="scroll-mt-16 border-t border-line">
          <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
            <h2 className={h2}>Common questions</h2>
            <dl className="mt-10 gap-x-16 md:columns-2">
              {faqs.map((f) => (
                <div key={f.q} className="mb-9 break-inside-avoid">
                  <dt className="text-[17px] font-medium">{f.q}</dt>
                  <dd className="mt-2 max-w-[60ch] text-[15.5px] leading-relaxed text-muted">{f.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="border-t border-line bg-panel">
          <div className="mx-auto flex max-w-[1280px] flex-col items-start gap-6 px-5 py-14 md:flex-row md:items-center md:justify-between md:px-8 md:py-16">
            <h2 className={h2}>Plan it now, pay nothing yet</h2>
            <Link href="/build" className={cta}>
              Start planning <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 pb-20 pt-8 text-[13px] text-muted md:px-8 md:pb-8 md:pr-44">
          <Logo />
          <span>© {COPYRIGHT_YEAR} {STUDIO_NAME}. Custom business websites in Malaysia.</span>
          <Link href="/privacy" className="transition-colors hover:text-ink">Privacy policy</Link>
        </div>
      </footer>
      <WhatsAppHelp variant="float" />
    </div>
  );
}
