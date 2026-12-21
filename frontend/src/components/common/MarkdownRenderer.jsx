import { parseMarkdownBlocks } from "../../utils/markdownParser";

/**
 * Render inline markdown spans: **bold**, *italic*, and `inline code`.
 */
function renderInline(text) {
  if (!text) return null;

  const tokens = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match;
  let keyIdx = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      tokens.push(
        <strong key={`b-${keyIdx++}`} className="font-bold text-slate-950">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("`") && token.endsWith("`")) {
      tokens.push(
        <code
          key={`c-${keyIdx++}`}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-slate-200/70 text-indigo-800 font-mono text-[0.85em] font-semibold"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      tokens.push(
        <em key={`i-${keyIdx++}`} className="italic text-slate-700">
          {token.slice(1, -1)}
        </em>
      );
    }

    if (regex.lastIndex === match.index) {
      regex.lastIndex++;
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

/**
 * Clean zero-dependency Markdown renderer optimized for SPPU structured notes & tutor chat.
 */
export function MarkdownRenderer({ content, compact = false, isUserBubble = false }) {
  if (!content) return null;

  if (isUserBubble) {
    return <div className="whitespace-pre-wrap">{content}</div>;
  }

  const blocks = parseMarkdownBlocks(content);

  return (
    <div className={compact ? "space-y-2.5 text-sm leading-relaxed" : "space-y-4 text-sm md:text-[15px] leading-relaxed"}>
      {blocks.map((block, idx) => {
        if (block.type === "hr") {
          return <hr key={idx} className="border-slate-200/80 my-3" />;
        }

        if (block.type === "heading") {
          if (block.level === 1) {
            return (
              <h1
                key={idx}
                className="text-lg md:text-xl font-black text-slate-950 tracking-tight border-b border-slate-200 pb-2"
              >
                {renderInline(block.text)}
              </h1>
            );
          }
          if (block.level === 2) {
            return (
              <h2
                key={idx}
                className="text-base md:text-lg font-extrabold text-slate-900 pt-1"
              >
                {renderInline(block.text)}
              </h2>
            );
          }
          return (
            <h3
              key={idx}
              className="text-sm md:text-base font-extrabold text-indigo-900 bg-indigo-50/70 border-l-4 border-indigo-600 px-3 py-1.5 rounded-r-lg mt-2"
            >
              {renderInline(block.text)}
            </h3>
          );
        }

        if (block.type === "code") {
          return (
            <div key={idx} className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-100 my-2 shadow-xs">
              {block.lang && (
                <div className="px-3 py-1 bg-slate-900 border-b border-slate-800 text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  {block.lang}
                </div>
              )}
              <pre className="p-3.5 overflow-x-auto text-xs font-mono leading-relaxed">
                <code>{block.content}</code>
              </pre>
            </div>
          );
        }

        if (block.type === "table") {
          return (
            <div key={idx} className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-2xs my-2">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-slate-100 text-slate-800 font-bold">
                  <tr>
                    {block.headers.map((h, hIdx) => (
                      <th key={hIdx} className="px-3.5 py-2.5 border-b border-slate-200">
                        {renderInline(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {block.rows.map((row, rIdx) => (
                    <tr key={rIdx} className={rIdx % 2 === 1 ? "bg-slate-50/60" : "bg-white"}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3.5 py-2 text-slate-700 align-top">
                          {renderInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === "quote") {
          return (
            <blockquote
              key={idx}
              className="border-l-4 border-amber-500 bg-amber-50/70 px-4 py-2.5 rounded-r-xl text-xs md:text-sm text-amber-950 font-medium"
            >
              {renderInline(block.text)}
            </blockquote>
          );
        }

        if (block.type === "ul") {
          return (
            <ul key={idx} className="space-y-1.5 pl-4">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-2 text-slate-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                  <span className="flex-1">{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "ol") {
          return (
            <ol key={idx} className="space-y-1.5 pl-1">
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="flex items-start gap-2.5 text-slate-700">
                  <span className="w-5 h-5 rounded-md bg-indigo-100 text-indigo-800 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {itemIdx + 1}
                  </span>
                  <span className="flex-1">{renderInline(item)}</span>
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={idx} className="text-slate-700 whitespace-pre-line">
            {renderInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}

export default MarkdownRenderer;
