// ============================================================
// Team & Platform Metadata
// All developer images live in src/assets/team/
// ============================================================

import jayAvguneImg from "../assets/team/jay-avgune.jpg";
import jayeshGujarImg from "../assets/team/jayesh-gujar.png";
import varadGaikwadImg from "../assets/team/varad-gaikwad.png";
import vedantGaikwadImg from "../assets/team/vedant-gaikwad.png";

export const PROJECT_INFO = {
  title: "SmartPrep AI",
  subtitle: "AI-Powered Examination Intelligence & PYQ Prediction Platform",
  abstract:
    "SmartPrep AI is an intelligent academic preparation platform engineered for engineering students across all branches. It combines automated PDF question paper parsing, historical PYQ frequency analysis, AI-generated 8-mark model answers, interactive mock tests, and passing/SGPA calculators into a unified web portal.",
  techStack: [
    { name: "React 19 + TypeScript", category: "Frontend" },
    { name: "Tailwind CSS + Recharts", category: "UI & Analytics" },
    { name: "Node.js + Express", category: "Backend API" },
    { name: "MongoDB + Redis", category: "Database & Cache" },
    { name: "Google Gemini AI", category: "Generative AI" },
    { name: "PDF.js / PDFKit", category: "Document Engine" },
  ],
};

export const DEVELOPER_TEAM = [
  {
    name: "Varad Gaikwad",
    role: "Full-Stack Developer",
    image: varadGaikwadImg,
    github: "https://github.com/Code-With-Varad",
    linkedin: "https://www.linkedin.com/in/varad-gaikwad-4641a8272",
    email: "varadgaikwad455@gmail.com",
  },
  {
    name: "Jayesh Gujar",
    role: "Full-Stack Developer",
    image: jayeshGujarImg,
    github: "https://github.com/JayeshGujar327",
    linkedin: "https://www.linkedin.com/in/jayesh-gujar-943626315",
    email: "gujarj327@gmail.com",
  },
  {
    name: "Jay Avgune",
    role: "Full-Stack Developer",
    image: jayAvguneImg,
    github: "https://github.com/jayavgune18",
    linkedin: "https://www.linkedin.com/in/jay-avgune-1316b323a/",
    email: "avgunejay@gmail.com",
  },
  {
    name: "Vedant Gaikwad",
    role: "Generative Ai Engineer",
    image: vedantGaikwadImg,
    github: "#",
    linkedin: "https://www.linkedin.com/in/vedant-gaikwad-388b7b348",
    email: "#",
  },
];
