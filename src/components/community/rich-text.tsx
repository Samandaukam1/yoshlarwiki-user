import { Fragment } from "react";
function inline(text: string) {
  return text
    .split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
    .map((part, i) =>
      part.startsWith("**") ? (
        <strong key={i}>{part.slice(2, -2)}</strong>
      ) : part.startsWith("*") ? (
        <em key={i}>{part.slice(1, -1)}</em>
      ) : (
        <Fragment key={i}>{part}</Fragment>
      ),
    );
}
/** Deliberately small Markdown renderer. React escapes text; no raw HTML is executed. */
export function RichText({ text }: { text: string }) {
  return (
    <div className="space-y-4 text-[16px] leading-8 text-ink">
      {text.split(/\n\s*\n/).map((block, i) => {
        if (block.startsWith("## "))
          return (
            <h2 key={i} className="text-2xl font-bold">
              {inline(block.slice(3))}
            </h2>
          );
        if (block.split("\n").every((line) => /^[-*] /.test(line)))
          return (
            <ul key={i} className="list-disc pl-6">
              {block.split("\n").map((line, j) => (
                <li key={j}>{inline(line.slice(2))}</li>
              ))}
            </ul>
          );
        return (
          <p key={i} className="whitespace-pre-line">
            {inline(block)}
          </p>
        );
      })}
    </div>
  );
}
