import { useEffect } from "react";

export const useDocumentTitle = (title, suffix = "SPPU SmartPrep AI") => {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title ? `${title} • ${suffix}` : suffix;
    return () => {
      document.title = prevTitle;
    };
  }, [title, suffix]);
};

export default useDocumentTitle;
