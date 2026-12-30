/** Plain text from the dashboard: blank lines split paragraphs, "- " starts a list item. */
export function Prose({ text, className = '' }: { text: string; className?: string }) {
  const blocks = text.trim().split(/\n\s*\n/);
  return (
    <div className={`space-y-5 ${className}`}>
      {blocks.map((block, i) => {
        const lines = block.split('\n');
        return lines.every((line) => line.startsWith('- ')) ? (
          <ul key={i} className="space-y-2.5">
            {lines.map((line, j) => (
              <li key={j} className="relative pl-6 before:absolute before:top-[0.8em] before:left-0 before:h-px before:w-3 before:bg-accent">
                {line.slice(2)}
              </li>
            ))}
          </ul>
        ) : (
          <p key={i} className="whitespace-pre-line">
            {block}
          </p>
        );
      })}
    </div>
  );
}
