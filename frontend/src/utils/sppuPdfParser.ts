// ============================================================
// frontend/src/utils/sppuPdfParser.ts
// Client-side PDF Text Extractor & SPPU Question Parser
// ============================================================

export interface ExtractedQuestion {
  id: string;
  qNum: string;
  text: string;
  marks: number;
  unit: string;
}

export interface ExtractedGroup {
  id: string;
  title: string;
  orGroup: boolean;
  questionsA: ExtractedQuestion[];
  questionsB: ExtractedQuestion[];
}

export interface ParsedSPPUResult {
  detectedSubject: string;
  detectedBranch: string;
  detectedYear: string;
  detectedType: string;
  groups: ExtractedGroup[];
  rawText: string;
  totalMarks: number;
}

/**
 * Dynamically loads PDF.js from cdnjs if not already present.
 */
async function loadPdfJs(): Promise<any> {
  if ((window as any).pdfjsLib) {
    return (window as any).pdfjsLib;
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    script.async = true;
    script.onload = () => {
      const lib = (window as any).pdfjsLib;
      if (lib) {
        lib.GlobalWorkerOptions.workerSrc =
          "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        resolve(lib);
      } else {
        reject(new Error("pdfjsLib not found on window"));
      }
    };
    script.onerror = () => reject(new Error("Could not load PDF.js CDN"));
    document.head.appendChild(script);
  });
}

/**
 * Fallback: Pure browser Web Streams Flate decompressor for offline environments.
 */
async function decompressFlateStream(bytes: Uint8Array): Promise<string> {
  try {
    const ds = new DecompressionStream("deflate");
    const writer = ds.writable.getWriter();
    writer.write(bytes as unknown as BufferSource);
    writer.close();
    const resp = new Response(ds.readable);
    const buf = await resp.arrayBuffer();
    return new TextDecoder("latin1").decode(buf);
  } catch {
    try {
      const dsRaw = new DecompressionStream("deflate-raw");
      const writer = dsRaw.writable.getWriter();
      const payload = bytes[0] === 0x78 ? bytes.slice(2) : bytes;
      writer.write(payload as unknown as BufferSource);
      writer.close();
      const resp = new Response(dsRaw.readable);
      const buf = await resp.arrayBuffer();
      return new TextDecoder("latin1").decode(buf);
    } catch {
      return "";
    }
  }
}

/**
 * Fallback parser using native browser stream scanning.
 */
async function fallbackExtractTextFromPdfBytes(arrayBuffer: ArrayBuffer): Promise<string> {
  const bytes = new Uint8Array(arrayBuffer);
  const textStr = new TextDecoder("latin1").decode(bytes as unknown as BufferSource);
  const fullTextLines: string[] = [];

  const streamRegex = /stream[\r\n]+([\s\S]*?)[\r\n]+endstream/g;
  let match: RegExpExecArray | null;

  while ((match = streamRegex.exec(textStr)) !== null) {
    const rawMatch = match[1];
    const streamBytes = new Uint8Array(rawMatch.length);
    for (let i = 0; i < rawMatch.length; i++) {
      streamBytes[i] = rawMatch.charCodeAt(i) & 0xff;
    }

    const decompressed = await decompressFlateStream(streamBytes);
    const streamContent = decompressed || rawMatch;

    // Search for BT ... ET blocks
    const btRegex = /BT([\s\S]*?)ET/g;
    let btMatch: RegExpExecArray | null;

    while ((btMatch = btRegex.exec(streamContent)) !== null) {
      const block = btMatch[1];
      let line = "";

      const tjRegex = /\[([\s\S]*?)\]\s*TJ/g;
      let tjMatch: RegExpExecArray | null;
      let hasTj = false;

      while ((tjMatch = tjRegex.exec(block)) !== null) {
        hasTj = true;
        const arr = tjMatch[1];
        const partRegex = /<([0-9a-fA-F]+)>|\((.*?)\)/g;
        let p: RegExpExecArray | null;

        while ((p = partRegex.exec(arr)) !== null) {
          if (p[1]) {
            // Hex text
            let hexStr = "";
            for (let h = 0; h < p[1].length; h += 2) {
              hexStr += String.fromCharCode(parseInt(p[1].substr(h, 2), 16));
            }
            line += hexStr;
          } else if (p[2]) {
            line += p[2].replace(/\\([()\\])/g, "$1");
          }
        }
      }

      if (!hasTj) {
        const sRegex = /(?:<([0-9a-fA-F]+)>|\((.*?)\))\s*Tj/g;
        let sp: RegExpExecArray | null;

        while ((sp = sRegex.exec(block)) !== null) {
          if (sp[1]) {
            let hexStr = "";
            for (let h = 0; h < sp[1].length; h += 2) {
              hexStr += String.fromCharCode(parseInt(sp[1].substr(h, 2), 16));
            }
            line += hexStr;
          } else if (sp[2]) {
            line += sp[2].replace(/\\([()\\])/g, "$1");
          }
        }
      }

      const trimmed = line.trim();
      if (trimmed) fullTextLines.push(trimmed);
    }
  }

  return fullTextLines.join("\n");
}

/**
 * Extracts all text from a PDF File (using PDF.js when possible, falling back to Web Streams).
 */
export async function extractTextFromPdf(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();

  // Try 1: Full-featured PDF.js CDN
  try {
    const pdfjsLib = await loadPdfJs();
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    let fullText = "";

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(" ")
        .replace(/\s+/g, " ");
      fullText += pageText + "\n\n";
    }

    if (fullText.trim().length > 20) {
      return fullText;
    }
  } catch (err) {
    console.info("PDF.js loading skipped or failed, switching to native stream extractor:", err);
  }

  // Try 2: Built-in native Web Streams Flate decompression
  try {
    const nativeText = await fallbackExtractTextFromPdfBytes(arrayBuffer);
    if (nativeText.trim().length > 20) {
      return nativeText;
    }
  } catch (err) {
    console.warn("Native stream extraction failed:", err);
  }

  // Try 3: Raw Latin1 text fallback
  const rawFallback = new TextDecoder("latin1").decode(new Uint8Array(arrayBuffer) as unknown as BufferSource);
  const rawMatches = rawFallback.match(/\(([^\(\)\\]{3,})\)\s*Tj/g);
  if (rawMatches) {
    return rawMatches.map((m) => m.replace(/^\(/, "").replace(/\)\s*Tj$/, "")).join(" ");
  }

  return "";
}

/**
 * Parses raw text extracted from an SPPU Question Paper PDF into structured examination data.
 */
export function parseSPPUQuestions(rawText: string): ParsedSPPUResult {
  const lines = rawText.split("\n").map((l) => l.trim()).filter(Boolean);
  const lower = rawText.toLowerCase();

  // 1. Detect Branch
  let detectedBranch = "Computer Engineering";
  if (lower.includes("mechanical")) {
    detectedBranch = "Mechanical Engineering";
  } else if (lower.includes("civil")) {
    detectedBranch = "Civil Engineering";
  } else if (lower.includes("electronics") || lower.includes("telecommunication") || lower.includes("e&tc") || lower.includes("entc")) {
    detectedBranch = "Electronics & Telecommunication";
  } else if (lower.includes("electrical")) {
    detectedBranch = "Electrical Engineering";
  } else if (lower.includes("information technology") || /\b(it)\b/.test(lower)) {
    detectedBranch = "Information Technology";
  } else if (lower.includes("data science") || lower.includes("ai & ds") || lower.includes("aids")) {
    detectedBranch = "AI & Data Science";
  } else if (lower.includes("first year") || lower.includes("f.e.") || lower.includes("fe common")) {
    detectedBranch = "First Year (All Branches)";
  }

  // 2. Detect Subject across all engineering branches
  let detectedSubject = "web technology";
  if (lower.includes("web technology") || lower.includes("web tech")) {
    detectedSubject = "web technology";
  } else if (lower.includes("database") || lower.includes("dbms")) {
    detectedSubject = "dbms";
  } else if (lower.includes("dsbda") || lower.includes("big data")) {
    detectedSubject = "dsbda";
  } else if (lower.includes("artificial intelligence") || /\b(ai)\b/.test(lower)) {
    detectedSubject = "artificial intelligence";
  } else if (lower.includes("computer network") || lower.includes("networks")) {
    detectedSubject = "computer networks";
  } else if (lower.includes("thermodynamics")) {
    detectedSubject = "thermodynamics";
    detectedBranch = "Mechanical Engineering";
  } else if (lower.includes("fluid mechanics")) {
    detectedSubject = "fluid mechanics";
  } else if (lower.includes("heat transfer") || lower.includes("hmt")) {
    detectedSubject = "heat transfer";
    detectedBranch = "Mechanical Engineering";
  } else if (lower.includes("strength of materials") || /\b(som)\b/.test(lower)) {
    detectedSubject = "strength of materials";
    detectedBranch = "Mechanical Engineering";
  } else if (lower.includes("digital communication")) {
    detectedSubject = "digital communication";
    detectedBranch = "Electronics & Telecommunication";
  } else if (lower.includes("signals and systems") || lower.includes("signal")) {
    detectedSubject = "signals and systems";
    detectedBranch = "Electronics & Telecommunication";
  } else if (lower.includes("microcontroller") || lower.includes("8051")) {
    detectedSubject = "microcontroller and applications";
    detectedBranch = "Electronics & Telecommunication";
  } else if (lower.includes("surveying") || lower.includes("survey")) {
    detectedSubject = "surveying";
    detectedBranch = "Civil Engineering";
  } else if (lower.includes("structural analysis")) {
    detectedSubject = "structural analysis";
    detectedBranch = "Civil Engineering";
  } else if (lower.includes("concrete technology")) {
    detectedSubject = "concrete technology";
    detectedBranch = "Civil Engineering";
  } else if (lower.includes("geotechnical") || lower.includes("soil mechanics")) {
    detectedSubject = "geotechnical engineering";
    detectedBranch = "Civil Engineering";
  } else if (lower.includes("power systems") || lower.includes("power system")) {
    detectedSubject = "power systems";
    detectedBranch = "Electrical Engineering";
  } else if (lower.includes("electrical machines") || lower.includes("machines")) {
    detectedSubject = "electrical machines";
    detectedBranch = "Electrical Engineering";
  } else if (lower.includes("operating systems") || lower.includes("operating system")) {
    detectedSubject = "operating systems";
    detectedBranch = "Information Technology";
  } else if (lower.includes("engineering mathematics") || lower.includes("maths 1") || lower.includes("m-1") || lower.includes("m1")) {
    detectedSubject = "engineering mathematics 1";
    detectedBranch = "First Year (All Branches)";
  } else if (lower.includes("engineering physics") || lower.includes("physics")) {
    detectedSubject = "engineering physics";
    detectedBranch = "First Year (All Branches)";
  } else if (lower.includes("basic electrical") || /\b(bee)\b/.test(lower)) {
    detectedSubject = "basic electrical engineering";
    detectedBranch = "First Year (All Branches)";
  } else if (lower.includes("programming and problem solving") || /\b(pps)\b/.test(lower)) {
    detectedSubject = "programming and problem solving";
    detectedBranch = "First Year (All Branches)";
  }

  // 2. Detect Exam Year
  const yearMatch = rawText.match(/\b(202[0-9])\b/);
  const detectedYear = yearMatch ? yearMatch[1] : "2025";

  // 3. Detect Exam Type
  let detectedType = "End Sem";
  if (lower.includes("in sem") || lower.includes("in-sem") || lower.includes("insem") || lower.includes("30 marks")) {
    detectedType = "In Sem";
  } else if (lower.includes("prelim")) {
    detectedType = "Prelim";
  }

  // 4. Parse Question Groups (SPPU Pattern: Q1 OR Q2, Q3 OR Q4, Q5 OR Q6, Q7 OR Q8)
  const groups: ExtractedGroup[] = [];
  let currentGroup: ExtractedGroup | null = null;
  let currentTarget: "A" | "B" = "A";

  const qRegex = /^(Q[0-9]+|Question\s*[0-9]+)[\.\)]?\s*(?:\(?([a-d])\)?[\.\)]?)?\s*(.*)$/i;
  const subPartRegex = /^\(?([a-d])\)[\.\)]?\s*(.*)$/i;
  const marksRegex = /\[\s*([0-9]+)\s*(?:marks?)?\s*\]|\(\s*([0-9]+)\s*(?:marks?)?\s*\)/i;

  let lastQuestion: ExtractedQuestion | null = null;
  let totalMarks = 0;

  for (const line of lines) {
    const cleanLine = line.trim();

    if (
      cleanLine.toUpperCase() === "OR" ||
      cleanLine.toUpperCase() === "--- OR ---" ||
      cleanLine.toUpperCase() === "[OR]"
    ) {
      currentTarget = "B";
      if (currentGroup) currentGroup.orGroup = true;
      continue;
    }

    const qMatch = cleanLine.match(qRegex);
    const subMatch = !qMatch ? cleanLine.match(subPartRegex) : null;

    if (qMatch) {
      const qNumRaw = qMatch[1].toUpperCase();
      const subLetter = qMatch[2] ? qMatch[2].toLowerCase() : "a";
      let qText = qMatch[3] || "";

      let marks = 8;
      const m = qText.match(marksRegex);
      if (m) {
        marks = parseInt(m[1] || m[2], 10);
        qText = qText.replace(marksRegex, "").trim();
      }

      const numOnly = parseInt(qNumRaw.replace(/[^0-9]/g, ""), 10);

      // Start new group on odd question (Q1, Q3, Q5, Q7)
      if (numOnly % 2 !== 0 && (!currentGroup || currentGroup.id !== `g${numOnly}`)) {
        currentTarget = "A";
        currentGroup = {
          id: `g${numOnly}`,
          title: `Unit ${Math.ceil(numOnly / 2)} Examination Section (Q${numOnly} or Q${numOnly + 1})`,
          orGroup: false,
          questionsA: [],
          questionsB: [],
        };
        groups.push(currentGroup);
      } else if (numOnly % 2 === 0) {
        currentTarget = "B";
        if (currentGroup) currentGroup.orGroup = true;
      }

      const item: ExtractedQuestion = {
        id: `q_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        qNum: `${qNumRaw}.(${subLetter})`,
        text: qText,
        marks,
        unit: `Unit ${currentGroup ? Math.ceil(parseInt(currentGroup.id.replace("g", ""), 10) / 2) : 1}`,
      };

      if (currentGroup) {
        if (currentTarget === "B") currentGroup.questionsB.push(item);
        else currentGroup.questionsA.push(item);
      }
      totalMarks += marks;
      lastQuestion = item;
    } else if (subMatch && lastQuestion && currentGroup) {
      const subLetter = subMatch[1].toLowerCase();
      let qText = subMatch[2] || "";
      let marks = 6;
      const m = qText.match(marksRegex);
      if (m) {
        marks = parseInt(m[1] || m[2], 10);
        qText = qText.replace(marksRegex, "").trim();
      }

      const qNumBase = lastQuestion.qNum.split(".")[0];
      const item: ExtractedQuestion = {
        id: `q_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        qNum: `${qNumBase}.(${subLetter})`,
        text: qText,
        marks,
        unit: lastQuestion.unit,
      };

      if (currentTarget === "B") currentGroup.questionsB.push(item);
      else currentGroup.questionsA.push(item);
      totalMarks += marks;
      lastQuestion = item;
    } else if (
      lastQuestion &&
      !cleanLine.startsWith("SAVITRIBAI") &&
      !cleanLine.startsWith("Time") &&
      !cleanLine.startsWith("Seat No") &&
      !cleanLine.startsWith("Instructions")
    ) {
      lastQuestion.text += ` ${cleanLine}`;
    }
  }

  // If no structured questions were found (e.g. plain text or unusual formatting), create default group with raw text
  if (groups.length === 0 && rawText.trim().length > 0) {
    groups.push({
      id: "g1",
      title: "Extracted Paper Content",
      orGroup: false,
      questionsA: [
        {
          id: `q_raw_${Date.now()}`,
          qNum: "Q1.(a)",
          text: rawText.substring(0, 500),
          marks: 8,
          unit: "Unit 1",
        },
      ],
      questionsB: [],
    });
  }

  return {
    detectedSubject,
    detectedBranch,
    detectedYear,
    detectedType,
    groups,
    rawText,
    totalMarks,
  };
}

/**
 * Converts a File to Base64 string for direct PDF submission.
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
}
