import toast from "react-hot-toast";

/**
 * Copies text to clipboard and triggers a toast notification
 */
export const copyToClipboard = async (text, message = "Copied to clipboard!") => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand("copy");
      textArea.remove();
    }

    toast.success(message);
    return true;
  } catch (err) {
    console.error("Failed to copy:", err);
    toast.error("Failed to copy to clipboard");
    return false;
  }
};

/**
 * Downloads a raw string or JSON as a file
 */
export const downloadFile = (content, filename, mimeType = "text/plain") => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Truncates text with ellipsis if length exceeds limit
 */
export const truncateText = (str = "", maxLength = 100) => {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + "...";
};
