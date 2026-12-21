import { Loader2 } from "lucide-react";

export function Spinner({ size = "md", className = "" }) {
  const sizeMap = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
    xl: "w-12 h-12",
  };

  return (
    <Loader2
      className={`animate-spin text-blue-600 ${sizeMap[size] || sizeMap.md} ${className}`}
    />
  );
}

export function PageLoader({ text = "Loading SPPU Exam Intelligence..." }) {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 gap-3">
      <div className="relative">
        <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center animate-pulse">
          <Spinner size="lg" />
        </div>
      </div>
      <p className="text-sm font-medium text-slate-500 animate-pulse">{text}</p>
    </div>
  );
}

export default Spinner;
