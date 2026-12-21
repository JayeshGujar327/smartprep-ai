import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import MainLayout from "../../components/layout/MainLayout";
import { useAuth } from "../../hooks/useAuth";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import {
  getUserProfile,
  updateUserProfile,
  getStorageStats,
  clearStorageCache,
  changeUserPassword,
  getUserSessions,
  revokeSession,
  revokeAllOtherSessions,
  disableAccount,
  deleteAccount,
} from "../../services/userService";
import {
  User,
  Mail,
  Lock,
  HardDrive,
  Smartphone,
  Laptop,
  Monitor,
  LogOut,
  Trash2,
  PowerOff,
  CheckCircle2,
  AlertTriangle,
  Eye,
  EyeOff,
  RefreshCw,
  Sparkles,
  School,
  BookOpen,
  Clock,
  Globe,
  Download,
  Shield,
  KeyRound,
  Layers,
  ArrowRight,
  Database,
  Check,
  X,
  FileText,
  AlertCircle,
  HelpCircle,
  CreditCard,
} from "lucide-react";

// Pre-configured avatar seeds for SPPU engineering students
const AVATAR_PRESETS = [
  { id: "student", label: "Student", url: "https://api.dicebear.com/7.x/bottts/svg?seed=student" },
  { id: "scholar", label: "Scholar", url: "https://api.dicebear.com/7.x/bottts/svg?seed=scholar" },
  { id: "engineer", label: "Engineer", url: "https://api.dicebear.com/7.x/bottts/svg?seed=engineer" },
  { id: "techie", label: "Techie", url: "https://api.dicebear.com/7.x/bottts/svg?seed=techie" },
  { id: "alex", label: "Coder", url: "https://api.dicebear.com/7.x/bottts/svg?seed=alex" },
  { id: "sophia", label: "Sophia", url: "https://api.dicebear.com/7.x/bottts/svg?seed=sophia" },
  { id: "matrix", label: "Matrix", url: "https://api.dicebear.com/7.x/bottts/svg?seed=matrix" },
  { id: "cyber", label: "Cyber", url: "https://api.dicebear.com/7.x/bottts/svg?seed=cyber" },
  { id: "robo", label: "Robo", url: "https://api.dicebear.com/7.x/bottts/svg?seed=robo" },
  { id: "felix", label: "Felix", url: "https://api.dicebear.com/7.x/bottts/svg?seed=felix" },
  { id: "spark", label: "Spark", url: "https://api.dicebear.com/7.x/bottts/svg?seed=spark" },
  { id: "quantum", label: "Quantum", url: "https://api.dicebear.com/7.x/bottts/svg?seed=quantum" },
];

export function Profile() {
  useDocumentTitle("Account Settings & Profile | SPPU SmartPrep AI");
  const { user: authUser, setUser: setAuthUser, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("profile"); // 'profile' | 'storage' | 'security' | 'sessions' | 'options'
  const [loading, setLoading] = useState(true);

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=student",
    college: "",
    branch: "",
    semester: "",
    prn: "",
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [customAvatarUrl, setCustomAvatarUrl] = useState("");
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  // Storage State
  const [storageData, setStorageData] = useState({
    totalLimitBytes: 524288000,
    usedBytes: 48500000,
    availableBytes: 475788000,
    percentUsed: 9.2,
    totalLimitFormatted: "500 MB",
    usedFormatted: "46.2 MB",
    availableFormatted: "453.8 MB",
    tier: "SPPU Student Tier (Active)",
    breakdown: [],
  });
  const [isClearingCache, setIsClearingCache] = useState(false);

  // Password Form State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Connected Devices / Sessions State
  const [sessions, setSessions] = useState([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [sessionActionLoading, setSessionActionLoading] = useState(null);

  // Account Options Modals
  const [showDisableModal, setShowDisableModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState("");
  const [isDisabling, setIsDisabling] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load initial profile, storage and sessions
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Profile
      const profRes = await getUserProfile().catch(() => null);
      if (profRes?.user) {
        setProfileForm({
          name: profRes.user.name || "Student",
          email: profRes.user.email || "student@sppu.edu",
          avatar: profRes.user.avatar || "https://api.dicebear.com/7.x/bottts/svg?seed=student",
          college: profRes.user.college || "Pune Institute of Computer Technology (PICT), SPPU",
          branch: profRes.user.branch || "Computer Engineering",
          semester: profRes.user.semester || "Semester 6 (Third Year TE)",
          prn: profRes.user.prn || "72148902K",
        });
      } else if (authUser) {
        setProfileForm((prev) => ({
          ...prev,
          name: authUser.name || "Student",
          email: authUser.email || "student@sppu.edu",
          avatar: authUser.avatar || prev.avatar,
        }));
      }

      // 2. Fetch Storage
      const storRes = await getStorageStats().catch(() => null);
      if (storRes) {
        setStorageData(storRes);
      }

      // 3. Fetch Sessions
      const sessRes = await getUserSessions().catch(() => null);
      if (sessRes?.sessions) {
        setSessions(sessRes.sessions);
      }
    } catch (err) {
      console.warn("Error loading profile data:", err);
    } finally {
      setLoading(false);
    }
  };

  // --- Handlers for Profile Tab ---
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) {
      toast.error("Name cannot be empty");
      return;
    }
    if (!profileForm.email.trim()) {
      toast.error("Email cannot be empty");
      return;
    }

    setIsSavingProfile(true);
    try {
      const res = await updateUserProfile(profileForm);
      toast.success(res.message || "Profile updated successfully! ✨");
      if (res.user) {
        setAuthUser(res.user);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Failed to update profile";
      toast.error(msg);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSelectAvatar = (url) => {
    setProfileForm((prev) => ({ ...prev, avatar: url }));
    toast.success("Avatar selected! Click 'Save Profile Changes' to persist.");
  };

  const handleCustomAvatarApply = () => {
    if (!customAvatarUrl.trim()) return;
    setProfileForm((prev) => ({ ...prev, avatar: customAvatarUrl.trim() }));
    setCustomAvatarUrl("");
    toast.success("Custom avatar image applied!");
  };

  const handleFileUploadAvatar = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file (JPG, PNG, WebP, SVG)");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image file size should be less than 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setProfileForm((prev) => ({ ...prev, avatar: event.target.result }));
      toast.success("Local photo loaded! Click 'Save Profile Changes' to save.");
    };
    reader.readAsDataURL(file);
  };

  // --- Handlers for Storage Tab ---
  const handleClearCache = async () => {
    setIsClearingCache(true);
    try {
      const res = await clearStorageCache();
      toast.success(res.message || "Cache cleared! Freed up cloud quota.");
      // Refresh storage stats
      const updatedStats = await getStorageStats();
      setStorageData(updatedStats);
    } catch (err) {
      toast.error("Failed to clear storage cache: " + (err.response?.data?.message || err.message));
    } finally {
      setIsClearingCache(false);
    }
  };

  const handleDownloadBackup = () => {
    const backupData = {
      user: profileForm,
      storage: storageData,
      exportTimestamp: new Date().toISOString(),
      platform: "SPPU SmartPrep AI Student Portal",
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sppu-smartprep-profile-${profileForm.prn || "backup"}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Account backup metadata downloaded!");
  };

  // --- Handlers for Password Tab ---
  const calculatePasswordStrength = (pw) => {
    if (!pw) return 0;
    let score = 0;
    if (pw.length >= 6) score += 25;
    if (pw.length >= 10) score += 15;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 25;
    if (/[0-9]/.test(pw)) score += 20;
    if (/[^A-Za-z0-9]/.test(pw)) score += 15;
    return Math.min(score, 100);
  };

  const pwStrength = calculatePasswordStrength(passwordForm.newPassword);

  const getStrengthLabel = (score) => {
    if (score === 0) return { label: "Empty", color: "text-slate-400", bg: "bg-slate-200" };
    if (score < 40) return { label: "Weak", color: "text-rose-500", bg: "bg-rose-500" };
    if (score < 70) return { label: "Fair", color: "text-amber-500", bg: "bg-amber-500" };
    if (score < 90) return { label: "Good", color: "text-blue-500", bg: "bg-blue-500" };
    return { label: "Strong", color: "text-emerald-500", bg: "bg-emerald-500" };
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword) {
      toast.error("Please enter your current password");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("New password and confirm password do not match");
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await changeUserPassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      toast.success(res.message || "Password changed successfully!");
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Failed to change password";
      toast.error(msg);
    } finally {
      setIsChangingPassword(false);
    }
  };

  // --- Handlers for Connected Devices / Sessions ---
  const handleRevokeSession = async (sessionId) => {
    setSessionActionLoading(sessionId);
    try {
      await revokeSession(sessionId);
      toast.success("Device session revoked successfully");
      setSessions((prev) => prev.filter((s) => s.sessionId !== sessionId));
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to revoke session");
    } finally {
      setSessionActionLoading(null);
    }
  };

  const handleRevokeAllOtherSessions = async () => {
    setSessionActionLoading("all");
    try {
      const res = await revokeAllOtherSessions();
      toast.success(res.message || "All other sessions terminated");
      setSessions((prev) => prev.filter((s) => s.isCurrent === true));
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to revoke sessions");
    } finally {
      setSessionActionLoading(null);
    }
  };

  // --- Handlers for Account Options (Logout, Disable, Delete) ---
  const handleDisableAccount = async () => {
    setIsDisabling(true);
    try {
      await disableAccount();
      toast.success("Your account has been deactivated. Signing out...");
      setTimeout(() => {
        logout();
      }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to disable account");
      setIsDisabling(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmationText.trim() !== "DELETE" && deleteConfirmationText.trim() !== profileForm.email) {
      toast.error("Please type 'DELETE' or your email to confirm deletion");
      return;
    }

    setIsDeleting(true);
    try {
      await deleteAccount();
      toast.success("Account permanently deleted. We are sorry to see you go!");
      setTimeout(() => {
        logout();
      }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete account");
      setIsDeleting(false);
    }
  };

  const getDeviceIcon = (deviceName = "", os = "") => {
    const text = (deviceName + " " + os).toLowerCase();
    if (text.includes("mobile") || text.includes("galaxy") || text.includes("phone") || text.includes("android") || text.includes("iphone")) {
      return Smartphone;
    }
    if (text.includes("macbook") || text.includes("laptop")) {
      return Laptop;
    }
    return Monitor;
  };

  return (
    <MainLayout>
      <div className="max-w-7xl w-full mx-auto p-4 md:p-8">
        {/* Profile Hero Header */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-800 text-white p-6 sm:p-8 md:p-10 mb-8 shadow-xl shadow-indigo-500/10">
          {/* Subtle background glow */}
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-blue-400/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-violet-400/20 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6">
            {/* Avatar with status indicator */}
            <div className="relative group shrink-0">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white/10 backdrop-blur-md p-1 border-2 border-white/30 shadow-lg overflow-hidden transition-transform duration-300 group-hover:scale-105">
                <img
                  src={profileForm.avatar}
                  alt={profileForm.name}
                  className="w-full h-full object-cover rounded-xl bg-slate-900/40"
                  onError={(e) => {
                    e.target.src = "https://api.dicebear.com/7.x/bottts/svg?seed=student";
                  }}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("profile");
                  setShowAvatarPicker(true);
                }}
                className="absolute -bottom-2 -right-2 bg-white text-blue-700 hover:bg-blue-50 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md flex items-center gap-1 cursor-pointer transition-all hover:scale-105"
                title="Change Avatar"
              >
                <Sparkles className="w-3 h-3 text-amber-500" />
                Edit
              </button>
            </div>

            {/* User Meta Information */}
            <div className="text-center md:text-left flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold text-blue-100">
                  <School className="w-3.5 h-3.5" />
                  SPPU Engineering
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 backdrop-blur-md text-[11px] font-bold text-emerald-200 border border-emerald-400/30">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Active Student
                </span>
                <span className="text-xs font-mono bg-blue-900/60 px-2 py-0.5 rounded-md text-blue-200 border border-blue-400/20">
                  PRN: {profileForm.prn || "72148902K"}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white truncate">
                {profileForm.name || "Engineering Student"}
              </h1>
              <p className="text-blue-100 text-xs sm:text-sm mt-1 flex flex-wrap items-center justify-center md:justify-start gap-x-3 gap-y-1">
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 opacity-80" /> {profileForm.email}
                </span>
                <span className="hidden sm:inline opacity-60">•</span>
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5 opacity-80" /> {profileForm.branch || "Computer Engineering"}
                </span>
              </p>
              <p className="text-blue-200/90 text-xs mt-1 truncate">
                {profileForm.college || "Pune Institute of Computer Technology (PICT), SPPU"}
              </p>
            </div>

            {/* Quick Storage Meter Pill */}
            <div className="shrink-0 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 text-center md:text-right min-w-[190px]">
              <div className="flex items-center justify-between md:justify-end gap-2 text-xs text-blue-200 font-semibold mb-1">
                <span className="flex items-center gap-1">
                  <HardDrive className="w-3.5 h-3.5 text-blue-300" /> Cloud Storage
                </span>
                <span className="font-bold text-white">{storageData.percentUsed}%</span>
              </div>
              <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden mb-1.5">
                <div
                  className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(storageData.percentUsed, 100)}%` }}
                />
              </div>
              <div className="text-[11px] text-blue-100 flex items-center justify-between gap-2">
                <span>{storageData.usedFormatted} used</span>
                <span className="font-bold text-white">{storageData.availableFormatted} free</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 md:gap-2 overflow-x-auto pb-2 mb-8 border-b border-slate-200/90 scrollbar-none">
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "profile"
                ? "bg-blue-600 text-white shadow-sm shadow-blue-500/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <User className="w-4 h-4" />
            <span>Profile Information</span>
          </button>

          <button
            onClick={() => setActiveTab("storage")}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "storage"
                ? "bg-blue-600 text-white shadow-sm shadow-blue-500/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <HardDrive className="w-4 h-4" />
            <span>Storage & Quota</span>
            <span
              className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                activeTab === "storage" ? "bg-white/20 text-white" : "bg-blue-100 text-blue-700"
              }`}
            >
              {storageData.usedFormatted}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("security")}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "security"
                ? "bg-blue-600 text-white shadow-sm shadow-blue-500/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Password & Security</span>
          </button>

          <button
            onClick={() => setActiveTab("sessions")}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "sessions"
                ? "bg-blue-600 text-white shadow-sm shadow-blue-500/20"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Laptop className="w-4 h-4" />
            <span>Devices & Sessions</span>
            <span
              className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                activeTab === "sessions" ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-700"
              }`}
            >
              {sessions.length || 1}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("options")}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "options"
                ? "bg-rose-600 text-white shadow-sm shadow-rose-500/20"
                : "text-slate-600 hover:text-rose-600 hover:bg-rose-50"
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Account Options</span>
          </button>

          <button
            onClick={() => navigate("/billing")}
            className="flex items-center gap-2 px-4 py-3 rounded-xl font-bold text-sm transition-all whitespace-nowrap text-blue-700 bg-blue-50 hover:bg-blue-100 cursor-pointer border border-blue-200"
          >
            <CreditCard className="w-4 h-4 text-blue-600" />
            <span>Subscription & Quotas</span>
            <span className="text-[10px] font-black px-1.5 py-0.2 rounded-full bg-blue-600 text-white">
              4 Tiers
            </span>
          </button>
        </div>

        {/* ---------------- TAB 1: PROFILE INFO ---------------- */}
        {activeTab === "profile" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Avatar Selector Modal/Drawer */}
            {showAvatarPicker && (
              <div className="bg-gradient-to-tr from-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-indigo-500/20">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-400" />
                      Choose Your Engineering Avatar
                    </h3>
                    <p className="text-xs text-indigo-200">
                      Pick a high-yield study mascot or paste a custom image URL / upload a photo.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowAvatarPicker(false)}
                    className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Avatar Presets Grid */}
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 mb-6">
                  {AVATAR_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectAvatar(preset.url)}
                      className={`relative group p-2 rounded-2xl flex flex-col items-center gap-2 transition-all cursor-pointer ${
                        profileForm.avatar === preset.url
                          ? "bg-blue-600/40 ring-2 ring-blue-400 shadow-md scale-105"
                          : "bg-white/5 hover:bg-white/15 hover:scale-105"
                      }`}
                    >
                      <div className="w-14 h-14 rounded-xl bg-slate-800/80 p-1 overflow-hidden">
                        <img
                          src={preset.url}
                          alt={preset.label}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="text-[11px] font-bold text-slate-200 group-hover:text-white">
                        {preset.label}
                      </span>
                      {profileForm.avatar === preset.url && (
                        <div className="absolute top-1 right-1 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center text-white">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                {/* Custom Avatar URL or Local File Upload */}
                <div className="pt-4 border-t border-white/10 grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-indigo-200 uppercase tracking-wider mb-2">
                      Paste Custom Avatar Image URL
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        placeholder="https://example.com/my-photo.jpg"
                        value={customAvatarUrl}
                        onChange={(e) => setCustomAvatarUrl(e.target.value)}
                        className="flex-1 bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-xs text-white placeholder:text-indigo-300 focus:outline-hidden focus:ring-2 focus:ring-blue-400"
                      />
                      <button
                        type="button"
                        onClick={handleCustomAvatarApply}
                        className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-indigo-200 uppercase tracking-wider mb-2">
                      Or Upload Image from Device (Max 2MB)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUploadAvatar}
                      className="block w-full text-xs text-indigo-200 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-white/20 file:text-white hover:file:bg-white/30 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Main Profile Info Form */}
            <form onSubmit={handleProfileUpdate} className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
              <div className="flex items-center justify-between pb-6 border-b border-slate-100 mb-6">
                <div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <User className="w-5 h-5 text-blue-600" />
                    Personal & Academic Credentials
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update your official SPPU student details. Your name and avatar are visible on mock exam scoreboards.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAvatarPicker(!showAvatarPicker)}
                  className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  {showAvatarPicker ? "Close Avatar Picker" : "Change Profile Mascot"}
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Student Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      placeholder="e.g. Ramesh K. Sharma"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Registered Email Address <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      placeholder="e.g. student@pict.edu"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Used for logging into SPPU SmartPrep AI portal.
                  </p>
                </div>

                {/* SPPU PRN */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    SPPU PRN (Permanent Registration No.)
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={profileForm.prn}
                      onChange={(e) => setProfileForm({ ...profileForm, prn: e.target.value })}
                      placeholder="e.g. 72148902K"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 uppercase font-mono"
                    />
                  </div>
                </div>

                {/* Academic Semester */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Current Academic Year / Semester
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={profileForm.semester}
                      onChange={(e) => setProfileForm({ ...profileForm, semester: e.target.value })}
                      placeholder="e.g. Semester 6 (Third Year TE)"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>

                {/* Engineering Branch */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Branch / Discipline (SPPU)
                  </label>
                  <div className="relative">
                    <BookOpen className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={profileForm.branch}
                      onChange={(e) => setProfileForm({ ...profileForm, branch: e.target.value })}
                      placeholder="e.g. Computer Engineering"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>

                {/* College Name */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Affiliated Engineering College
                  </label>
                  <div className="relative">
                    <School className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={profileForm.college}
                      onChange={(e) => setProfileForm({ ...profileForm, college: e.target.value })}
                      placeholder="e.g. Pune Institute of Computer Technology (PICT), SPPU"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-all shadow-md shadow-blue-500/20 flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isSavingProfile ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Saving Updates...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Save Profile Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ---------------- TAB 2: STORAGE & QUOTA ---------------- */}
        {activeTab === "storage" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Storage Metric Cards */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Total Quota</span>
                  <Database className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-2xl md:text-3xl font-black text-slate-900">
                  {storageData.totalLimitFormatted}
                </div>
                <div className="text-xs text-blue-600 font-semibold mt-1">
                  SPPU Student Tier (500 MB)
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Used Space</span>
                  <HardDrive className="w-4 h-4 text-violet-600" />
                </div>
                <div className="text-2xl md:text-3xl font-black text-violet-700">
                  {storageData.usedFormatted}
                </div>
                <div className="text-xs text-slate-500 font-semibold mt-1">
                  {storageData.percentUsed}% of quota occupied
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Available Free</span>
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl md:text-3xl font-black text-emerald-600">
                  {storageData.availableFormatted}
                </div>
                <div className="text-xs text-emerald-600 font-semibold mt-1">
                  Plenty of space for notes & PYQs
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="flex items-center justify-between text-slate-500 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider">Quota Health</span>
                  <CheckCircle2 className="w-4 h-4 text-cyan-600" />
                </div>
                <div className="text-2xl md:text-3xl font-black text-cyan-700">Optimal</div>
                <div className="text-xs text-slate-500 font-semibold mt-1">
                  Under 50% capacity
                </div>
              </div>
            </div>

            {/* Storage Progress Gauge */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <Layers className="w-5 h-5 text-indigo-600" />
                    Storage Utilization Gauge
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Real-time cloud storage consumed by your PYQ papers, AI revision notes, and exam diagnostics.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleClearCache}
                    disabled={isClearingCache}
                    className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 text-amber-600 ${isClearingCache ? "animate-spin" : ""}`} />
                    Clear Temp Cache (-8.5 MB)
                  </button>
                  <button
                    onClick={handleDownloadBackup}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export Backup
                  </button>
                </div>
              </div>

              {/* Multi-segment progress bar */}
              <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden p-0.5 border border-slate-200 flex">
                <div
                  className="bg-blue-600 h-full rounded-l-full transition-all duration-500"
                  style={{ width: "3.5%" }}
                  title="PYQ Papers: 18.4 MB"
                />
                <div
                  className="bg-violet-600 h-full transition-all duration-500"
                  style={{ width: "4.1%" }}
                  title="AI Notes: 21.6 MB"
                />
                <div
                  className="bg-emerald-500 h-full transition-all duration-500"
                  style={{ width: "1.1%" }}
                  title="AI Chat Logs: 5.6 MB"
                />
                <div
                  className="bg-amber-500 h-full rounded-r-full transition-all duration-500"
                  style={{ width: "0.6%" }}
                  title="Mock Tests: 2.9 MB"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 mt-2 font-medium">
                <div className="flex items-center gap-4 flex-wrap">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> PYQ Papers (18.4 MB)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-violet-600" /> AI 8-Mark Notes (21.6 MB)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> AI Tutor Chats (5.6 MB)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Exam Diagnostics (2.9 MB)
                  </span>
                </div>
                <span className="font-bold text-slate-700">
                  {storageData.usedFormatted} of {storageData.totalLimitFormatted} Used ({storageData.percentUsed}%)
                </span>
              </div>
            </div>

            {/* Storage Breakdown Item Cards */}
            <div className="grid md:grid-cols-2 gap-5">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">SPPU Past Question Papers</h4>
                    <p className="text-xs text-slate-500">14 question papers cached offline</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-slate-900">18.4 MB</span>
                  <span className="block text-[11px] font-bold text-blue-600">38.0% of used</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">AI Generated 8-Mark Notes & PDFs</h4>
                    <p className="text-xs text-slate-500">28 revision study packages</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-slate-900">21.6 MB</span>
                  <span className="block text-[11px] font-bold text-violet-600">44.5% of used</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">AI Tutor Q&A Sessions</h4>
                    <p className="text-xs text-slate-500">42 chat conversations & solutions</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-slate-900">5.6 MB</span>
                  <span className="block text-[11px] font-bold text-emerald-600">11.5% of used</span>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Mock Test Scorecards & Logs</h4>
                    <p className="text-xs text-slate-500">8 diagnostic performance tests</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-slate-900">2.9 MB</span>
                  <span className="block text-[11px] font-bold text-amber-600">6.0% of used</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ---------------- TAB 3: PASSWORD & SECURITY ---------------- */}
        {activeTab === "security" && (
          <div className="max-w-3xl space-y-8 animate-in fade-in duration-200">
            <form onSubmit={handlePasswordChange} className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
              <div className="pb-6 border-b border-slate-100 mb-6">
                <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-blue-600" />
                  Change Account Password
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ensure your account has a strong, unique password to safeguard your SPPU exam notes and test scores.
                </p>
              </div>

              <div className="space-y-5">
                {/* Current Password */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Current Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showCurrentPw ? "text" : "password"}
                      required
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      placeholder="Enter current password"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPw(!showCurrentPw)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showCurrentPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    New Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showNewPw ? "text" : "password"}
                      required
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      placeholder="Minimum 6 characters"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPw(!showNewPw)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showNewPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Password Strength Indicator */}
                  {passwordForm.newPassword && (
                    <div className="mt-3 bg-slate-50 p-3 rounded-xl border border-slate-200/60">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-slate-600">Password Strength:</span>
                        <span className={`font-black ${getStrengthLabel(pwStrength).color}`}>
                          {getStrengthLabel(pwStrength).label}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${getStrengthLabel(pwStrength).bg}`}
                          style={{ width: `${pwStrength}%` }}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 mt-2.5 text-[11px] text-slate-500">
                        <span className={`flex items-center gap-1 ${passwordForm.newPassword.length >= 6 ? "text-emerald-600 font-bold" : ""}`}>
                          {passwordForm.newPassword.length >= 6 ? "✓" : "○"} Min 6 characters
                        </span>
                        <span className={`flex items-center gap-1 ${/[0-9]/.test(passwordForm.newPassword) ? "text-emerald-600 font-bold" : ""}`}>
                          {/[0-9]/.test(passwordForm.newPassword) ? "✓" : "○"} At least 1 number
                        </span>
                        <span className={`flex items-center gap-1 ${/[A-Z]/.test(passwordForm.newPassword) && /[a-z]/.test(passwordForm.newPassword) ? "text-emerald-600 font-bold" : ""}`}>
                          {/[A-Z]/.test(passwordForm.newPassword) && /[a-z]/.test(passwordForm.newPassword) ? "✓" : "○"} Upper & lowercase
                        </span>
                        <span className={`flex items-center gap-1 ${/[^A-Za-z0-9]/.test(passwordForm.newPassword) ? "text-emerald-600 font-bold" : ""}`}>
                          {/[^A-Za-z0-9]/.test(passwordForm.newPassword) ? "✓" : "○"} Special symbol
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm New Password */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Confirm New Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showConfirmPw ? "text" : "password"}
                      required
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      placeholder="Re-enter new password"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPw(!showConfirmPw)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showConfirmPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {passwordForm.confirmPassword && passwordForm.newPassword !== passwordForm.confirmPassword && (
                    <p className="text-xs text-rose-500 font-semibold mt-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" /> Passwords do not match
                    </p>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-all shadow-md shadow-blue-500/20 flex items-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {isChangingPassword ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Updating Password...
                    </>
                  ) : (
                    <>
                      <KeyRound className="w-4 h-4" />
                      Update Password
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ---------------- TAB 4: CONNECTED DEVICES / SESSIONS ---------------- */}
        {activeTab === "sessions" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Header info */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <Laptop className="w-5 h-5 text-blue-600" />
                  Active Connected Devices & Sessions
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  These devices are currently authorized to access your SPPU SmartPrep AI account. You can revoke any unfamiliar session.
                </p>
              </div>
              <button
                onClick={handleRevokeAllOtherSessions}
                disabled={sessionActionLoading === "all" || sessions.filter((s) => !s.isCurrent).length === 0}
                className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {sessionActionLoading === "all" ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <LogOut className="w-3.5 h-3.5 text-rose-600" />
                )}
                Revoke All Other Devices
              </button>
            </div>

            {/* Sessions List */}
            <div className="space-y-3">
              {sessions.map((sess) => {
                const DeviceIcon = getDeviceIcon(sess.deviceName, sess.os);
                return (
                  <div
                    key={sess.sessionId}
                    className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all ${
                      sess.isCurrent
                        ? "border-emerald-300 ring-2 ring-emerald-100"
                        : "border-slate-200/80 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                          sess.isCurrent
                            ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <DeviceIcon className="w-6 h-6" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-slate-900 text-sm truncate">
                            {sess.deviceName}
                          </h4>
                          {sess.isCurrent ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              This Device (Current)
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                              Remote
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                          <span>{sess.browser || "Google Chrome"}</span>
                          <span className="opacity-50">•</span>
                          <span>{sess.os || "Windows 11"}</span>
                          <span className="opacity-50">•</span>
                          <span className="font-mono text-[11px] text-slate-400">
                            {sess.ipAddress || "103.21.124.89"}
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                          <Globe className="w-3 h-3" />
                          <span>{sess.location || "Pune, Maharashtra, India"}</span>
                          <span className="opacity-50">•</span>
                          <span>
                            {sess.isCurrent
                              ? "Active right now"
                              : sess.lastActive
                              ? new Date(sess.lastActive).toLocaleString()
                              : "Recently active"}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 self-end sm:self-center">
                      {sess.isCurrent ? (
                        <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                          Active Session
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRevokeSession(sess.sessionId)}
                          disabled={sessionActionLoading === sess.sessionId}
                          className="bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 hover:border-rose-300 text-xs font-bold px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {sessionActionLoading === sess.sessionId ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="w-3.5 h-3.5" />
                          )}
                          Revoke Access
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ---------------- TAB 5: ACCOUNT OPTIONS (LOGOUT/DISABLE/DELETE) ---------------- */}
        {activeTab === "options" && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Option 1: Standard Logout */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <LogOut className="w-5 h-5 text-slate-700" />
                  Sign Out from this Device
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
                  Ends your current session on this browser. You can log back in anytime with your registered SPPU email and password.
                </p>
              </div>
              <button
                type="button"
                onClick={logout}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs px-5 py-2.5 rounded-xl transition-colors flex items-center gap-2 cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4 text-slate-600" />
                Sign Out
              </button>
            </div>

            {/* Option 2: Temporarily Disable Account */}
            <div className="bg-white rounded-3xl border border-amber-200 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <h3 className="text-lg font-black text-slate-900 tracking-tight">
                    Temporarily Disable Account
                  </h3>
                </div>
                <p className="text-xs text-slate-500 max-w-xl leading-relaxed">
                  Deactivating pauses your profile and prevents active login alerts. All your saved PYQ notes, mock test scores, and uploaded papers remain 100% safe. You can reactivate anytime simply by logging back in.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDisableModal(true)}
                className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-sm shadow-amber-500/20 flex items-center gap-2 cursor-pointer shrink-0"
              >
                <PowerOff className="w-4 h-4" />
                Disable Account
              </button>
            </div>

            {/* Option 3: Permanently Delete Account (Danger Zone) */}
            <div className="bg-rose-50/50 rounded-3xl border-2 border-rose-200 p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className="w-5 h-5 text-rose-600" />
                  <h3 className="text-lg font-black text-rose-900 tracking-tight">
                    Permanent Account Deletion (Danger Zone)
                  </h3>
                </div>
                <p className="text-xs text-rose-700 max-w-xl leading-relaxed mt-1">
                  Irreversible action. Permanently deletes your profile, generated 8-mark study notes, mock exam records, and frees all allocated cloud storage. You will lose all SPPU exam progress immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDeleteModal(true)}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md shadow-rose-600/20 flex items-center gap-2 cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
                Delete Account
              </button>
            </div>
          </div>
        )}

        {/* ---------------- MODAL: DISABLE ACCOUNT CONFIRMATION ---------------- */}
        {showDisableModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
            <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 overflow-hidden">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4">
                <PowerOff className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">
                Temporarily Disable Account?
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Your account will be suspended immediately and your session will end. All your SPPU question papers and notes are safely archived. You can come back and reactivate anytime by logging in with your email and password.
              </p>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowDisableModal(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDisableAccount}
                  disabled={isDisabling}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isDisabling ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
                  Confirm & Disable
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ---------------- MODAL: DELETE ACCOUNT CONFIRMATION ---------------- */}
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
            <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-rose-200 p-6 overflow-hidden">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-rose-950 tracking-tight">
                Permanent Account Deletion
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                This action <strong className="text-rose-700">CANNOT be undone</strong>. All your notes, PRN registration, cloud storage files, and mock test scores will be erased permanently from our database.
              </p>

              <div className="mt-4">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Type <span className="font-mono text-rose-600 font-black">DELETE</span> or your email (
                  <span className="font-mono text-slate-500">{profileForm.email}</span>) to confirm:
                </label>
                <input
                  type="text"
                  value={deleteConfirmationText}
                  onChange={(e) => setDeleteConfirmationText(e.target.value)}
                  placeholder="DELETE"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-rose-500/20 focus:border-rose-600"
                />
              </div>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setDeleteConfirmationText("");
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  Never mind
                </button>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={
                    isDeleting ||
                    (deleteConfirmationText.trim() !== "DELETE" &&
                      deleteConfirmationText.trim() !== profileForm.email)
                  }
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-md shadow-rose-600/20"
                >
                  {isDeleting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : null}
                  Permanently Delete My Data
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

export default Profile;
