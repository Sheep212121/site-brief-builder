import type { Metadata } from "next";
import Link from "next/link";
import { Logo, STUDIO_NAME } from "@/components/Logo";
import { DESIGNER_EMAIL, DESIGNER_WHATSAPP } from "@/lib/pricing";

export const metadata: Metadata = {
  title: `Privacy policy | ${STUDIO_NAME}`,
  description: `What ${STUDIO_NAME} collects when you plan a website with us, and how to have it deleted.`,
};

const link = "underline underline-offset-2 hover:text-ink";

const parts: { title: string; items: string[] }[] = [
  {
    title: "What we collect",
    items: [
      "Your name and WhatsApp number, if you leave them so we can contact you.",
      "Your order: company name, contact details, notes, chosen package, price and website design.",
      "When you sign in with Google: your name, email address and profile photo. We save only your name and email. We never see your password, and we can't read your emails.",
    ],
  },
  {
    title: "How we use it",
    items: [
      "To contact you about your website, prepare your quote and build what you ordered.",
      "To check that the email address on an order is real.",
      "We don't sell your details or use them for other companies' advertising.",
    ],
  },
  {
    title: "Where it is kept",
    items: [
      "Your contact details and order are saved in our private Google Sheet. If you send the order by WhatsApp or email, it is there too.",
      "Your design is saved in your own browser while you work. Clearing your browser data removes it.",
    ],
  },
];

export default function Privacy() {
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center px-5 md:px-8">
          <Link href="/">
            <Logo />
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[720px] flex-1 px-5 py-14 md:px-8">
        <h1 className="text-4xl font-semibold tracking-[-0.03em]">Privacy policy</h1>
        <p className="mt-3 text-[13px] text-muted">Last updated 23 December 2026</p>
        <p className="mt-6 leading-relaxed text-muted">
          This explains what {STUDIO_NAME} collects when you plan or order a website here, and what you can ask us to do with it.
        </p>
        {parts.map((p) => (
          <section key={p.title} className="mt-9">
            <h2 className="text-lg font-semibold">{p.title}</h2>
            <ul className="mt-3 flex list-disc flex-col gap-2 pl-5 leading-relaxed text-muted">
              {p.items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </section>
        ))}
        <section className="mt-9">
          <h2 className="text-lg font-semibold">See, correct or delete your details</h2>
          <p className="mt-3 leading-relaxed text-muted">
            Ask us at any time and we will show, correct or delete what we hold about you.
            {DESIGNER_WHATSAPP ? (
              <>
                {" "}WhatsApp us at{" "}
                <a className={link} href={`https://wa.me/${DESIGNER_WHATSAPP}`}>
                  +{DESIGNER_WHATSAPP}
                </a>
                .
              </>
            ) : null}
            {DESIGNER_EMAIL ? (
              <>
                {" "}Email us at{" "}
                <a className={link} href={`mailto:${DESIGNER_EMAIL}`}>
                  {DESIGNER_EMAIL}
                </a>
                .
              </>
            ) : null}{" "}
            You can also remove this site from your Google Account under{" "}
            <a className={link} href="https://myaccount.google.com/connections">
              third-party connections
            </a>
            .
          </p>
        </section>
      </main>
    </div>
  );
}
