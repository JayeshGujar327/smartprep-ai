/**
 * Formats a subject name into Title Case
 */
export const formatSubjectName = (str = "") => {
  return str
    .split(/[-_\s]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

/**
 * Formats timestamps into a readable 12-hour format (e.g. 10:30 AM)
 */
export const formatTime = (date = new Date()) => {
  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

/**
 * Formats exam year & session display
 */
export const formatExamLabel = (year, term = "End Sem") => {
  return `SPPU ${term} Exam • ${year}`;
};

/**
 * Calculates percentage from score and total
 */
export const calculatePercentage = (score, total) => {
  if (!total || total === 0) return 0;
  return Math.round((score / total) * 100);
};
