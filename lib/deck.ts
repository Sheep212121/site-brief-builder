// Reads a company deck (.pptx or text-based .pdf) in the browser and turns it into a first brief:
// name, what the business is, pages and sections, and an accent colour. Rules only, no AI:
// the client still checks everything in the normal "Open" dialog before it replaces anything.

export type Slide = { title: string; lines: string[] };
export type Deck = { slides: Slide[]; accent: string | null; bg: string | null };

// PDF fonts often give rare "radical" forms that NFKC leaves alone; these are the ones seen in real decks.
const RADICALS: Record<string, string> = { "⻛": "风", "⻝": "食", "⻓": "长", "⻚": "页", "⻢": "马", "⻔": "门", "⻄": "西", "⻘": "青", "⻩": "黄", "⻬": "齐", "⻜": "飞", "⻅": "见", "⻆": "角", "⻋": "车", "⻌": "辶", "⻏": "阝", "⻖": "阝", "⻤": "鬼", "⻨": "麦", "⻙": "韦", "⻊": "足", "⻥": "鱼", "⻦": "鸟", "⻰": "龙", "⻳": "龟", "⻮": "齿", "戶": "户" };
const CJK = "\u2e80-\u2fdf\u3400-\u9fff\uff00-\uffef\u3000-\u303f";
const clean = (s: string) => {
  let t = s.replace(/[\u2e80-\u2fdf\uf900-\ufaff]/g, (ch) => RADICALS[ch] ?? ch.normalize("NFKC")).replace(/戶/g, "户").replace(/\s+/g, " ").trim();
  t = t.replace(new RegExp("([" + CJK + "]) (?=[" + CJK + "])", "g"), "$1"); // spaces between Chinese characters
  t = t.replace(new RegExp("([" + CJK + "]) (?=[A-Za-z0-9(])|([A-Za-z0-9)]) (?=[" + CJK + "])", "g"), (_m, a, b) => a ?? b); // between Chinese and Latin
  t = t.replace(/([(（]) /g, "$1").replace(/ ([)）])/g, "$1").replace(/ ([,，、。:：;；])/g, "$1");
  // Text drawn several times (shadows, outlines) comes out as "X X X": keep one.
  const m = t.match(/^(.{2,}?)(?: \1)+$/);
  return m ? m[1] : t;
};

/* ---------- reading the file ---------- */

const unxml = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

async function readPptx(file: File): Promise<Deck> {
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(file);
  const names = Object.keys(zip.files)
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => Number(a.match(/\d+/g)!.pop()) - Number(b.match(/\d+/g)!.pop()));
  const slides: Slide[] = [];
  for (const n of names) {
    const xml = await zip.files[n].async("string");
    let title = "";
    const lines: string[] = [];
    for (const sp of xml.match(/<p:sp>[\s\S]*?<\/p:sp>/g) ?? []) {
      const isTitle = /<p:ph[^>]*type="(title|ctrTitle)"/.test(sp);
      for (const p of sp.match(/<a:p>[\s\S]*?<\/a:p>/g) ?? []) {
        const t = clean(unxml((p.match(/<a:t>([\s\S]*?)<\/a:t>/g) ?? []).map((x) => x.replace(/<\/?a:t>/g, "")).join("")));
        if (!t) continue;
        if (isTitle && !title) title = t;
        else lines.push(t);
      }
    }
    if (!title && lines.length) title = lines.shift()!;
    if (title || lines.length) slides.push({ title, lines });
  }
  let accent: string | null = null;
  const theme = zip.file("ppt/theme/theme1.xml");
  if (theme) {
    const x = await theme.async("string");
    accent = "#" + (x.match(/<a:accent1>\s*<a:srgbClr val="([0-9A-Fa-f]{6})"/)?.[1] ?? "").toUpperCase();
    if (accent === "#") accent = null;
  }
  return { slides, accent, bg: null };
}

/** The most common strongly coloured pixel on a rendered page: the deck's brand colour. */
function dominantColour(canvas: HTMLCanvasElement): string | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const bins = new Map<string, number>();
  for (let i = 0; i < data.length; i += 16) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx - mn < 40 || mx < 50) continue; // greys, white and near-black are not a brand colour
    const k = [r, g, b].map((v) => Math.round(v / 32) * 32).join(",");
    bins.set(k, (bins.get(k) ?? 0) + 1);
  }
  const top = [...bins.entries()].sort((a, b) => b[1] - a[1])[0];
  if (!top) return null;
  return "#" + top[0].split(",").map((v) => Math.min(255, Number(v)).toString(16).padStart(2, "0")).join("").toUpperCase();
}

async function readPdf(file: File): Promise<Deck> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const slides: Slide[] = [];
  let accent: string | null = null;
  for (let n = 1; n <= Math.min(doc.numPages, 60); n++) {
    const page = await doc.getPage(n);
    const content = await page.getTextContent();
    // Group text pieces into lines by their vertical position.
    const rows: { y: number; size: number; parts: { x: number; s: string }[] }[] = [];
    const seen: { s: string; x: number; y: number }[] = [];
    for (const it of content.items as { str?: string; transform?: number[]; height?: number }[]) {
      if (!it.str || !it.str.trim() || !it.transform) continue;
      const y = it.transform[5];
      const size = it.height || Math.abs(it.transform[3]) || 10;
      // Shadows and outlines draw the same text again a hair away: keep the first.
      if (seen.some((o) => o.s === it.str && Math.abs(o.x - it.transform![4]) < size * 0.4 && Math.abs(o.y - y) < size * 0.4)) continue;
      seen.push({ s: it.str, x: it.transform[4], y });
      let row = rows.find((r) => Math.abs(r.y - y) < size * 0.4);
      if (!row) rows.push((row = { y, size, parts: [] }));
      row.size = Math.max(row.size, size);
      row.parts.push({ x: it.transform[4], s: it.str });
    }
    rows.sort((a, b) => b.y - a.y);
    const texts = rows.map((r) => ({ size: r.size, t: clean(r.parts.sort((a, b) => a.x - b.x).map((p) => p.s).join(" ")) })).filter((r) => r.t);
    if (texts.length) {
      const big = texts.reduce((m, r) => (r.size > m.size ? r : m), texts[0]);
      // A title that wraps onto a second line is the same size right next to it: join the two.
      const bi = texts.indexOf(big);
      let lo = bi, hi = bi;
      while (lo > 0 && Math.abs(texts[lo - 1].size - big.size) < big.size * 0.08) lo--;
      while (hi < texts.length - 1 && Math.abs(texts[hi + 1].size - big.size) < big.size * 0.08) hi++;
      const titleRows = texts.slice(lo, hi + 1);
      const join = (a: string, b: string) => (/[A-Za-z0-9]$/.test(a) && /^[A-Za-z0-9]/.test(b) ? a + " " + b : a + b);
      slides.push({ title: titleRows.map((r) => r.t).reduce(join), lines: texts.filter((r) => !titleRows.includes(r)).map((r) => r.t) });
    }
    if (n === 1) {
      try {
        const vp = page.getViewport({ scale: 0.35 });
        const canvas = document.createElement("canvas");
        canvas.width = vp.width;
        canvas.height = vp.height;
        await page.render({ canvasContext: canvas.getContext("2d")!, viewport: vp, canvas }).promise;
        accent = dominantColour(canvas);
      } catch {
        /* colour is a bonus; the text is what matters */
      }
    }
  }
  return { slides, accent, bg: null };
}

export async function readDeck(file: File): Promise<Deck> {
  const deck = /\.pptx$/i.test(file.name) ? await readPptx(file) : /\.pdf$/i.test(file.name) ? await readPdf(file) : null;
  if (!deck) throw new Error("Choose a .pptx or .pdf deck. For .ppt or Keynote, export it as PDF first.");
  if (!deck.slides.length) throw new Error("No text was found in this deck. It may be made of pictures only; export it from the original file, or fill the brief by hand.");
  return deck;
}

/* ---------- turning slides into a brief ---------- */

type Kind = "about" | "mission" | "products" | "services" | "portfolio" | "careers" | "pricing" | "faq" | "contact" | "team" | "milestones" | "stats";
const rules: [Kind, RegExp][] = [
  ["contact", /contact|get in touch|reach us|address|联系|地址/i],
  ["faq", /\bfaq\b|questions|常见问题/i],
  ["pricing", /pricing|price list|packages|plans|报价|价格/i],
  ["careers", /career|join us|hiring|招聘/i],
  ["team", /\bteam\b|leadership|management|our people|团队|管理层/i],
  ["milestones", /history|milestone|timeline|journey|since \d{4}|发展历程|历史/i],
  ["mission", /mission|vision|values|使命|愿景|价值观/i],
  ["portfolio", /project|case stud|portfolio|clients|fleet|reference|案例|项目|客户|业绩/i],
  ["products", /product|catalog|range|equipment|产品|设备/i],
  ["services", /service|solution|what we do|capabilit|business scope|业务|服务|解决方案/i],
  ["stats", /figures|numbers|at a glance|by the numbers|数据|规模/i],
  ["about", /about|company|profile|who we are|overview|introduction|公司简介|关于|简介/i],
];
const classify = (s: Slide): Kind | null => {
  const head = s.title;
  for (const [k, re] of rules) if (re.test(head)) return k;
  return null;
};

const businessRules: [string, RegExp][] = [
  ["restaurant", /restaurant|cafe|menu|dining|餐/i],
  ["health", /clinic|health|medical|wellness|dental|医/i],
  ["education", /school|academy|course|training|education|培训|教育/i],
  ["property", /property|real estate|architect|interior|construction|房产|建筑/i],
  ["tech", /software|saas|platform|digital|\bapp\b|\bAI\b|technology|科技|软件/i],
  ["agency", /agency|branding|marketing|creative studio|广告|营销/i],
  ["retail", /retail|shop|store|ecommerce|零售|商店/i],
  ["events", /event|wedding|exhibition|展会|活动/i],
  ["nonprofit", /non-?profit|charity|foundation|ngo|基金会|公益/i],
  ["portfolio", /photograph|portfolio|designer|摄影/i],
  ["services", /service|consult|logistics|shipping|marine|maritime|engineering|trading|solutions|服务|物流|航运|贸易|咨询/i],
];

/** Dark enough to read white text on. */
const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) < 150;
};

export function deckToSpec(deck: Deck, fileName: string) {
  const { slides } = deck;
  const first = slides[0];
  const all = slides.map((s) => `${s.title} ${s.lines.join(" ")}`).join("\n");
  const siteName = (first.title.length <= 60 ? first.title : fileName.replace(/\.[^.]+$/, "")).replace(/\s*(company )?(deck|profile|presentation)\s*$/i, "").trim() || fileName.replace(/\.[^.]+$/, "");

  const byKind = new Map<Kind, Slide>();
  slides.slice(1).forEach((s) => {
    const k = classify(s);
    if (k && !byKind.has(k)) byKind.set(k, s);
  });
  const about = byKind.get("about");
  const sentence = (s?: Slide) => clean([...(s?.lines ?? [])].find((l) => l.length > 30 || (/[\u4e00-\u9fff]/.test(l) && l.length >= 12)) ?? "").slice(0, 180);
  const description = sentence(about) || sentence(first) || sentence(slides[1]) || "";
  const titleList = slides.slice(1).map((s) => clean(s.title));
  const headline = (first.lines.find((l) => l.length > 6 && l.length < 70 && !titleList.some((t) => t.includes(clean(l)) || clean(l).includes(t))) ?? first.lines.slice(0, 3).join(" · ")).slice(0, 70);
  const businessType = businessRules.find(([, re]) => re.test(all))?.[0] ?? "other";
  const goal = byKind.has("pricing") || /book|reserve|预订/i.test(all) ? "bookings" : byKind.has("products") && /buy|shop|order/i.test(all) ? "sales" : "leads";

  const sec = (type: string, from?: Slide, extra: Record<string, unknown> = {}) => ({
    type,
    ...(from?.title ? { heading: from.title.slice(0, 80) } : {}),
    ...extra,
  });
  const nav = { type: "Navbar" };
  const foot = { type: "Footer" };
  const body = (s?: Slide) => (s ? { body: s.lines.join(" ").slice(0, 400) } : {});

  type Sec = { type: string; [k: string]: unknown };
  const pages: { name: string; sections: Sec[] }[] = [
    {
      name: "Home",
      sections: [
        nav,
        { type: "Hero", heading: headline || siteName, ...(description ? { subheading: description } : {}) },
        sec("Features", byKind.get("services") ?? byKind.get("products")),
        ...(about ? [sec("ImageText", about, body(about))] : []),
        ...(byKind.has("stats") ? [sec("Stats", byKind.get("stats"))] : []),
        ...(byKind.has("portfolio") ? [sec("Logos")] : []),
        { type: "Cta" },
        foot,
      ],
    },
  ];
  const addPage = (name: string, k: Kind, sections: Sec[]) => {
    if (byKind.has(k)) pages.push({ name, sections: [nav, ...sections, foot] });
  };
  addPage("About us", "about", [{ type: "Hero", heading: "About us" }, sec("ImageText", about, body(about)), ...(byKind.has("milestones") ? [sec("Milestones", byKind.get("milestones"))] : []), ...(byKind.has("team") ? [sec("Team", byKind.get("team"))] : [])]);
  if (!byKind.has("about") && (byKind.has("mission") || byKind.has("team") || byKind.has("milestones")))
    pages.push({ name: "About us", sections: [nav, { type: "Hero", heading: "About us" }, ...(byKind.has("mission") ? [sec("Values", byKind.get("mission"))] : []), ...(byKind.has("milestones") ? [sec("Milestones", byKind.get("milestones"))] : []), ...(byKind.has("team") ? [sec("Team", byKind.get("team"))] : []), foot] });
  addPage("Services", "services", [{ type: "Hero", heading: byKind.get("services")?.title ?? "Services" }, sec("Features", byKind.get("services")), { type: "Process" }]);
  addPage("Products", "products", [{ type: "Hero", heading: byKind.get("products")?.title ?? "Products" }, sec("Products", byKind.get("products"))]);
  addPage("Projects", "portfolio", [{ type: "Hero", heading: byKind.get("portfolio")?.title ?? "Projects" }, sec("Portfolio", byKind.get("portfolio"))]);
  addPage("Pricing", "pricing", [sec("Pricing", byKind.get("pricing")), { type: "Faq" }]);
  addPage("FAQ", "faq", [sec("Faq", byKind.get("faq"))]);
  addPage("Careers", "careers", [{ type: "Hero", heading: "Careers" }, sec("ImageText", byKind.get("careers"), body(byKind.get("careers")))]);
  pages.push({ name: "Contact us", sections: [nav, sec("Contact", byKind.get("contact")), foot] });

  const sitePages = ["about", "services", "pricing", "gallery", "contact"].filter((k) =>
    k === "contact" || (k === "about" && pages.some((p) => p.name === "About us")) || (k === "services" && byKind.has("services")) || (k === "pricing" && byKind.has("pricing")) || (k === "gallery" && byKind.has("portfolio")),
  );

  const brief: Record<string, unknown> = {
    siteKind: "basic",
    package: "business",
    siteName,
    businessType,
    description,
    headline,
    goal,
    mood: /luxur|premium|elegant|high-end/i.test(all) ? "elegant" : /innovat|creative|bold|dynamic/i.test(all) ? "bold" : /friendly|family|caring/i.test(all) ? "friendly" : "corporate",
    sitePages,
    hasContent: "partial",
    hasImages: "partial",
  };
  if (deck.accent) {
    brief.palette = "custom";
    brief.customAccent = deck.accent;
    brief.customBg = isDark(deck.accent) ? "#F8F7F4" : "#FFFFFF";
    brief.customText = "#1A1A1A";
  }
  const email = all.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)?.[0];
  const phone = all.match(/\+?\d[\d\s().-]{7,}\d/)?.[0];
  if (email) brief.contactEmail = email;
  if (phone) brief.contactPhone = phone.trim();

  return {
    schema: "site-brief/1",
    version: 1,
    brief,
    pages,
    designerNotes: `Started from the deck “${fileName}” (${slides.length} slides). Pages and wording are a first guess from the slide titles; please check them.`,
  };
}

/* ---------- choosing which slide goes to which page ---------- */

export type TargetKind = "home" | "about" | "mission" | "services" | "other" | "locations" | "contact";
export const TARGETS: { kind: TargetKind; name: string; re: RegExp }[] = [
  { kind: "home", name: "Home", re: /^$/ },
  { kind: "about", name: "About us", re: /about|company|profile|who we are|overview|introduction|history|公司简介|关于|简介|历史/i },
  { kind: "mission", name: "Vision and Mission", re: /mission|vision|values|使命|愿景|价值观/i },
  { kind: "services", name: "Our Services", re: /service|solution|what we do|capabilit|business scope|业务|服务|解决方案/i },
  { kind: "other", name: "Other Services", re: /other|additional|more services|support|value.?added|ancillary|其他|其它|增值/i },
  { kind: "locations", name: "Service Locations", re: /location|office|port|network|coverage|global|worldwide|branch|region|map|地址|网点|地点|地区|区域|分布|覆盖|办事处/i },
  { kind: "contact", name: "Contact Us", re: /contact|get in touch|reach us|联系/i },
];

/** First guess: slide index lists per page, from the slide titles. The client changes them in the dialog. */
export function guessMapping(deck: Deck): Record<TargetKind, number[]> {
  const out = { home: [0], about: [], mission: [], services: [], other: [], locations: [], contact: [] } as Record<TargetKind, number[]>;
  const used = new Set<number>([0]);
  // Most specific first, so "Other services" is not taken by "services".
  for (const kind of ["contact", "locations", "mission", "other", "services", "about"] as TargetKind[]) {
    const re = TARGETS.find((t) => t.kind === kind)!.re;
    deck.slides.forEach((s, i) => {
      if (used.has(i) || !re.test(s.title)) return;
      out[kind].push(i);
      used.add(i);
    });
  }
  // Slides with no title match that follow a services slide are most likely its detail slides.
  const kindOf = (i: number) => (Object.keys(out) as TargetKind[]).find((k) => out[k].includes(i));
  let carry: TargetKind | null = null;
  deck.slides.forEach((_, i) => {
    const k = kindOf(i);
    if (k) carry = k === "services" || k === "other" ? k : null;
    else if (carry) out[carry].push(i);
  });
  (Object.keys(out) as TargetKind[]).forEach((k) => out[k].sort((a, b) => a - b));
  return out;
}

export function deckToSpecMapped(deck: Deck, fileName: string, map: Record<TargetKind, number[]>) {
  const base = deckToSpec(deck, fileName);
  const nav = { type: "Navbar" };
  const foot = { type: "Footer" };
  type Sec = { type: string; [k: string]: unknown };
  const sl = (k: TargetKind) => map[k].map((i) => deck.slides[i]).filter(Boolean);
  // A paragraph wrapped by the slide ("...运营" / "商、租船人...") is one sentence again; short list lines stay apart.
  const unwrap = (lines: string[]) => {
    const out: string[] = [];
    let open = false;
    for (const l of lines) {
      if (open && out.length) out[out.length - 1] += l;
      else out.push(l);
      const han = (l.match(/[\u4e00-\u9fff]/g) ?? []).length;
      open = !/[。！？.!?]$/.test(l) && (han >= 18 || /[，、；,]$/.test(l));
    }
    return out;
  };
  const text = (s: Slide) => ({ heading: s.title.replace(/\s*\*+$/, "").slice(0, 80), body: unwrap(s.lines).join("\n").slice(0, 600) });
  // One real sentence from the slide under the page heading, so no placeholder wording is left.
  const heroLine = (s?: Slide) => (s ? (unwrap(s.lines).find((l) => l.length >= 10 && l.length <= 90 && !l.startsWith("*") && /[\u4e00-\u9fff]/.test(l) && /[。.!！]$/.test(l)) ?? "") : "");
  const strip = (t: string) => t.replace(/\s*\*+$/, "");
  const textSecs = (k: TargetKind, first: string): Sec[] =>
    sl(k).map((s, i) => {
      if (i === 0 && k === "services" && sl(k).length > 1) return { type: first, heading: strip(s.title).slice(0, 80), body: sl(k).slice(1).map((d) => strip(d.title)).join("\n") };
      return i === 0 ? { type: first, ...text(s) } : { type: "ImageText", ...text(s) };
    });
  const brief = base.brief as Record<string, unknown>;
  const pages: { name: string; sections: Sec[] }[] = [];
  for (const t of TARGETS) {
    const slides = sl(t.kind);
    if (!slides.length && t.kind !== "home" && t.kind !== "contact") continue;
    if (t.kind === "home") {
      const extra = slides.slice(1).map((s): Sec => ({ type: "ImageText", ...text(s) }));
      pages.push({ name: t.name, sections: [nav, { type: "Hero", heading: brief.headline || brief.siteName, ...(brief.description ? { subheading: brief.description } : {}) }, { type: "Features", ...(sl("services")[0] ? { heading: strip(sl("services")[0].title).slice(0, 80), body: sl("services").slice(1).map((d) => strip(d.title)).join("\n") } : {}) }, ...extra, { type: "Cta", ...(/[\u4e00-\u9fff]/.test(String(brief.siteName)) ? { heading: "联系我们,了解更多" } : {}) }, foot] });
    } else if (t.kind === "contact") {
      pages.push({ name: t.name, sections: [nav, { type: "Contact", ...(slides[0] ? { heading: slides[0].title.slice(0, 80) } : {}) }, foot] });
    } else {
      const first = t.kind === "mission" ? "Values" : t.kind === "services" || t.kind === "other" ? "Features" : "ImageText";
      pages.push({ name: t.name, sections: [nav, { type: "Hero", heading: t.name, subheading: heroLine(slides[0]) }, ...textSecs(t.kind, first), foot] });
    }
  }
  const has = (n: string) => pages.some((p) => p.name === n);
  brief.sitePages = ["about", "services", "contact"].filter((k) => k === "contact" || (k === "about" && (has("About us") || has("Vision and Mission"))) || (k === "services" && (has("Our Services") || has("Other Services"))));
  return { ...base, pages };
}
