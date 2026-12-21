import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { AI_TOOLS_NAV, PRACTICE_NAV } from "../../constants/navigation";
import {
  Sparkles,
  LayoutDashboard,
  BarChart3,
  User,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  ArrowRight,
  BookOpen,
  CreditCard,
  Users,
} from "lucide-react";

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();

  // "ai-tools" | "practice" | "profile" | null
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navContainerRef = useRef(null);

  // Close menus on route change
  useEffect(() => {
    setActiveDropdown(null);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Click outside and Escape key handler
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (navContainerRef.current && !navContainerRef.current.contains(event.target)) {
        setActiveDropdown(null);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setActiveDropdown(null);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    if (path === "/syllabus" || path === "/subjects") {
      return (
        location.pathname === "/syllabus" ||
        location.pathname === "/subjects" ||
        location.pathname === "/syllabus-explorer"
      );
    }
    return location.pathname.startsWith(path);
  };

  const isAiToolsActive = AI_TOOLS_NAV.some((item) => isActive(item.path));
  const isPracticeActive = PRACTICE_NAV.some((item) => isActive(item.path));

  const toggleDropdown = (name) => {
    setActiveDropdown((prev) => (prev === name ? null : name));
  };

  const handleLogout = () => {
    setActiveDropdown(null);
    setMobileMenuOpen(false);
    logout();
  };

  return (
    <>
      <nav
        ref={navContainerRef}
        className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs transition-all"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* 1. Left: Brand Logo (Clean & Compact) */}
            <Link
              to="/"
              className="flex items-center gap-2.5 group focus:outline-hidden shrink-0"
              aria-label="SmartPrep AI Home"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-700 bg-clip-text text-transparent">
                    SmartPrep AI
                  </span>
                  <span className="hidden sm:inline-block px-1.5 py-0.2 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200/70">
                    SPPU AI
                  </span>
                </div>
              </div>
            </Link>

            {/* 2. Center: Desktop Clean Navigation (Only 4 Uncongested Items) */}
            <div className="hidden lg:flex items-center gap-2">
              {/* Link 1: Dashboard / Home */}
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive("/dashboard")
                      ? "bg-blue-50 text-blue-700 font-bold border border-blue-200/80 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                  }`}
                >
                  <LayoutDashboard className={`w-4 h-4 ${isActive("/dashboard") ? "text-blue-700" : "text-indigo-600"}`} />
                  <span>Dashboard</span>
                </Link>
              ) : (
                <Link
                  to="/"
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold transition-all ${
                    isActive("/")
                      ? "bg-blue-50 text-blue-700 font-bold border border-blue-200/80 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                  }`}
                >
                  <Sparkles className={`w-4 h-4 ${isActive("/") ? "text-blue-700" : "text-indigo-600"}`} />
                  <span>Home</span>
                </Link>
              )}

              {/* Link 2: PYQ Analyzer (Direct Flagship Link) */}
              <Link
                to="/pyq-analyzer"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive("/pyq-analyzer")
                    ? "bg-blue-50 text-blue-700 font-bold border border-blue-200/80 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
              >
                <BarChart3 className={`w-4 h-4 ${isActive("/pyq-analyzer") ? "text-blue-700" : "text-blue-600"}`} />
                <span>PYQ Analyzer</span>
              </Link>

              {/* Link 3: AI Tools Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => toggleDropdown("ai-tools")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold transition-all cursor-pointer focus:outline-hidden ${
                    activeDropdown === "ai-tools" || isAiToolsActive
                      ? "bg-blue-50 text-blue-700 font-bold border border-blue-200/80 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent"
                  }`}
                  aria-expanded={activeDropdown === "ai-tools"}
                >
                  <Sparkles className={`w-4 h-4 ${isAiToolsActive ? "text-blue-700" : "text-violet-600"}`} />
                  <span>AI Tools</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      activeDropdown === "ai-tools" ? "rotate-180 text-blue-600" : "text-slate-400"
                    }`}
                  />
                </button>

                {activeDropdown === "ai-tools" && (
                  <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      SPPU AI Intelligence
                    </div>
                    {AI_TOOLS_NAV.map((tool) => {
                      const Icon = tool.icon;
                      const active = isActive(tool.path);
                      return (
                        <Link
                          key={tool.path}
                          to={tool.path}
                          onClick={() => setActiveDropdown(null)}
                          className={`flex items-start gap-3 p-2.5 rounded-xl transition-all ${
                            active
                              ? "bg-blue-50/90 text-blue-700"
                              : "hover:bg-slate-50 text-slate-700"
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${tool.bg} ${tool.color}`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold text-slate-900">{tool.name}</div>
                            <div className="text-[11px] text-slate-500 leading-tight mt-0.5 truncate">
                              {tool.desc}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Link 4: Exam Prep & Syllabus Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => toggleDropdown("practice")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold transition-all cursor-pointer focus:outline-hidden ${
                    activeDropdown === "practice" || isPracticeActive
                      ? "bg-blue-50 text-blue-700 font-bold border border-blue-200/80 shadow-2xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 border border-transparent"
                  }`}
                  aria-expanded={activeDropdown === "practice"}
                >
                  <BookOpen className={`w-4 h-4 ${isPracticeActive ? "text-blue-700" : "text-amber-600"}`} />
                  <span>Exam Prep</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      activeDropdown === "practice" ? "rotate-180 text-blue-600" : "text-slate-400"
                    }`}
                  />
                </button>

                {activeDropdown === "practice" && (
                  <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Practice & Syllabus
                    </div>
                    {PRACTICE_NAV.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.path);
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setActiveDropdown(null)}
                          className={`flex items-start gap-3 p-2.5 rounded-xl transition-all ${
                            active
                              ? "bg-blue-50/90 text-blue-700"
                              : "hover:bg-slate-50 text-slate-700"
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${item.bg} ${item.color}`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold text-slate-900">{item.name}</div>
                            <div className="text-[11px] text-slate-500 leading-tight mt-0.5 truncate">
                              {item.desc}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Link 5: About Team & Project */}
              <Link
                to="/about"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive("/about")
                    ? "bg-blue-50 text-blue-700 font-bold border border-blue-200/80 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
              >
                <Users className={`w-4 h-4 ${isActive("/about") ? "text-blue-700" : "text-indigo-600"}`} />
                <span>About Team</span>
              </Link>
            </div>

            {/* 3. Right: Auth Actions or Sleek Profile Dropdown */}
            <div className="hidden lg:flex items-center gap-3">
              {isAuthenticated ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => toggleDropdown("profile")}
                    className={`flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border transition-all cursor-pointer focus:outline-hidden ${
                      activeDropdown === "profile" || isActive("/profile")
                        ? "bg-blue-50 border-blue-300 ring-2 ring-blue-100"
                        : "bg-slate-100/80 hover:bg-slate-200/80 border-slate-200/90 text-slate-700"
                    }`}
                    aria-expanded={activeDropdown === "profile"}
                  >
                    <div className="relative w-7 h-7 rounded-full overflow-hidden bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-xs font-bold shrink-0">
                      {user?.name ? user.name.charAt(0).toUpperCase() : <User className="w-3.5 h-3.5" />}
                      <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
                    </div>

                    <span className="text-xs font-bold text-slate-700 max-w-[100px] truncate">
                      {user?.name || "Student"}
                    </span>

                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${
                        activeDropdown === "profile" ? "rotate-180 text-blue-600" : ""
                      }`}
                    />
                  </button>

                  {activeDropdown === "profile" && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200/80 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                      <div className="px-4 py-3 border-b border-slate-100">
                        <div className="flex items-center gap-2.5 mb-1.5">
                          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                            {user?.name ? user.name.charAt(0).toUpperCase() : "S"}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-slate-900 truncate">
                              {user?.name || "SPPU Student"}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {user?.email || "student@sppu.ac.in"}
                            </p>
                          </div>
                        </div>
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                          <ShieldCheck className="w-3 h-3" />
                          <span>SPPU Portal • Active</span>
                        </div>
                      </div>

                      <div className="py-1">
                        <Link
                          to="/dashboard"
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-slate-500" />
                          <span>Study Dashboard</span>
                        </Link>
                        <Link
                          to="/profile"
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                        >
                          <User className="w-4 h-4 text-slate-500" />
                          <span>My Profile & Cloud Storage</span>
                        </Link>
                        <Link
                          to="/billing"
                          onClick={() => setActiveDropdown(null)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                        >
                          <CreditCard className="w-4 h-4 text-slate-500" />
                          <span>Subscription & Plan Quotas</span>
                        </Link>
                        <Link
                          to="/pyq-analyzer"
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-colors"
                        >
                          <BarChart3 className="w-4 h-4 text-slate-500" />
                          <span>PYQ Exam Matrix</span>
                        </Link>
                      </div>

                      <div className="pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4 text-rose-500" />
                          <span>Log Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    className="text-xs font-bold text-slate-700 hover:text-blue-600 px-3 py-1.5 rounded-xl hover:bg-slate-100 transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 px-3.5 py-1.5 rounded-xl shadow-xs transition-all flex items-center gap-1"
                  >
                    <span>Register</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>

            {/* 4. Mobile & Tablet Hamburger Toggle */}
            <div className="flex lg:hidden items-center gap-2">
              {isAuthenticated && (
                <Link
                  to="/profile"
                  className="w-8 h-8 rounded-full overflow-hidden bg-blue-600 text-white flex items-center justify-center text-xs font-bold shadow-xs"
                  title="Profile"
                >
                  {user?.name ? user.name.charAt(0).toUpperCase() : <User className="w-3.5 h-3.5" />}
                </Link>
              )}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer focus:outline-hidden"
                aria-label="Toggle Mobile Menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer (Organized in Clean Groups) */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />

          <div className="fixed inset-y-0 right-0 w-full max-w-sm bg-white shadow-2xl flex flex-col z-50 overflow-y-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-extrabold text-base text-slate-900">SmartPrep AI</div>
                  <div className="text-[10px] text-slate-400 font-semibold">SPPU Exam Platform</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Authenticated User Card */}
            {isAuthenticated ? (
              <div className="p-4 mx-4 mt-4 rounded-2xl bg-gradient-to-br from-blue-50/90 to-indigo-50/80 border border-blue-100/80">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                    {user?.name ? user.name.charAt(0).toUpperCase() : "S"}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-slate-900 text-sm truncate">
                      {user?.name || "SPPU Student"}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {user?.email || "student@sppu.ac.in"}
                    </div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between pt-2.5 border-t border-blue-200/50 text-xs">
                  <span className="font-semibold text-blue-700">SPPU Engineering</span>
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="font-bold text-blue-600 hover:text-blue-800 underline"
                  >
                    My Account →
                  </Link>
                </div>
              </div>
            ) : null}

            {/* Mobile Nav Links Grouped */}
            <div className="flex-1 px-4 py-4 space-y-4">
              {/* Core Hub */}
              <div>
                <div className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Main Portal
                </div>
                <div className="space-y-1">
                  <Link
                    to={isAuthenticated ? "/dashboard" : "/"}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      isActive(isAuthenticated ? "/dashboard" : "/")
                        ? "bg-blue-50 text-blue-700 font-bold"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                      <LayoutDashboard className="w-4 h-4" />
                    </div>
                    <span>{isAuthenticated ? "Dashboard" : "Home"}</span>
                  </Link>

                  <Link
                    to="/pyq-analyzer"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      isActive("/pyq-analyzer")
                        ? "bg-blue-50 text-blue-700 font-bold"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                      <BarChart3 className="w-4 h-4" />
                    </div>
                    <span>PYQ Analyzer & Predictor</span>
                  </Link>
                </div>
              </div>

              {/* AI Intelligence */}
              <div>
                <div className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  SPPU AI Tools
                </div>
                <div className="space-y-1">
                  {AI_TOOLS_NAV.map((tool) => {
                    const Icon = tool.icon;
                    const active = isActive(tool.path);
                    return (
                      <Link
                        key={tool.path}
                        to={tool.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                          active ? "bg-blue-50 text-blue-700 font-bold" : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center ${tool.bg} ${tool.color}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div>{tool.name}</div>
                          <div className="text-[11px] text-slate-400 font-normal leading-tight">
                            {tool.desc}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Practice & Resources */}
              <div>
                <div className="px-2 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Exam Practice & Syllabus
                </div>
                <div className="space-y-1">
                  {PRACTICE_NAV.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.path);
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                          active ? "bg-blue-50 text-blue-700 font-bold" : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center ${item.bg} ${item.color}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div>{item.name}</div>
                          <div className="text-[11px] text-slate-400 font-normal leading-tight">
                            {item.desc}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                  <Link
                    to="/about"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      isActive("/about") ? "bg-blue-50 text-blue-700 font-bold" : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-indigo-50 text-indigo-600">
                      <Users className="w-4 h-4" />
                    </div>
                    <div>
                      <div>About Team</div>
                      <div className="text-[11px] text-slate-400 font-normal leading-tight">
                        Meet our 4 developers & their roles
                      </div>
                    </div>
                  </Link>
                </div>
              </div>
            </div>

            {/* Mobile Drawer Bottom */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/50">
              {isAuthenticated ? (
                <div className="space-y-2">
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center justify-center gap-2 text-xs font-bold text-slate-700 bg-white border border-slate-200 py-2.5 rounded-xl hover:bg-slate-50 transition-colors shadow-2xs"
                  >
                    <User className="w-4 h-4 text-slate-500" />
                    <span>My Profile & Cloud Storage</span>
                  </Link>
                  <Link
                    to="/billing"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center justify-center gap-2 text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 py-2.5 rounded-xl hover:bg-blue-100 transition-colors"
                  >
                    <CreditCard className="w-4 h-4 text-blue-600" />
                    <span>Subscription Plans & Quotas</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 py-2.5 rounded-xl transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 py-2.5 rounded-xl transition-colors shadow-2xs"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-center text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 py-2.5 rounded-xl shadow-xs transition-colors"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
