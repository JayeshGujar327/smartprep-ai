const isCodeFence = (t) => t.startsWith("```");
const isHr = (t) => /^(-{3,}|\*{3,})$/.test(t);
const isHeading = (t) => /^(#{1,6})\s+(.+)$/.test(t);
const isTableStart = (lines, idx) =>
  lines[idx].trim().startsWith("|") &&
  idx + 1 < lines.length &&
  /^\|?[\s:|-]+\|/.test(lines[idx + 1].trim());
const isQuote = (t) => t.startsWith(">");
const isUl = (t) => /^([-*•]|⚡)\s+/.test(t);
const isOl = (t) => /^\d+\.\s+/.test(t);

const isSpecialBlockStart = (lines, idx) => {
  const t = lines[idx].trim();
  return (
    isCodeFence(t) ||
    isHr(t) ||
    isHeading(t) ||
    isTableStart(lines, idx) ||
    isQuote(t) ||
    isUl(t) ||
    isOl(t)
  );
};

/**
 * Parse Markdown string into structured blocks: headings, tables, code blocks,
 * blockquotes, ordered/unordered lists, dividers, and paragraphs.
 */
export function parseMarkdownBlocks(markdown) {
  const lines = (markdown || "").replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const startI = i;
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block ```lang ... ```
    if (isCodeFence(trimmed)) {
      const lang = trimmed.slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !isCodeFence(lines[i].trim())) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push({ type: "code", lang, content: codeLines.join("\n") });
      continue;
    }

    // Horizontal rule ---
    if (isHr(trimmed)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    // Headings # through ######
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: "heading",
        level: headingMatch[1].length,
        text: headingMatch[2],
      });
      i++;
      continue;
    }

    // Markdown Table (| a | b | followed by |---|---|)
    if (isTableStart(lines, i)) {
      const parseRow = (rowLine) =>
        rowLine
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => cell.trim());

      const headers = parseRow(trimmed);
      i += 2; // Skip header & separator
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    // Blockquote > ...
    if (isQuote(trimmed)) {
      const quoteLines = [];
      while (i < lines.length && isQuote(lines[i].trim())) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push({ type: "quote", text: quoteLines.join(" ") });
      continue;
    }

    // Unordered list (-, *, •, ⚡)
    if (isUl(trimmed)) {
      const items = [];
      while (i < lines.length && isUl(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^([-*•]|⚡)\s+/, ""));
        i++;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    // Ordered list (1. , 2. )
    if (isOl(trimmed)) {
      const items = [];
      while (i < lines.length && isOl(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    // Paragraph (collect consecutive non-special lines — guarantees progress)
    const paraLines = [];
    while (i < lines.length && lines[i].trim() && !isSpecialBlockStart(lines, i)) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: "paragraph", text: paraLines.join("\n") });
    }

    // Defensive progress guard so streaming fragments can never stall the parser
    if (i === startI) {
      blocks.push({ type: "paragraph", text: trimmed });
      i++;
    }
  }

  return blocks;
}
