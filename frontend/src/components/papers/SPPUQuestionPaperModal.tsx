import React, { useState, useRef } from "react";
import {
  Upload,
  X,
  FileText,
  Plus,
  Trash2,
  Sparkles,
  Eye,
  Edit3,
  Check,
  FileUp,
  UploadCloud,
  FileCode,
  CheckCircle2,
  Loader2,
  FileType,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  extractTextFromPdf,
  parseSPPUQuestions,
  fileToBase64,
} from "../../utils/sppuPdfParser";
import { SPPU_BRANCHES, SPPU_SUBJECTS } from "../../constants/subjects";

export interface QuestionItem {
  id: string;
  qNum: string; // e.g. "Q1.(a)", "Q1.(b)", "Q2.(a)"
  text: string;
  marks: number;
  unit: string;
}

export interface QuestionGroup {
  id: string;
  title: string; // e.g. "Unit 1 / Unit 2"
  orGroup: boolean; // has OR pair (e.g. Q1 OR Q2)
  questionsA: QuestionItem[]; // Q1
  questionsB: QuestionItem[]; // Q2 (OR choice)
}

interface SPPUQuestionPaperModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (paperData: {
    subject: string;
    examYear: string;
    examType: string;
    content: string;
    pdfBase64?: string;
    fileName?: string;
  }) => Promise<void>;
  subjects: string[];
  initialSubject?: string;
}

const SAMPLE_TEMPLATES: Record<string, { questions: QuestionGroup[]; raw: string }> = {
  "web technology": {
    raw: `SAVITRIBAI PHULE PUNE UNIVERSITY
[Total No. of Questions : 8]                    [Total No. of Pages : 2]
Seat No.: [  ][  ][  ][  ][  ][  ][  ][  ]
B.E. (Computer Engineering)
WEB TECHNOLOGY (SPPU Course Pattern)
Time : 2.5 Hours]                               [Max. Marks : 70

Instructions to the candidates:
1) Answer Q1 or Q2, Q3 or Q4, Q5 or Q6, Q7 or Q8.
2) Neat diagrams must be drawn wherever necessary.
3) Figures to the right side indicate full marks.
4) Assume suitable data if necessary.

---
Q1. (a) What are the strengths of XML technology? Explain need for XML & DTD with suitable internal and external DTD code example. [8]
    (b) Compare doGet() and doPost() methods in Servlet with lifecycle diagram. [8]
OR
Q2. (a) Explain Session Management in Servlets using Cookies, URL Rewriting and HttpSession with syntax. [8]
    (b) Write a note on AJAX. Explain XMLHttpRequest object readyState values with code flow. [8]

Q3. (a) Explain Struts Architecture with a neat diagram. List the role of ActionServlet, ActionForm and ActionMapping. [8]
    (b) Draw and explain MVC architecture for developing enterprise web application using JSP and Servlets. [8]
OR
Q4. (a) Explain WSDL and SOAP protocols. Justify the benefits of Web Services in distributed applications. [8]
    (b) Explain JSP Life Cycle in detail with implicit objects (request, response, session, application). [8]

Q5. (a) Explain Indexed, Associative and Multidimensional Arrays in PHP with code examples. [8]
    (b) Write PHP script to connect MySQL database using PDO/mysqli and display records in HTML table. [8]
OR
Q6. (a) Explain Session Tracking techniques in PHP using session_start() and $_SESSION variables. [8]
    (b) What is NodeJS? Explain event-driven non-blocking I/O model and event loop architecture. [8]`,
    questions: [
      {
        id: "g1",
        title: "Unit 1: Web Fundamentals & Servlets",
        orGroup: true,
        questionsA: [
          {
            id: "q1a",
            qNum: "Q1.(a)",
            text: "What are the strengths of XML technology? Explain need for XML & DTD with suitable internal and external DTD code example.",
            marks: 8,
            unit: "Unit 1",
          },
          {
            id: "q1b",
            qNum: "Q1.(b)",
            text: "Compare doGet() and doPost() methods in Servlet with lifecycle diagram.",
            marks: 8,
            unit: "Unit 1",
          },
        ],
        questionsB: [
          {
            id: "q2a",
            qNum: "Q2.(a)",
            text: "Explain Session Management in Servlets using Cookies, URL Rewriting and HttpSession with syntax.",
            marks: 8,
            unit: "Unit 1",
          },
          {
            id: "q2b",
            qNum: "Q2.(b)",
            text: "Write a note on AJAX. Explain XMLHttpRequest object readyState values with code flow.",
            marks: 8,
            unit: "Unit 1",
          },
        ],
      },
      {
        id: "g2",
        title: "Unit 2: Frameworks & Web Services",
        orGroup: true,
        questionsA: [
          {
            id: "q3a",
            qNum: "Q3.(a)",
            text: "Explain Struts Architecture with a neat diagram. List the role of ActionServlet, ActionForm and ActionMapping.",
            marks: 8,
            unit: "Unit 2",
          },
          {
            id: "q3b",
            qNum: "Q3.(b)",
            text: "Draw and explain MVC architecture for developing enterprise web application using JSP and Servlets.",
            marks: 8,
            unit: "Unit 2",
          },
        ],
        questionsB: [
          {
            id: "q4a",
            qNum: "Q4.(a)",
            text: "Explain WSDL and SOAP protocols. Justify the benefits of Web Services in distributed applications.",
            marks: 8,
            unit: "Unit 2",
          },
          {
            id: "q4b",
            qNum: "Q4.(b)",
            text: "Explain JSP Life Cycle in detail with implicit objects (request, response, session, application).",
            marks: 8,
            unit: "Unit 2",
          },
        ],
      },
    ],
  },
  dbms: {
    raw: `SAVITRIBAI PHULE PUNE UNIVERSITY
[Total No. of Questions : 8]                    [Total No. of Pages : 2]
Seat No.: [  ][  ][  ][  ][  ][  ][  ][  ]
T.E. (Computer Engineering)
DATABASE MANAGEMENT SYSTEMS (SPPU Course Pattern)
Time : 2.5 Hours]                               [Max. Marks : 70

Instructions to the candidates:
1) Answer Q1 or Q2, Q3 or Q4, Q5 or Q6, Q7 or Q8.
2) Neat diagrams must be drawn wherever necessary.
3) Figures to the right side indicate full marks.
4) Assume suitable data if necessary.

---
Q1. (a) Explain ER Diagram components with entity sets, attributes, keys and cardinality mapping constraints. [8]
    (b) Explain Normalization. Differentiate between 1NF, 2NF, 3NF and BCNF with student database examples. [8]
OR
Q2. (a) Explain Relational Algebra operations: Selection, Projection, Cartesian Product, Natural Join and Division with syntax. [8]
    (b) What is Functional Dependency? Explain Armstrong's Axioms and Lossless Decomposition with proof. [8]

Q3. (a) Explain ACID properties of Transaction Management and transaction state transition diagram. [8]
    (b) Explain Concurrency Control protocols: Two-Phase Locking (Strict 2PL & Rigorous 2PL). [8]
OR
Q4. (a) Explain Deadlock Handling in DBMS: Prevention (Wait-Die & Wound-Wait), Detection and Recovery. [8]
    (b) Explain B+ Tree Indexing structure. Compare primary indexing with secondary indexing. [8]`,
    questions: [
      {
        id: "g1",
        title: "Unit 1 & 2: Relational Model & Normalization",
        orGroup: true,
        questionsA: [
          {
            id: "q1a",
            qNum: "Q1.(a)",
            text: "Explain ER Diagram components with entity sets, attributes, keys and cardinality mapping constraints.",
            marks: 8,
            unit: "Unit 1",
          },
          {
            id: "q1b",
            qNum: "Q1.(b)",
            text: "Explain Normalization. Differentiate between 1NF, 2NF, 3NF and BCNF with student database examples.",
            marks: 8,
            unit: "Unit 2",
          },
        ],
        questionsB: [
          {
            id: "q2a",
            qNum: "Q2.(a)",
            text: "Explain Relational Algebra operations: Selection, Projection, Cartesian Product, Natural Join and Division with syntax.",
            marks: 8,
            unit: "Unit 1",
          },
          {
            id: "q2b",
            qNum: "Q2.(b)",
            text: "What is Functional Dependency? Explain Armstrong's Axioms and Lossless Decomposition with proof.",
            marks: 8,
            unit: "Unit 2",
          },
        ],
      },
    ],
  },
  "thermodynamics": {
    raw: `SAVITRIBAI PHULE PUNE UNIVERSITY
[Total No. of Questions : 8]                    [Total No. of Pages : 2]
Seat No.: [  ][  ][  ][  ][  ][  ][  ][  ]
S.E. (Mechanical Engineering)
THERMODYNAMICS (SPPU Course Pattern)
Time : 2.5 Hours]                               [Max. Marks : 70

Instructions to the candidates:
1) Answer Q1 or Q2, Q3 or Q4, Q5 or Q6, Q7 or Q8.
2) Neat diagrams must be drawn wherever necessary.
3) Figures to the right side indicate full marks.
4) Use of steam tables, Mollier charts is allowed.

---
Q1. (a) Derive the Steady Flow Energy Equation (SFEE) with assumptions. Apply it to Steam Nozzle and Turbine. [8]
    (b) A heat engine operates between source at 800 K and sink at 300 K. Determine maximum possible thermal efficiency. [6]
OR
Q2. (a) State Kelvin-Planck and Clausius statements of Second Law of Thermodynamics and prove their equivalence. [8]
    (b) Define Clausius Inequality. What is the criterion for reversibility, irreversibility and impossibility of a cycle? [6]

Q3. (a) Explain Principle of Increase of Entropy. Show that entropy of an isolated system always increases. [8]
    (b) Draw and explain Rankine Cycle with Reheat on T-s and h-s diagrams. State advantages of reheating. [8]
OR
Q4. (a) Define Availability, Irreversibility and Second Law Efficiency with expressions. [8]
    (b) Explain Psychrometric Chart and show sensible heating, sensible cooling and humidification processes. [8]`,
    questions: [
      {
        id: "th1",
        title: "Unit 1 & 2: First & Second Law of Thermodynamics",
        orGroup: true,
        questionsA: [
          {
            id: "th1a",
            qNum: "Q1.(a)",
            text: "Derive Steady Flow Energy Equation (SFEE) with assumptions. Apply it to Steam Nozzle and Turbine.",
            marks: 8,
            unit: "Unit 1",
          },
          {
            id: "th1b",
            qNum: "Q1.(b)",
            text: "A heat engine operates between source at 800 K and sink at 300 K. Determine maximum possible thermal efficiency.",
            marks: 6,
            unit: "Unit 1",
          },
        ],
        questionsB: [
          {
            id: "th2a",
            qNum: "Q2.(a)",
            text: "State Kelvin-Planck and Clausius statements of Second Law of Thermodynamics and prove their equivalence.",
            marks: 8,
            unit: "Unit 2",
          },
          {
            id: "th2b",
            qNum: "Q2.(b)",
            text: "Define Clausius Inequality. What is the criterion for reversibility, irreversibility and impossibility of a cycle?",
            marks: 6,
            unit: "Unit 2",
          },
        ],
      },
      {
        id: "th2",
        title: "Unit 3 & 4: Entropy, Availability & Vapour Cycles",
        orGroup: true,
        questionsA: [
          {
            id: "th3a",
            qNum: "Q3.(a)",
            text: "Explain Principle of Increase of Entropy. Show that entropy of an isolated system always increases.",
            marks: 8,
            unit: "Unit 3",
          },
          {
            id: "th3b",
            qNum: "Q3.(b)",
            text: "Draw and explain Rankine Cycle with Reheat on T-s and h-s diagrams. State advantages of reheating.",
            marks: 8,
            unit: "Unit 3",
          },
        ],
        questionsB: [
          {
            id: "th4a",
            qNum: "Q4.(a)",
            text: "Define Availability, Irreversibility and Second Law Efficiency with expressions.",
            marks: 8,
            unit: "Unit 4",
          },
          {
            id: "th4b",
            qNum: "Q4.(b)",
            text: "Explain Psychrometric Chart and show sensible heating, sensible cooling and humidification processes.",
            marks: 8,
            unit: "Unit 4",
          },
        ],
      },
    ],
  },
  "digital communication": {
    raw: `SAVITRIBAI PHULE PUNE UNIVERSITY
[Total No. of Questions : 8]                    [Total No. of Pages : 2]
Seat No.: [  ][  ][  ][  ][  ][  ][  ][  ]
T.E. (Electronics & Telecommunication)
DIGITAL COMMUNICATION (SPPU Course Pattern)
Time : 2.5 Hours]                               [Max. Marks : 70

Instructions to the candidates:
1) Answer Q1 or Q2, Q3 or Q4, Q5 or Q6, Q7 or Q8.
2) Neat diagrams must be drawn wherever necessary.
3) Figures to the right indicate full marks.

---
Q1. (a) State and prove Sampling Theorem for low-pass bandlimited signal. What is Nyquist rate? [8]
    (b) Explain Pulse Code Modulation (PCM) transmitter and receiver with neat block diagram. [8]
OR
Q2. (a) Explain Delta Modulation (DM) with transmitter and receiver. Explain Slope Overload and Granular Noise. [8]
    (b) What is Companding? Compare A-law and mu-law companding characteristics. [8]

Q3. (a) Explain Binary Phase Shift Keying (BPSK) generation and coherent detection with constellation diagram. [8]
    (b) Explain Matched Filter Receiver. Derive expression for its impulse response and peak output SNR. [8]
OR
Q4. (a) Explain Quadrature Phase Shift Keying (QPSK) transmitter and receiver with signal space representation. [8]
    (b) What is Intersymbol Interference (ISI)? Explain Nyquist criterion for distortionless baseband transmission. [8]`,
    questions: [
      {
        id: "dc1",
        title: "Unit 1 & 2: Baseband Sampling & Waveform Coding",
        orGroup: true,
        questionsA: [
          {
            id: "dc1a",
            qNum: "Q1.(a)",
            text: "State and prove Sampling Theorem for low-pass bandlimited signal. What is Nyquist rate?",
            marks: 8,
            unit: "Unit 1",
          },
          {
            id: "dc1b",
            qNum: "Q1.(b)",
            text: "Explain Pulse Code Modulation (PCM) transmitter and receiver with neat block diagram.",
            marks: 8,
            unit: "Unit 1",
          },
        ],
        questionsB: [
          {
            id: "dc2a",
            qNum: "Q2.(a)",
            text: "Explain Delta Modulation (DM) with transmitter and receiver. Explain Slope Overload and Granular Noise.",
            marks: 8,
            unit: "Unit 2",
          },
          {
            id: "dc2b",
            qNum: "Q2.(b)",
            text: "What is Companding? Compare A-law and mu-law companding characteristics.",
            marks: 8,
            unit: "Unit 2",
          },
        ],
      },
      {
        id: "dc2",
        title: "Unit 3 & 4: Digital Modulation & Receivers",
        orGroup: true,
        questionsA: [
          {
            id: "dc3a",
            qNum: "Q3.(a)",
            text: "Explain Binary Phase Shift Keying (BPSK) generation and coherent detection with constellation diagram.",
            marks: 8,
            unit: "Unit 3",
          },
          {
            id: "dc3b",
            qNum: "Q3.(b)",
            text: "Explain Matched Filter Receiver. Derive expression for its impulse response and peak output SNR.",
            marks: 8,
            unit: "Unit 3",
          },
        ],
        questionsB: [
          {
            id: "dc4a",
            qNum: "Q4.(a)",
            text: "Explain Quadrature Phase Shift Keying (QPSK) transmitter and receiver with signal space representation.",
            marks: 8,
            unit: "Unit 4",
          },
          {
            id: "dc4b",
            qNum: "Q4.(b)",
            text: "What is Intersymbol Interference (ISI)? Explain Nyquist criterion for distortionless baseband transmission.",
            marks: 8,
            unit: "Unit 4",
          },
        ],
      },
    ],
  },
  "engineering mathematics 1": {
    raw: `SAVITRIBAI PHULE PUNE UNIVERSITY
[Total No. of Questions : 8]                    [Total No. of Pages : 2]
Seat No.: [  ][  ][  ][  ][  ][  ][  ][  ]
F.E. (Common for All Branches)
ENGINEERING MATHEMATICS - I (SPPU Course Pattern)
Time : 2.5 Hours]                               [Max. Marks : 70

Instructions to the candidates:
1) Answer Q1 or Q2, Q3 or Q4, Q5 or Q6, Q7 or Q8.
2) Neat diagrams must be drawn wherever necessary.
3) Figures to the right indicate full marks.

---
Q1. (a) State and prove Euler's Theorem for homogeneous functions of two independent variables x and y. [8]
    (b) If u = sin^-1((x^2 + y^2)/(x + y)), prove that x(du/dx) + y(du/dy) = tan(u). [7]
OR
Q2. (a) If u = x + y, v = y/(x + y), calculate Jacobian J(u,v)/J(x,y). [8]
    (b) Find the extreme values (maxima and minima) of f(x,y) = x^3 + y^3 - 3axy. [7]

Q3. (a) Find the rank of the matrix A by reducing it to echelon form. [8]
    (b) Test for consistency and solve the system of linear equations: x + y + z = 6, x + 2y + 3z = 14, x + 4y + 7z = 30. [7]
OR
Q4. (a) Verify Cayley-Hamilton Theorem for matrix A and hence find A^-1. [8]
    (b) Find the eigenvalues and eigenvectors of a 3x3 symmetric matrix. [7]`,
    questions: [
      {
        id: "em1",
        title: "Unit 3 & 4: Partial Differentiation & Applications",
        orGroup: true,
        questionsA: [
          {
            id: "em1a",
            qNum: "Q1.(a)",
            text: "State and prove Euler's Theorem for homogeneous functions of two independent variables x and y.",
            marks: 8,
            unit: "Unit 3",
          },
          {
            id: "em1b",
            qNum: "Q1.(b)",
            text: "If u = sin^-1((x^2 + y^2)/(x + y)), prove that x(du/dx) + y(du/dy) = tan(u).",
            marks: 7,
            unit: "Unit 3",
          },
        ],
        questionsB: [
          {
            id: "em2a",
            qNum: "Q2.(a)",
            text: "If u = x + y, v = y/(x + y), calculate Jacobian J(u,v)/J(x,y).",
            marks: 8,
            unit: "Unit 4",
          },
          {
            id: "em2b",
            qNum: "Q2.(b)",
            text: "Find the extreme values (maxima and minima) of f(x,y) = x^3 + y^3 - 3axy.",
            marks: 7,
            unit: "Unit 4",
          },
        ],
      },
      {
        id: "em2",
        title: "Unit 5 & 6: Linear Algebra & Eigenvalues",
        orGroup: true,
        questionsA: [
          {
            id: "em3a",
            qNum: "Q3.(a)",
            text: "Find the rank of the matrix A by reducing it to echelon form.",
            marks: 8,
            unit: "Unit 5",
          },
          {
            id: "em3b",
            qNum: "Q3.(b)",
            text: "Test for consistency and solve the system of linear equations: x + y + z = 6, x + 2y + 3z = 14, x + 4y + 7z = 30.",
            marks: 7,
            unit: "Unit 5",
          },
        ],
        questionsB: [
          {
            id: "em4a",
            qNum: "Q4.(a)",
            text: "Verify Cayley-Hamilton Theorem for matrix A and hence find A^-1.",
            marks: 8,
            unit: "Unit 6",
          },
          {
            id: "em4b",
            qNum: "Q4.(b)",
            text: "Find the eigenvalues and eigenvectors of a 3x3 symmetric matrix.",
            marks: 7,
            unit: "Unit 6",
          },
        ],
      },
    ],
  },
};

export function SPPUQuestionPaperModal({
  isOpen,
  onClose,
  onSubmit,
  subjects,
  initialSubject = "web technology",
}: SPPUQuestionPaperModalProps) {
  const [activeTab, setActiveTab] = useState<"pdf" | "builder" | "raw" | "preview">("pdf");
  const initialBranchObj = SPPU_SUBJECTS.find((s) => s.queryKey === initialSubject || s.id === initialSubject);
  const [branch, setBranch] = useState(initialBranchObj?.branch || "Computer Engineering");
  const [subject, setSubject] = useState(initialSubject);
  const [examYear, setExamYear] = useState("2025");
  const [examType, setExamType] = useState("End Sem");
  const [submitting, setSubmitting] = useState(false);

  // PDF Extraction & File State
  const [isExtractingPdf, setIsExtractingPdf] = useState(false);
  const [uploadedPdfName, setUploadedPdfName] = useState<string | null>(null);
  const [pdfBase64, setPdfBase64] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [stats, setStats] = useState<{
    totalQuestions: number;
    totalMarks: number;
    detectedSubject: string;
    detectedBranch: string;
    detectedYear: string;
    detectedType: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Filter subjects for the chosen branch
  const branchSubjectList = SPPU_SUBJECTS.filter((s) => s.branch === branch);
  const selectableSubjects = branchSubjectList.length > 0 ? branchSubjectList.map((s) => s.queryKey) : subjects;

  // Builder questions state
  const [groups, setGroups] = useState<QuestionGroup[]>(
    SAMPLE_TEMPLATES[initialSubject]?.questions || [
      {
        id: "g1",
        title: "Unit 1 / Unit 2 Examination Section",
        orGroup: true,
        questionsA: [
          { id: "1a", qNum: "Q1.(a)", text: "", marks: 8, unit: "Unit 1" },
          { id: "1b", qNum: "Q1.(b)", text: "", marks: 8, unit: "Unit 1" },
        ],
        questionsB: [
          { id: "2a", qNum: "Q2.(a)", text: "", marks: 8, unit: "Unit 1" },
          { id: "2b", qNum: "Q2.(b)", text: "", marks: 8, unit: "Unit 1" },
        ],
      },
    ]
  );

  // Raw mode text
  const [rawContent, setRawContent] = useState<string>(
    SAMPLE_TEMPLATES[initialSubject]?.raw || ""
  );

  if (!isOpen) return null;

  // Convert builder state into full SPPU paper text format
  const compileBuilderToText = (): string => {
    const degreeHeading = branch.includes("First Year") || branch.includes("FE")
      ? "F.E. (Common for All Branches)"
      : `B.E. / T.E. (${branch})`;

    let out = `SAVITRIBAI PHULE PUNE UNIVERSITY
[Total No. of Questions : 8]                    [Total No. of Pages : 2]
Seat No.: [  ][  ][  ][  ][  ][  ][  ][  ]
${degreeHeading}
${subject.toUpperCase()} (SPPU Course Pattern)
Time : ${examType === "In Sem" ? "1 Hour" : "2.5 Hours"}]           [Max. Marks : ${examType === "In Sem" ? "30" : "70"}

Instructions to the candidates:
1) Answer Q1 or Q2, Q3 or Q4, Q5 or Q6, Q7 or Q8.
2) Neat diagrams must be drawn wherever necessary.
3) Figures to the right side indicate full marks.
4) Assume suitable data if necessary.
-------------------------------------------------------------------------\n\n`;

    groups.forEach((group, gIdx) => {
      out += `--- SECTION ${gIdx + 1}: ${group.title.toUpperCase()} ---\n`;
      group.questionsA.forEach((q) => {
        out += `${q.qNum} ${q.text} [${q.marks} Marks]\n`;
      });

      if (group.orGroup && group.questionsB.length > 0) {
        out += `\n[--- OR ---]\n\n`;
        group.questionsB.forEach((q) => {
          out += `${q.qNum} ${q.text} [${q.marks} Marks]\n`;
        });
      }
      out += `\n`;
    });

    return out;
  };

  const handleLoadTemplate = () => {
    const tpl = SAMPLE_TEMPLATES[subject] || SAMPLE_TEMPLATES["web technology"];
    if (tpl) {
      setGroups(JSON.parse(JSON.stringify(tpl.questions)));
      setRawContent(tpl.raw);
      toast.success(`Loaded SPPU ${subject.toUpperCase()} standard exam pattern template!`);
    }
  };

  const processIncomingFile = async (file: File) => {
    if (!file) return;
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

    if (isPdf) {
      setIsExtractingPdf(true);
      setUploadedPdfName(file.name);
      try {
        const [extractedText, b64] = await Promise.all([
          extractTextFromPdf(file),
          fileToBase64(file),
        ]);
        setPdfBase64(b64);

        if (extractedText && extractedText.trim().length > 0) {
          setRawContent(extractedText);
          const parsed = parseSPPUQuestions(extractedText);

          if (parsed.detectedBranch) {
            setBranch(parsed.detectedBranch);
          }
          if (subjects.includes(parsed.detectedSubject)) {
            setSubject(parsed.detectedSubject);
          }
          if (parsed.detectedYear) {
            setExamYear(parsed.detectedYear);
          }
          if (parsed.detectedType) {
            setExamType(parsed.detectedType);
          }

          if (parsed.groups.length > 0) {
            setGroups(parsed.groups);
          }

          let qCount = 0;
          parsed.groups.forEach((g) => {
            qCount += g.questionsA.length + g.questionsB.length;
          });

          setStats({
            totalQuestions: qCount,
            totalMarks: parsed.totalMarks,
            detectedSubject: parsed.detectedSubject,
            detectedBranch: parsed.detectedBranch,
            detectedYear: parsed.detectedYear,
            detectedType: parsed.detectedType,
          });

          toast.success(`Successfully parsed ${file.name} into SPPU exam structure!`);
        } else {
          toast.error("Could not extract readable text from PDF. It may be a scanned image.");
        }
      } catch (err: any) {
        toast.error("Error reading PDF: " + (err?.message || "Unknown error"));
      } finally {
        setIsExtractingPdf(false);
      }
    } else {
      // Plain text or markdown
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text) {
          setRawContent(text);
          const parsed = parseSPPUQuestions(text);
          if (parsed.detectedBranch) {
            setBranch(parsed.detectedBranch);
          }
          if (subjects.includes(parsed.detectedSubject)) {
            setSubject(parsed.detectedSubject);
          }
          if (parsed.detectedYear) {
            setExamYear(parsed.detectedYear);
          }
          if (parsed.detectedType) {
            setExamType(parsed.detectedType);
          }
          if (parsed.groups.length > 0) {
            setGroups(parsed.groups);
          }
          setUploadedPdfName(file.name);
          toast.success(`Loaded ${file.name} successfully!`);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processIncomingFile(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processIncomingFile(e.dataTransfer.files[0]);
    }
  };

  const addQuestionToA = (groupId: string) => {
    setGroups(
      groups.map((g) => {
        if (g.id !== groupId) return g;
        const nextLetter = String.fromCharCode(97 + g.questionsA.length); // a, b, c...
        const qNum = `Q${groups.indexOf(g) * 2 + 1}.(${nextLetter})`;
        return {
          ...g,
          questionsA: [
            ...g.questionsA,
            { id: Date.now().toString(), qNum, text: "", marks: 5, unit: "Unit 1" },
          ],
        };
      })
    );
  };

  const addQuestionToB = (groupId: string) => {
    setGroups(
      groups.map((g) => {
        if (g.id !== groupId) return g;
        const nextLetter = String.fromCharCode(97 + g.questionsB.length);
        const qNum = `Q${groups.indexOf(g) * 2 + 2}.(${nextLetter})`;
        return {
          ...g,
          questionsB: [
            ...g.questionsB,
            { id: Date.now().toString(), qNum, text: "", marks: 5, unit: "Unit 1" },
          ],
        };
      })
    );
  };

  const removeQuestionFromA = (groupId: string, qId: string) => {
    setGroups(
      groups.map((g) =>
        g.id === groupId
          ? { ...g, questionsA: g.questionsA.filter((q) => q.id !== qId) }
          : g
      )
    );
  };

  const removeQuestionFromB = (groupId: string, qId: string) => {
    setGroups(
      groups.map((g) =>
        g.id === groupId
          ? { ...g, questionsB: g.questionsB.filter((q) => q.id !== qId) }
          : g
      )
    );
  };

  const updateQuestionA = (groupId: string, qId: string, field: string, val: unknown) => {
    setGroups(
      groups.map((g) => {
        if (g.id !== groupId) return g;
        return {
          ...g,
          questionsA: g.questionsA.map((q) => (q.id === qId ? { ...q, [field]: val } : q)),
        };
      })
    );
  };

  const updateQuestionB = (groupId: string, qId: string, field: string, val: unknown) => {
    setGroups(
      groups.map((g) => {
        if (g.id !== groupId) return g;
        return {
          ...g,
          questionsB: g.questionsB.map((q) => (q.id === qId ? { ...q, [field]: val } : q)),
        };
      })
    );
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const finalContent = activeTab === "raw" ? rawContent : compileBuilderToText();

    if (!finalContent.trim()) {
      toast.error("Please add questions or paste question paper text");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        subject,
        examYear,
        examType,
        content: finalContent,
        pdfBase64: pdfBase64 || undefined,
        fileName: uploadedPdfName || undefined,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-100 my-8 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-900 text-white p-6 relative">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center backdrop-blur-md">
                <FileText className="w-5 h-5 text-blue-200" />
              </div>
              <div>
                <h3 className="text-xl font-black tracking-tight">Upload SPPU Question Paper</h3>
                <p className="text-xs text-blue-200 font-medium">
                  SPPU Examination Paper Builder & Matrix Analyzer
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Paper Metadata Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 mt-4 pt-4 border-t border-white/10">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-blue-200 mb-1">
                Engineering Branch
              </label>
              <select
                value={branch}
                onChange={(e) => {
                  const newBranch = e.target.value;
                  setBranch(newBranch);
                  const branchSubs = SPPU_SUBJECTS.filter((s) => s.branch === newBranch);
                  if (branchSubs.length > 0) {
                    setSubject(branchSubs[0].queryKey);
                  }
                }}
                className="w-full bg-blue-950/60 border border-blue-400/30 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                {SPPU_BRANCHES.filter((b) => b.id !== "all").map((b) => (
                  <option key={b.id} value={b.name} className="bg-slate-900 text-white">
                    {b.name} ({b.short})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-blue-200 mb-1">
                SPPU Subject Track
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-blue-950/60 border border-blue-400/30 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                {selectableSubjects.map((s) => (
                  <option key={s} value={s} className="bg-slate-900 text-white">
                    {s.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-blue-200 mb-1">
                Exam Session Year
              </label>
              <input
                type="text"
                value={examYear}
                onChange={(e) => setExamYear(e.target.value)}
                placeholder="2025 / 2024"
                className="w-full bg-blue-950/60 border border-blue-400/30 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-blue-200 mb-1">
                Examination Type
              </label>
              <select
                value={examType}
                onChange={(e) => setExamType(e.target.value)}
                className="w-full bg-blue-950/60 border border-blue-400/30 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                <option value="End Sem" className="bg-slate-900 text-white">End Sem (70 Marks)</option>
                <option value="In Sem" className="bg-slate-900 text-white">In Sem (30 Marks)</option>
                <option value="Prelim" className="bg-slate-900 text-white">College Prelim / Unit Test</option>
              </select>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 mt-5">
            <div className="flex flex-wrap items-center gap-1.5 bg-blue-950/60 p-1 rounded-xl border border-white/10 text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTab("pdf")}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                  activeTab === "pdf"
                    ? "bg-white text-blue-900 shadow-sm"
                    : "text-blue-200 hover:text-white"
                }`}
              >
                <FileType className="w-3.5 h-3.5 text-rose-400" />
                Upload SPPU PDF
                <span className="bg-rose-500/20 text-rose-200 text-[9px] px-1 rounded font-mono font-bold">
                  PDF
                </span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("builder")}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                  activeTab === "builder"
                    ? "bg-white text-blue-900 shadow-sm"
                    : "text-blue-200 hover:text-white"
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                SPPU Question Builder
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("raw")}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                  activeTab === "raw"
                    ? "bg-white text-blue-900 shadow-sm"
                    : "text-blue-200 hover:text-white"
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                Raw Paper Text
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("preview")}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
                  activeTab === "preview"
                    ? "bg-white text-blue-900 shadow-sm"
                    : "text-blue-200 hover:text-white"
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                Official Exam Preview
              </button>
            </div>

            <div className="flex items-center gap-2">
              <label className="cursor-pointer px-3 py-1.5 text-xs font-bold bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl flex items-center gap-1.5 text-blue-100 transition-colors">
                <FileUp className="w-3.5 h-3.5" />
                Import PDF / File
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.txt,.md"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={handleLoadTemplate}
                className="px-3 py-1.5 text-xs font-bold bg-amber-400 hover:bg-amber-300 text-amber-950 rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Load Sample SPPU Paper
              </button>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
          {/* TAB 0: PDF DRAG & DROP AND PARSER */}
          {activeTab === "pdf" && (
            <div className="space-y-6">
              {/* Dropzone Container */}
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-8 sm:p-12 text-center transition-all cursor-pointer relative ${
                  dragActive
                    ? "border-blue-500 bg-blue-50 scale-[1.01]"
                    : "border-slate-300 hover:border-blue-400 bg-white hover:bg-blue-50/30"
                }`}
              >
                {isExtractingPdf ? (
                  <div className="flex flex-col items-center justify-center py-6">
                    <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                    <h4 className="text-base font-bold text-slate-800">
                      Extracting SPPU Exam Questions from PDF...
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 max-w-md">
                      Analyzing university headers, question numbers, OR alternatives, and marks brackets...
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 mb-4 shadow-sm">
                      <UploadCloud className="w-8 h-8" />
                    </div>
                    <h4 className="text-lg font-black text-slate-800 tracking-tight">
                      Upload SPPU Question Paper PDF
                    </h4>
                    <p className="text-xs text-slate-500 mt-1.5 max-w-md">
                      Drag and drop your Pune University exam paper (In-Sem or End-Sem), or click to browse from your computer.
                    </p>
                    <div className="flex items-center gap-2 mt-4 text-[11px] font-semibold text-slate-400">
                      <span className="bg-rose-50 text-rose-700 px-2 py-0.5 rounded-md border border-rose-200 font-bold">
                        PDF
                      </span>
                      <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200">
                        TXT
                      </span>
                      <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200">
                        MD
                      </span>
                      <span>• SPPU Official Format</span>
                    </div>

                    <button
                      type="button"
                      className="mt-6 px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md shadow-blue-500/20 transition-all pointer-events-none"
                    >
                      Browse PDF Document
                    </button>
                  </div>
                )}
              </div>

              {/* Extracted Stats Card */}
              {stats && !isExtractingPdf && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h5 className="text-sm font-bold text-emerald-950">
                          {uploadedPdfName || "Question Paper"} Parsed Successfully
                        </h5>
                        <p className="text-xs text-emerald-700 mt-0.5">
                          Extracted {stats.totalQuestions} questions across SPPU examination sections with {stats.totalMarks} total marks.
                        </p>
                      </div>
                    </div>

                    <span className="text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-1 rounded-lg">
                      Ready to Index
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-4 pt-4 border-t border-emerald-200/60 text-xs">
                    <div>
                      <span className="text-[10px] font-bold text-emerald-600 uppercase">Branch</span>
                      <p className="font-bold text-emerald-950 mt-0.5 truncate" title={branch}>{branch}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-emerald-600 uppercase">Subject</span>
                      <p className="font-bold text-emerald-950 uppercase mt-0.5">{subject}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-emerald-600 uppercase">Academic Year</span>
                      <p className="font-bold text-emerald-950 mt-0.5">SPPU ({examYear})</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-emerald-600 uppercase">Exam Type</span>
                      <p className="font-bold text-emerald-950 mt-0.5">{examType}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-emerald-600 uppercase">Questions</span>
                      <p className="font-bold text-emerald-950 mt-0.5">{stats.totalQuestions} Questions</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2.5 mt-4 pt-3 border-t border-emerald-200/60">
                    <button
                      type="button"
                      onClick={() => setActiveTab("builder")}
                      className="px-3.5 py-2 text-xs font-bold text-emerald-900 bg-white hover:bg-emerald-100/50 border border-emerald-300 rounded-xl transition-all flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Inspect / Edit in Builder
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("preview")}
                      className="px-3.5 py-2 text-xs font-bold text-emerald-900 bg-white hover:bg-emerald-100/50 border border-emerald-300 rounded-xl transition-all flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Live University Preview
                    </button>
                    <button
                      type="button"
                      onClick={handleFormSubmit}
                      disabled={submitting}
                      className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {submitting ? "Indexing..." : "Upload & Index Paper Now"}
                    </button>
                  </div>
                </div>
              )}

              {/* Template Suggestion */}
              <div className="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-blue-900">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>
                    Don't have a PDF right now? Load an official <strong>SPPU Question Paper template</strong> for {subject.toUpperCase()}.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLoadTemplate}
                  className="px-3 py-1.5 font-bold text-[11px] bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all shrink-0 self-start sm:self-auto"
                >
                  Load SPPU Template
                </button>
              </div>
            </div>
          )}
          {/* TAB 1: STRUCTURED BUILDER */}
          {activeTab === "builder" && (
            <div className="space-y-6">
              <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 text-xs text-blue-800 flex items-start gap-2.5">
                <span className="font-bold uppercase tracking-wider bg-blue-600 text-white px-1.5 py-0.5 rounded text-[10px]">
                  Format Note
                </span>
                <p>
                  Input questions following the SPPU Examination format with question numbers, marks, and optional <strong>OR</strong> alternative pairs (e.g., Answer Q1 or Q2).
                </p>
              </div>

              {groups.map((group, gIdx) => (
                <div
                  key={group.id}
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden"
                >
                  <div className="bg-slate-100/80 border-b border-slate-200 px-5 py-3 flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-slate-700">
                      Section {gIdx + 1}: {group.title}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 bg-white px-2.5 py-1 rounded-md border border-slate-200">
                      Standard SPPU 16 Marks Unit Pair
                    </span>
                  </div>

                  <div className="p-5 space-y-4">
                    {/* Choice A Questions */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-blue-600 uppercase tracking-wide">
                          Question Choice A
                        </span>
                        <button
                          type="button"
                          onClick={() => addQuestionToA(group.id)}
                          className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1 hover:underline"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Sub-question
                        </button>
                      </div>

                      {group.questionsA.map((q) => (
                        <div
                          key={q.id}
                          className="flex items-start gap-3 p-3 bg-slate-50/80 border border-slate-200 rounded-xl"
                        >
                          <input
                            type="text"
                            value={q.qNum}
                            onChange={(e) =>
                              updateQuestionA(group.id, q.id, "qNum", e.target.value)
                            }
                            className="w-20 font-bold font-mono text-xs text-slate-800 bg-white border border-slate-200 rounded-lg p-2 text-center"
                          />
                          <textarea
                            rows={2}
                            value={q.text}
                            onChange={(e) =>
                              updateQuestionA(group.id, q.id, "text", e.target.value)
                            }
                            placeholder="Enter question text (e.g. Explain Servlet Lifecycle with lifecycle methods...)"
                            className="flex-1 text-xs text-slate-800 bg-white border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={1}
                              max={16}
                              value={q.marks}
                              onChange={(e) =>
                                updateQuestionA(
                                  group.id,
                                  q.id,
                                  "marks",
                                  parseInt(e.target.value, 10) || 8
                                )
                              }
                              className="w-14 font-mono font-bold text-xs text-slate-800 bg-white border border-slate-200 rounded-lg p-2 text-center"
                            />
                            <span className="text-[10px] font-bold text-slate-400">Marks</span>
                          </div>
                          {group.questionsA.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeQuestionFromA(group.id, q.id)}
                              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {/* OR Separator */}
                    {group.orGroup && (
                      <div className="relative py-2 flex items-center justify-center">
                        <div className="border-t border-dashed border-slate-300 w-full absolute" />
                        <span className="relative bg-amber-100 text-amber-800 font-black text-[11px] uppercase tracking-wider px-4 py-1 rounded-full border border-amber-300 shadow-sm">
                          --- OR ---
                        </span>
                      </div>
                    )}

                    {/* Choice B Questions */}
                    {group.orGroup && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-wide">
                            Question Choice B (Alternative Option)
                          </span>
                          <button
                            type="button"
                            onClick={() => addQuestionToB(group.id)}
                            className="text-xs text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1 hover:underline"
                          >
                            <Plus className="w-3.5 h-3.5" /> Add Sub-question
                          </button>
                        </div>

                        {group.questionsB.map((q) => (
                          <div
                            key={q.id}
                            className="flex items-start gap-3 p-3 bg-slate-50/80 border border-slate-200 rounded-xl"
                          >
                            <input
                              type="text"
                              value={q.qNum}
                              onChange={(e) =>
                                updateQuestionB(group.id, q.id, "qNum", e.target.value)
                              }
                              className="w-20 font-bold font-mono text-xs text-slate-800 bg-white border border-slate-200 rounded-lg p-2 text-center"
                            />
                            <textarea
                              rows={2}
                              value={q.text}
                              onChange={(e) =>
                                updateQuestionB(group.id, q.id, "text", e.target.value)
                              }
                              placeholder="Enter alternative question text..."
                              className="flex-1 text-xs text-slate-800 bg-white border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min={1}
                                max={16}
                                value={q.marks}
                                onChange={(e) =>
                                  updateQuestionB(
                                    group.id,
                                    q.id,
                                    "marks",
                                    parseInt(e.target.value, 10) || 8
                                  )
                                }
                                className="w-14 font-mono font-bold text-xs text-slate-800 bg-white border border-slate-200 rounded-lg p-2 text-center"
                              />
                              <span className="text-[10px] font-bold text-slate-400">Marks</span>
                            </div>
                            {group.questionsB.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeQuestionFromB(group.id, q.id)}
                                className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 2: RAW TEXT */}
          {activeTab === "raw" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Raw SPPU Examination Paper Content
                </label>
                <button
                  type="button"
                  onClick={handleLoadTemplate}
                  className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Insert Standard SPPU Template
                </button>
              </div>

              <textarea
                rows={16}
                value={rawContent}
                onChange={(e) => setRawContent(e.target.value)}
                placeholder="Paste the full question paper content with Question numbers, marks, and university headings..."
                className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-xs font-mono leading-relaxed text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-inner"
                required
              />
            </div>
          )}

          {/* TAB 3: SPPU AUTHENTIC PAPER PREVIEW */}
          {activeTab === "preview" && (
            <div className="bg-white p-8 rounded-2xl border-2 border-slate-300 shadow-lg font-serif text-slate-900 max-w-3xl mx-auto space-y-6">
              {/* Official SPPU Examination Header */}
              <div className="text-center border-b-2 border-slate-800 pb-4">
                <div className="flex items-center justify-between text-[11px] font-sans text-slate-600 mb-2">
                  <span>[Total No. of Questions : 8]</span>
                  <span>[Total No. of Pages : 2]</span>
                </div>

                <div className="flex items-center justify-end mb-2">
                  <div className="flex items-center gap-1 text-[11px] font-sans font-bold">
                    <span>Seat No.:</span>
                    <div className="flex border border-slate-700 divide-x divide-slate-700 bg-slate-50">
                      {[...Array(8)].map((_, i) => (
                        <span key={i} className="w-4 h-4 inline-block text-center text-[10px]">
                          &nbsp;
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <h2 className="text-lg font-extrabold tracking-wide uppercase">
                  SAVITRIBAI PHULE PUNE UNIVERSITY
                </h2>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  {branch.includes("First Year") || branch.includes("FE")
                    ? "F.E. (Common for All Engineering Branches)"
                    : `B.E. / T.E. (${branch})`}{" "}
                  Examination — {examYear}
                </p>
                <h1 className="text-base font-black uppercase text-blue-900 my-1">
                  {subject.toUpperCase()} (SPPU Course)
                </h1>

                <div className="flex items-center justify-between text-xs font-sans font-bold mt-2 pt-2 border-t border-slate-200">
                  <span>Time : {examType === "In Sem" ? "1 Hour" : "2.5 Hours"}</span>
                  <span>[Max. Marks : {examType === "In Sem" ? "30" : "70"}]</span>
                </div>
              </div>

              {/* Candidate Instructions */}
              <div className="text-xs font-sans bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1 text-slate-700">
                <p className="font-bold">Instructions to the candidates:</p>
                <ol className="list-decimal pl-5 space-y-0.5 text-[11px]">
                  <li>Answer Q.1 or Q.2, Q.3 or Q.4, Q.5 or Q.6, Q.7 or Q.8.</li>
                  <li>Neat diagrams must be drawn wherever necessary.</li>
                  <li>Figures to the right indicate full marks.</li>
                  <li>Assume suitable data, if necessary.</li>
                </ol>
              </div>

              {/* Rendered Questions */}
              <div className="space-y-6 pt-2 font-sans">
                {groups.map((group, idx) => (
                  <div key={group.id} className="space-y-4">
                    <div className="space-y-3">
                      {group.questionsA.map((q) => (
                        <div key={q.id} className="flex items-start justify-between gap-4 text-xs">
                          <div className="flex items-start gap-2 flex-1">
                            <span className="font-bold min-w-14">{q.qNum}</span>
                            <span className="text-slate-800 leading-relaxed">
                              {q.text || "(Question text not provided yet)"}
                            </span>
                          </div>
                          <span className="font-bold font-mono text-slate-900 min-w-8 text-right">
                            [{q.marks}]
                          </span>
                        </div>
                      ))}
                    </div>

                    {group.orGroup && (
                      <div className="text-center my-4">
                        <span className="font-bold text-xs uppercase tracking-widest text-slate-500">
                          --- OR ---
                        </span>
                      </div>
                    )}

                    {group.orGroup && (
                      <div className="space-y-3">
                        {group.questionsB.map((q) => (
                          <div
                            key={q.id}
                            className="flex items-start justify-between gap-4 text-xs"
                          >
                            <div className="flex items-start gap-2 flex-1">
                              <span className="font-bold min-w-14">{q.qNum}</span>
                              <span className="text-slate-800 leading-relaxed">
                                {q.text || "(Question text not provided yet)"}
                              </span>
                            </div>
                            <span className="font-bold font-mono text-slate-900 min-w-8 text-right">
                              [{q.marks}]
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {idx < groups.length - 1 && <hr className="border-slate-300 my-4" />}
                  </div>
                ))}
              </div>

              <div className="text-center pt-6 border-t border-slate-300 text-[11px] text-slate-500 font-sans">
                *** End of Question Paper ***
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-white border-t border-slate-200 p-4 px-6 flex items-center justify-between">
          <div className="text-xs text-slate-500 flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>Ready to index into SPPU PYQ Intelligence Matrix</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleFormSubmit}
              disabled={submitting}
              className="px-6 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-lg shadow-blue-500/25 flex items-center gap-2 disabled:opacity-50 transition-all"
            >
              <Upload className="w-4 h-4" />
              {submitting ? "Analyzing & Indexing..." : "Upload & Analyze Paper"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SPPUQuestionPaperModal;

