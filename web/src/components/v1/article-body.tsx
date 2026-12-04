// Renders the plain-text article format: blank line between blocks,
// "## " heading, "- " bullet list, "1. " numbered steps, "[n]" citations.
export function ArticleBody({ body }: { body: string }) {
  return (
    <div className="space-y-4 text-[1.1rem] leading-relaxed text-cafe-2">
      {body.replace(/^(## .*)$/gm, "\n$1\n").split(/\n\s*\n/).filter((b) => b.trim()).map((block, i) => {
        const b = block.trim();
        if (b.startsWith("## ")) return <h2 key={i} className="pt-4 text-[1.45rem] font-extrabold leading-tight text-cafe">{b.slice(3)}</h2>;
        const lines = b.split("\n").map((l) => l.trim());
        if (lines.every((l) => l.startsWith("- ")))
          return <ul key={i} className="list-disc space-y-1 pl-6">{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>;
        if (lines.every((l) => /^\d+\.\s/.test(l)))
          return <ol key={i} className="list-decimal space-y-2 pl-6 marker:font-bold marker:text-dorado-2">{lines.map((l, j) => <li key={j}>{l.replace(/^\d+\.\s/, "")}</li>)}</ol>;
        return <p key={i}>{b}</p>;
      })}
    </div>
  );
}
