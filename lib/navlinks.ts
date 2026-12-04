// Menu links as the client types them: one per line, and "Services: Yoga, Pilates" makes
// Services a dropdown list holding Yoga and Pilates. A line without a colon may list several
// plain links separated by commas, as older briefs did.

export type NavLink = { label: string; children: string[] };

export function parseLinks(text: unknown): NavLink[] {
  const out: NavLink[] = [];
  for (const raw of String(text ?? "").split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const colon = line.indexOf(":");
    if (colon > 0) {
      const label = line.slice(0, colon).trim();
      const children = line
        .slice(colon + 1)
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      if (label) out.push({ label, children });
    } else {
      for (const part of line.split(",")) if (part.trim()) out.push({ label: part.trim(), children: [] });
    }
  }
  return out;
}

/** "About, Services (dropdown: Yoga, Pilates), Contact" for the prompt. */
export const describeLinks = (text: unknown) =>
  parseLinks(text)
    .map((l) => (l.children.length ? `${l.label} (dropdown list: ${l.children.join(", ")})` : l.label))
    .join(", ");
