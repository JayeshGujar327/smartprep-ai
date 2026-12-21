import { Link } from "react-router-dom";
import { Sparkles, ArrowLeft, Home, BarChart3, HelpCircle } from "lucide-react";
import Button from "../../components/common/Button";

export function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center p-6 text-center">
      <div className="max-w-md w-full">
        <div className="relative inline-flex items-center justify-center mb-6">
          <div className="w-24 h-24 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200/80 shadow-md">
            <span className="text-4xl font-black">404</span>
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-violet-600 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-4 h-4" />
          </div>
        </div>

        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm text-slate-500 leading-relaxed">
          The exam section or syllabus topic you are looking for doesn't exist or has been relocated in the SPPU curriculum.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/dashboard" className="w-full sm:w-auto">
            <Button icon={Home} fullWidth>
              Return to Dashboard
            </Button>
          </Link>
          <Link to="/pyq-analyzer" className="w-full sm:w-auto">
            <Button variant="outline" icon={BarChart3} fullWidth>
              PYQ Analyzer
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default NotFound;
