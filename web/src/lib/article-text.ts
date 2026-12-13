// Plain-text format of articles and legal pages: blank line between blocks,
// "## " heading, "- " list, "1. " steps. People typing in the panel often skip
// the blank lines, so they are added where the kind of line changes.

const kind = (line: string) => (/^##\s/.test(line) ? "h" : /^[-•*]\s/.test(line) ? "ul" : /^\d+[.)]\s/.test(line) ? "ol" : "p");

export function normalizeBody(text: string): string {
  const out: string[] = [];
  let last: string | null = null;
  for (const raw of text.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim().replace(/^[•*]\s+/, "- ").replace(/^(\d+)\)\s+/, "$1. ");
    if (!line) {
      if (last !== null) out.push("");
      last = null;
      continue;
    }
    const k = kind(line);
    if (last !== null && (k !== last || k === "h")) out.push("");
    out.push(line);
    last = k;
  }
  return out.join("\n").trim();
}

/** "Café frío en casa" → "cafe-frio-en-casa". */
export function slugify(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}
