import { Link } from "react-router-dom";
import { Sparkles, Heart, Shield, BookOpen } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-slate-200/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="md:col-span-1 space-y-3">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xs">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-lg bg-gradient-to-r from-blue-700 to-indigo-700 bg-clip-text text-transparent">
                SmartPrep AI
              </span>
            </Link>
            <p className="text-xs text-slate-500 leading-relaxed">
              AI-powered exam intelligence platform exclusively customized for Savitribai Phule Pune University (SPPU) engineering students.
            </p>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-[11px] font-semibold text-blue-700">
              <Shield className="w-3 h-3" />
              SPPU Curriculum Aligned
            </div>
          </div>

          {/* Quick Study Modules */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Study Modules
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <Link to="/pyq-analyzer" className="hover:text-blue-600 transition-colors">
                  PYQ Analyzer & Trend Matrix
                </Link>
              </li>
              <li>
                <Link to="/ai-notes" className="hover:text-blue-600 transition-colors">
                  AI Notes & 8-Mark Answers
                </Link>
              </li>
              <li>
                <Link to="/ai-chat" className="hover:text-blue-600 transition-colors">
                  SPPU AI Virtual Tutor
                </Link>
              </li>
              <li>
                <Link to="/mock-tests" className="hover:text-blue-600 transition-colors">
                  In-Sem / End-Sem Mock Tests
                </Link>
              </li>
              <li>
                <Link to="/subjects" className="hover:text-blue-600 transition-colors">
                  Syllabus & Course Explorer
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-blue-600 transition-colors">
                  About Project & 4 Developers
                </Link>
              </li>
            </ul>
          </div>

          {/* Supported Courses */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              Supported Courses
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>Web Technology (310252)</li>
              <li>Database Management Systems (310241)</li>
              <li>Data Science & Big Data (310251)</li>
              <li>Artificial Intelligence (410242)</li>
              <li>Computer Networks & Security (310245)</li>
            </ul>
          </div>

          {/* University Information */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3">
              SPPU Engineering
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed mb-3">
              Designed according to Pune University question paper weightages (In-Sem 30 Marks + End-Sem 70 Marks).
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <BookOpen className="w-3.5 h-3.5" />
              <span>All SPPU Engineering Branches</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            © {currentYear} SPPU SmartPrep AI. Built for Pune University Students.
          </div>
          <div className="flex items-center gap-1 text-slate-500">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline" />
            <span>for academic excellence</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
