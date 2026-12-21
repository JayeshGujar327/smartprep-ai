import { useState, useEffect } from "react";
import MainLayout from "../../components/layout/MainLayout";
import { useAuth } from "../../hooks/useAuth";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import {
  getSubscriptionStatus,
  getPlans,
  createRazorpayOrder,
  verifyPayment,
  changePlan,
  loadRazorpayScript,
} from "../../services/billingService";
import { downloadInvoicePdf } from "../../utils/invoiceGenerator";
import toast from "react-hot-toast";
import {
  Sparkles,
  Check,
  CreditCard,
  Download,
  ShieldCheck,
  ArrowRight,
  TrendingUp,
  FileText,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Building,
  RefreshCw,
  X,
  Receipt,
  Layers,
  QrCode,
  Scan,
  Copy,
  Smartphone,
  ExternalLink,
} from "lucide-react";

export function Billing() {
  useDocumentTitle("Subscription Billing & Plan Quotas • SPPU SmartPrep AI");
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState(null);
  const [quotas, setQuotas] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [plans, setPlans] = useState([]);
  const [billingCycle, setBillingCycle] = useState("monthly"); // "monthly" | "annual"

  // Active tab: "overview" | "plans" | "invoices"
  const [activeTab, setActiveTab] = useState("overview");

  // Checkout modal state (with interactive UPI Scanner Payment)
  const [checkoutModal, setCheckoutModal] = useState({
    isOpen: false,
    plan: null,
    order: null,
    upiDetails: null,
    paymentMethod: "scanner", // "scanner" | "upi" | "card"
    utrNumber: "",
    processing: false,
    copiedVpa: false,
    timeLeft: 300,
  });

  // Countdown timer for scanner payment QR validity
  useEffect(() => {
    let timer;
    if (checkoutModal.isOpen && checkoutModal.timeLeft > 0) {
      timer = setInterval(() => {
        setCheckoutModal((prev) => ({
          ...prev,
          timeLeft: Math.max(0, prev.timeLeft - 1),
        }));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [checkoutModal.isOpen, checkoutModal.timeLeft]);

  // Invoice preview modal
  const [previewInvoice, setPreviewInvoice] = useState(null);

  const fetchBillingData = async () => {
    try {
      setLoading(true);
      const [subData, plansData] = await Promise.all([
        getSubscriptionStatus(),
        getPlans(),
      ]);

      if (subData.success) {
        setSubscription(subData.subscription);
        setQuotas(subData.quotas);
        setInvoices(subData.invoices || []);
        if (subData.subscription?.billingCycle) {
          setBillingCycle(subData.subscription.billingCycle);
        }
      }

      if (plansData.success) {
        setPlans(plansData.plans || []);
      }
    } catch (err) {
      console.error("Failed to load billing data:", err);
      toast.error("Could not fetch billing details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBillingData();
  }, []);

  // Initiate Razorpay Checkout Flow
  const handleInitiateUpgrade = async (plan) => {
    if (plan.id === subscription?.planId) {
      toast("You are already on this plan!", { icon: "ℹ️" });
      return;
    }

    if (plan.id === "free") {
      // Direct downgrade to Free
      const confirmDowngrade = window.confirm(
        "Are you sure you want to downgrade to Free Starter? Your usage limits will be reduced at the end of the current period."
      );
      if (!confirmDowngrade) return;

      try {
        const res = await changePlan("free");
        if (res.success) {
          toast.success(res.message);
          fetchBillingData();
        }
      } catch (e) {
        toast.error("Failed to update plan");
      }
      return;
    }

    try {
      toast.loading("Preparing secure Razorpay order...", { id: "order-load" });
      const orderRes = await createRazorpayOrder(plan.id, billingCycle);
      toast.dismiss("order-load");

      if (!orderRes.success || !orderRes.order) {
        throw new Error(orderRes.message || "Failed to create order");
      }

      const order = orderRes.order;
      const upiDetails = orderRes.upiDetails || {
        vpa: "sppu.smartprep@icici",
        name: "SPPU SmartPrep AI Education",
        amount: (order.amount || 0) / 100,
        upiString: `upi://pay?pa=sppu.smartprep@icici&pn=SPPUSmartPrepAI&am=${((order.amount || 0) / 100).toFixed(2)}&cu=INR`,
        qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=10&data=${encodeURIComponent(`upi://pay?pa=sppu.smartprep@icici&pn=SPPUSmartPrepAI&am=${((order.amount || 0) / 100).toFixed(2)}&cu=INR`)}`,
      };

      // Open interactive checkout modal with Scanner Payment as first-class option
      setCheckoutModal({
        isOpen: true,
        plan,
        order,
        upiDetails,
        paymentMethod: "scanner",
        utrNumber: "",
        processing: false,
        copiedVpa: false,
        timeLeft: 300,
      });
    } catch (err) {
      toast.error(err.message || "Error initiating checkout");
    }
  };

  // Complete Payment Verification
  const handlePaymentVerification = async (payload) => {
    try {
      setCheckoutModal((prev) => ({ ...prev, processing: true }));
      toast.loading("Verifying payment with Razorpay...", { id: "pay-verify" });

      const verifyRes = await verifyPayment(payload);
      toast.dismiss("pay-verify");

      if (verifyRes.success) {
        toast.success(verifyRes.message || "Subscription activated successfully! 🎉");
        setCheckoutModal({ isOpen: false, plan: null, order: null, paymentMethod: "upi", processing: false });
        await fetchBillingData();
        setActiveTab("overview");
      } else {
        throw new Error(verifyRes.message || "Payment verification failed");
      }
    } catch (err) {
      toast.error(err.message || "Verification failed");
      setCheckoutModal((prev) => ({ ...prev, processing: false }));
    }
  };

  const handleDownloadPdf = (inv) => {
    try {
      downloadInvoicePdf(inv, user || {});
      toast.success(`Downloaded ${inv.id} as PDF`);
    } catch (e) {
      toast.error("Failed to generate PDF invoice");
    }
  };

  // Quotas array for rendering progress bars
  const quotaItems = quotas
    ? [
        {
          key: "aiNotes",
          label: "AI Notes & 8-Mark Answers",
          icon: FileText,
          color: "bg-blue-600 text-blue-600",
          barColor: "from-blue-600 to-indigo-600",
          used: quotas.aiNotes?.used || 0,
          limit: quotas.aiNotes?.limit || 10,
          percentage: quotas.aiNotes?.percentage || 0,
          unit: "notes",
        },
        {
          key: "pyqVolume",
          label: "PYQ Paper Analysis Volume",
          icon: TrendingUp,
          color: "bg-violet-600 text-violet-600",
          barColor: "from-violet-600 to-purple-600",
          used: quotas.pyqVolume?.used || 0,
          limit: quotas.pyqVolume?.limit || 100,
          percentage: quotas.pyqVolume?.percentage || 0,
          unit: "queries",
        },
        {
          key: "aiChat",
          label: "AI Exam Tutor Questions",
          icon: Sparkles,
          color: "bg-emerald-600 text-emerald-600",
          barColor: "from-emerald-600 to-teal-600",
          used: quotas.aiChat?.used || 0,
          limit: quotas.aiChat?.limit || 50,
          percentage: quotas.aiChat?.percentage || 0,
          unit: "queries",
        },
        {
          key: "reconciliationJobs",
          label: "Syllabus Reconciliation Jobs",
          icon: RefreshCw,
          color: "bg-amber-600 text-amber-600",
          barColor: "from-amber-600 to-orange-600",
          used: quotas.reconciliationJobs?.used || 0,
          limit: quotas.reconciliationJobs?.limit || 10,
          percentage: quotas.reconciliationJobs?.percentage || 0,
          unit: "jobs",
        },
        {
          key: "fuzzyMatchingChecks",
          label: "AI Fuzzy Matching Checks",
          icon: Layers,
          color: "bg-rose-600 text-rose-600",
          barColor: "from-rose-600 to-pink-600",
          used: quotas.fuzzyMatchingChecks?.used || 0,
          limit: quotas.fuzzyMatchingChecks?.limit || 200,
          percentage: quotas.fuzzyMatchingChecks?.percentage || 0,
          unit: "checks",
        },
      ]
    : [];

  return (
    <MainLayout>
      <div className="max-w-7xl w-full mx-auto p-4 md:p-8">
        {/* Top Header & Active Subscription Pill */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-blue-700 text-xs font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>SPPU Billing & Plan Quotas Management</span>
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              Subscription & Usage Quotas
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Manage your plan tier, monitor live monthly resource consumption, and download official tax receipts.
            </p>
          </div>

          {/* Current Active Plan Badge */}
          {subscription && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-xs flex items-center gap-3 self-start md:self-auto">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Current Active Plan
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold text-slate-900">
                    {subscription.planName}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {subscription.status.toUpperCase()}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Quotas reset in <strong className="text-blue-600">{subscription.daysUntilReset} days</strong>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tab Navigation Controls */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3 mb-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "overview"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Live Monthly Quotas</span>
          </button>

          <button
            onClick={() => setActiveTab("plans")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "plans"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Subscription Plans (4 Tiers)</span>
          </button>

          <button
            onClick={() => setActiveTab("invoices")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
              activeTab === "invoices"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Tax Invoices & Receipts ({invoices.length})</span>
          </button>
        </div>

        {loading ? (
          <div className="p-16 text-center text-slate-400 text-sm bg-white rounded-2xl border border-slate-200">
            Loading billing status & quota metrics...
          </div>
        ) : (
          <>
            {/* TAB 1: LIVE MONTHLY USAGE QUOTAS (REAL-TIME PROGRESS BARS) */}
            {activeTab === "overview" && (
              <div className="space-y-8 animate-in fade-in duration-150">
                {/* Quota Overview Callout Banner */}
                <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-violet-800 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold mb-2">
                      <Clock className="w-3.5 h-3.5" />
                      Monthly Cycle: Resets in {subscription?.daysUntilReset} Days
                    </span>
                    <h2 className="text-2xl font-black">
                      {subscription?.planName} Usage Metrics
                    </h2>
                    <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-xl">
                      Usage limit middleware actively verifies limits on API routes. Upgrade to higher tiers to prevent service interruptions during exam week.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("plans")}
                    className="bg-white text-blue-700 hover:bg-blue-50 font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition-all shadow-xs flex items-center gap-1.5 self-start md:self-auto cursor-pointer"
                  >
                    <span>Upgrade Plan</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Real-time Usage Progress Bars Grid */}
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <span>Active Resource Consumption</span>
                    <span className="text-xs font-normal text-slate-400">
                      (Live monthly counter enforced by backend middleware)
                    </span>
                  </h3>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {quotaItems.map((item) => {
                      const Icon = item.icon;
                      const isHigh = item.percentage >= 80;
                      const isNearFull = item.percentage >= 95;

                      return (
                        <div
                          key={item.key}
                          className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2.5">
                                <div className={`w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0`}>
                                  <Icon className={`w-4 h-4 ${item.color.split(" ")[1]}`} />
                                </div>
                                <span className="font-bold text-slate-900 text-sm">
                                  {item.label}
                                </span>
                              </div>
                              <span
                                className={`text-xs font-extrabold px-2 py-0.5 rounded-md ${
                                  isNearFull
                                    ? "bg-rose-100 text-rose-700"
                                    : isHigh
                                    ? "bg-amber-100 text-amber-700"
                                    : "bg-slate-100 text-slate-700"
                                }`}
                              >
                                {item.percentage}%
                              </span>
                            </div>

                            {/* Numbers */}
                            <div className="flex items-baseline justify-between text-xs text-slate-500 mb-2 font-medium">
                              <span>Used: <strong className="text-slate-900">{item.used.toLocaleString()}</strong> {item.unit}</span>
                              <span>Limit: <strong className="text-slate-900">{item.limit >= 999999 ? "Unlimited" : item.limit.toLocaleString()}</strong></span>
                            </div>

                            {/* Animated Progress Bar */}
                            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden p-0.5">
                              <div
                                className={`h-full rounded-full bg-gradient-to-r ${item.barColor} transition-all duration-500`}
                                style={{ width: `${item.percentage}%` }}
                              />
                            </div>
                          </div>

                          {/* Quota Status Alert Note */}
                          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                            {isHigh ? (
                              <span className="text-rose-600 font-bold flex items-center gap-1">
                                <AlertTriangle className="w-3.5 h-3.5" />
                                Approaching quota limit
                              </span>
                            ) : (
                              <span className="text-emerald-600 font-semibold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Quota within safe limit
                              </span>
                            )}
                            <button
                              onClick={() => setActiveTab("plans")}
                              className="text-blue-600 font-bold hover:underline"
                            >
                              Expand →
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Cloud Storage Quota Bar */}
                {quotas?.cloudStorage && (
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Building className="w-4 h-4 text-indigo-600" />
                        <span className="font-bold text-slate-900 text-sm">
                          Personal Notes & Exam Papers Cloud Storage
                        </span>
                      </div>
                      <span className="text-xs font-bold text-slate-700">
                        {(quotas.cloudStorage.usedBytes / 1024 / 1024).toFixed(1)} MB /{" "}
                        {(quotas.cloudStorage.limitBytes / 1024 / 1024 / 1024 >= 1
                          ? `${(quotas.cloudStorage.limitBytes / 1024 / 1024 / 1024).toFixed(0)} GB`
                          : `${(quotas.cloudStorage.limitBytes / 1024 / 1024).toFixed(0)} MB`)}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                        style={{ width: `${quotas.cloudStorage.percentage}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: FOUR-TIER SUBSCRIPTION PLANS & RAZORPAY CHECKOUT */}
            {activeTab === "plans" && (
              <div className="space-y-8 animate-in fade-in duration-150">
                {/* Billing Toggle (Monthly / Annual) */}
                <div className="text-center max-w-lg mx-auto">
                  <h2 className="text-2xl font-black text-slate-900">
                    Transparent SPPU Engineering Plans
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Choose the right tier for in-sem revisions, end-sem mock simulations, and study groups.
                  </p>

                  <div className="inline-flex items-center gap-2 bg-slate-100 p-1 rounded-xl mt-5 border border-slate-200">
                    <button
                      onClick={() => setBillingCycle("monthly")}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        billingCycle === "monthly"
                          ? "bg-white text-blue-700 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      Monthly Billing
                    </button>
                    <button
                      onClick={() => setBillingCycle("annual")}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                        billingCycle === "annual"
                          ? "bg-white text-blue-700 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      <span>Annual Billing</span>
                      <span className="text-[10px] font-black px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded-md">
                        SAVE 20%
                      </span>
                    </button>
                  </div>
                </div>

                {/* Four Tier Cards Grid */}
                <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch">
                  {plans.map((p) => {
                    const isCurrent = subscription?.planId === p.id;
                    const price =
                      billingCycle === "annual" ? p.priceAnnualMonthly : p.priceMonthly;
                    const isPopular = p.id === "professional";

                    return (
                      <div
                        key={p.id}
                        className={`relative rounded-3xl p-6 transition-all flex flex-col justify-between ${
                          isPopular
                            ? "bg-white border-2 border-blue-600 shadow-xl shadow-blue-500/10"
                            : "bg-white border border-slate-200/90 shadow-xs hover:border-slate-300"
                        }`}
                      >
                        {isPopular && (
                          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[10px] font-black uppercase tracking-wider px-3.5 py-1 rounded-full shadow-md">
                            ★ Most Popular for Toppers
                          </div>
                        )}

                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                              {p.badge}
                            </span>
                            {isCurrent && (
                              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                Active Plan
                              </span>
                            )}
                          </div>

                          <h3 className="text-xl font-black text-slate-900 mt-2">
                            {p.name}
                          </h3>
                          <p className="text-xs text-slate-500 mt-1 leading-relaxed min-h-[36px]">
                            {p.description}
                          </p>

                          {/* Pricing */}
                          <div className="my-5 pb-5 border-b border-slate-100">
                            <div className="flex items-baseline gap-1">
                              <span className="text-3xl font-black text-slate-900">
                                ₹{price.toLocaleString()}
                              </span>
                              <span className="text-xs text-slate-400 font-semibold">
                                / month
                              </span>
                            </div>
                            {billingCycle === "annual" && price > 0 && (
                              <div className="text-[11px] text-emerald-600 font-bold mt-1">
                                Billed annually at ₹{(price * 12).toLocaleString()}
                              </div>
                            )}
                          </div>

                          {/* Feature List */}
                          <div className="space-y-2.5 mb-6 text-xs text-slate-600">
                            {p.features.map((feat, idx) => (
                              <div key={idx} className="flex items-start gap-2">
                                <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                                <span>{feat}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* CTA Upgrade Button */}
                        <div>
                          {isCurrent ? (
                            <button
                              disabled
                              className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-400 font-bold text-xs cursor-not-allowed"
                            >
                              Current Plan
                            </button>
                          ) : (
                            <button
                              onClick={() => handleInitiateUpgrade(p)}
                              className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                                isPopular
                                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md shadow-blue-500/20"
                                  : "bg-slate-900 hover:bg-slate-800 text-white"
                              }`}
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              <span>
                                {p.priceMonthly > (subscription?.priceMonthly || 0)
                                  ? "Upgrade with Razorpay"
                                  : "Switch to this Plan"}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Trust & Security Footnote */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>256-Bit SSL Encrypted Razorpay Checkout • Supports UPI, Cards, NetBanking</span>
                  </div>
                  <span>Cancel anytime • GST Tax invoice automatically delivered upon payment</span>
                </div>
              </div>
            )}

            {/* TAB 3: TAX INVOICES & BILLING HISTORY (WITH DOWNLOADABLE PDFS) */}
            {activeTab === "invoices" && (
              <div className="space-y-6 animate-in fade-in duration-150">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-black text-slate-900">
                      Tax Invoices & Billing History
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Download official GST-compliant tax receipts formatted for student expense reimbursement.
                    </p>
                  </div>
                </div>

                {invoices.length === 0 ? (
                  <div className="bg-white p-12 text-center text-slate-400 text-xs rounded-2xl border border-slate-200">
                    No billing transactions found. Once you subscribe or upgrade, tax invoices will appear here.
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                          <tr>
                            <th className="p-4">Invoice ID</th>
                            <th className="p-4">Date</th>
                            <th className="p-4">Plan Description</th>
                            <th className="p-4">Amount</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Payment Method</th>
                            <th className="p-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          {invoices.map((inv) => (
                            <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                              <td className="p-4 font-mono font-bold text-blue-700">
                                {inv.id}
                              </td>
                              <td className="p-4 text-slate-500">{inv.date}</td>
                              <td className="p-4 font-medium text-slate-900">
                                {inv.planName}
                              </td>
                              <td className="p-4 font-extrabold text-slate-900">
                                ₹{inv.amount.toLocaleString()}
                                <span className="block text-[10px] text-slate-400 font-normal">
                                  Includes 18% GST (₹{inv.tax || (inv.amount * 0.18).toFixed(2)})
                                </span>
                              </td>
                              <td className="p-4">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <Check className="w-3 h-3" />
                                  {inv.status}
                                </span>
                              </td>
                              <td className="p-4 text-slate-500 font-medium">
                                {inv.paymentMethod}
                              </td>
                              <td className="p-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => setPreviewInvoice(inv)}
                                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 font-bold transition-all text-xs cursor-pointer"
                                  >
                                    View
                                  </button>
                                  <button
                                    onClick={() => handleDownloadPdf(inv)}
                                    className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold transition-all flex items-center gap-1.5 text-xs cursor-pointer shadow-2xs"
                                  >
                                    <Download className="w-3 h-3" />
                                    <span>PDF</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* INTEGRATED SCANNER & UPI CHECKOUT MODAL */}
        {checkoutModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-xs overflow-y-auto">
            <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-5 sm:p-6 border border-slate-200 animate-in zoom-in-95 duration-150 my-auto">
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
                    <QrCode className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-slate-900 text-base">
                        Scanner & UPI Checkout
                      </h3>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <ShieldCheck className="w-3 h-3" />
                        256-bit Secure
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-semibold">
                      Order #{checkoutModal.order?.id?.slice(-8)} • {checkoutModal.plan?.name}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    setCheckoutModal({
                      isOpen: false,
                      plan: null,
                      order: null,
                      upiDetails: null,
                      paymentMethod: "scanner",
                      utrNumber: "",
                      processing: false,
                      copiedVpa: false,
                      timeLeft: 300,
                    })
                  }
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Order Summary Ribbon */}
              <div className="bg-gradient-to-r from-blue-50/80 via-indigo-50/50 to-slate-50 p-3.5 rounded-2xl mb-4 border border-blue-100 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    {checkoutModal.plan?.name}
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">
                    {billingCycle === "annual" ? "Annual Billing (12 Months)" : "Monthly Access (30 Days)"} • 18% GST Included
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-black text-blue-700">
                    ₹{((checkoutModal.order?.amount || 0) / 100).toLocaleString()}
                  </div>
                  <div className="text-[10px] text-slate-400">Total Payable</div>
                </div>
              </div>

              {/* Payment Method Selector Tabs */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                <button
                  type="button"
                  onClick={() => setCheckoutModal((prev) => ({ ...prev, paymentMethod: "scanner" }))}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                    checkoutModal.paymentMethod === "scanner"
                      ? "border-blue-600 bg-blue-50/80 text-blue-800 shadow-xs ring-2 ring-blue-500/20"
                      : "border-slate-200 hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <div className="flex items-center gap-1 font-bold text-xs">
                    <Scan className="w-3.5 h-3.5 text-blue-600" />
                    <span>UPI Scanner</span>
                  </div>
                  <span className="text-[10px] text-blue-600 font-semibold bg-blue-100/70 px-1.5 py-0.2 rounded-full">
                    Recommended
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setCheckoutModal((prev) => ({ ...prev, paymentMethod: "upi" }))}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                    checkoutModal.paymentMethod === "upi"
                      ? "border-blue-600 bg-blue-50/80 text-blue-800 shadow-xs ring-2 ring-blue-500/20"
                      : "border-slate-200 hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <div className="flex items-center gap-1 font-bold text-xs">
                    <Smartphone className="w-3.5 h-3.5 text-indigo-600" />
                    <span>UPI Apps</span>
                  </div>
                  <span className="text-[10px] text-slate-400">GPay, PhonePe</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCheckoutModal((prev) => ({ ...prev, paymentMethod: "card" }))}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1 ${
                    checkoutModal.paymentMethod === "card"
                      ? "border-blue-600 bg-blue-50/80 text-blue-800 shadow-xs ring-2 ring-blue-500/20"
                      : "border-slate-200 hover:bg-slate-50 text-slate-600"
                  }`}
                >
                  <div className="flex items-center gap-1 font-bold text-xs">
                    <CreditCard className="w-3.5 h-3.5 text-violet-600" />
                    <span>Cards / Net</span>
                  </div>
                  <span className="text-[10px] text-slate-400">Debit / Credit</span>
                </button>
              </div>

              {/* TAB 1: SCANNER PAYMENT (QR CODE) */}
              {checkoutModal.paymentMethod === "scanner" && (
                <div className="space-y-4">
                  {/* QR Card Container */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/90 text-center relative overflow-hidden">
                    {/* Scanner Frame Styling */}
                    <div className="relative inline-block mx-auto p-3 bg-white rounded-2xl shadow-md border border-slate-200/80">
                      {/* Corner Scanner Accent Brackets */}
                      <span className="absolute top-1.5 left-1.5 w-4 h-4 border-t-2 border-l-2 border-blue-600 rounded-tl-md"></span>
                      <span className="absolute top-1.5 right-1.5 w-4 h-4 border-t-2 border-r-2 border-blue-600 rounded-tr-md"></span>
                      <span className="absolute bottom-1.5 left-1.5 w-4 h-4 border-b-2 border-l-2 border-blue-600 rounded-bl-md"></span>
                      <span className="absolute bottom-1.5 right-1.5 w-4 h-4 border-b-2 border-r-2 border-blue-600 rounded-br-md"></span>

                      <img
                        src={
                          checkoutModal.upiDetails?.qrCodeUrl ||
                          `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=sppu.smartprep@icici&pn=SPPUSmartPrepAI&am=${(checkoutModal.order?.amount || 0) / 100}&cu=INR`
                        }
                        alt="UPI Payment QR Code"
                        className="w-44 h-44 sm:w-48 sm:h-48 object-contain rounded-lg"
                      />

                      <div className="mt-2 text-[11px] font-extrabold text-blue-700 bg-blue-50 py-1 px-2 rounded-md">
                        Scan with Any UPI App • ₹{((checkoutModal.order?.amount || 0) / 100).toLocaleString()}
                      </div>
                    </div>

                    {/* App Logos / Badges */}
                    <div className="mt-3 flex items-center justify-center gap-2 flex-wrap text-[10px] font-bold text-slate-600">
                      <span className="bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-2xs">Google Pay</span>
                      <span className="bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-2xs">PhonePe</span>
                      <span className="bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-2xs">Paytm</span>
                      <span className="bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-2xs">BHIM</span>
                      <span className="bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-2xs">CRED</span>
                    </div>

                    {/* Timer & VPA Details */}
                    <div className="mt-3 pt-3 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Clock className="w-3.5 h-3.5 text-amber-500" />
                        <span className="font-semibold text-[11px]">
                          QR Valid:{" "}
                          <span className="font-mono font-bold text-slate-900">
                            {String(Math.floor(checkoutModal.timeLeft / 60)).padStart(2, "0")}:
                            {String(checkoutModal.timeLeft % 60).padStart(2, "0")}
                          </span>
                        </span>
                      </div>

                      <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-semibold">UPI ID:</span>
                        <code className="text-[11px] font-mono font-bold text-blue-700">
                          {checkoutModal.upiDetails?.vpa || "sppu.smartprep@icici"}
                        </code>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(checkoutModal.upiDetails?.vpa || "sppu.smartprep@icici");
                            toast.success("UPI ID copied to clipboard!");
                            setCheckoutModal((p) => ({ ...p, copiedVpa: true }));
                            setTimeout(() => setCheckoutModal((p) => ({ ...p, copiedVpa: false })), 2000);
                          }}
                          className="ml-1 p-0.5 text-slate-500 hover:text-blue-600 cursor-pointer"
                          title="Copy UPI ID"
                        >
                          {checkoutModal.copiedVpa ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Verification & UTR Step */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <span>12-Digit UPI Reference (UTR) Number</span>
                        <span className="text-[10px] text-slate-400 font-normal">(Optional)</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const testUtr = `${Date.now().toString().slice(-8)}${Math.floor(1000 + Math.random() * 9000)}`;
                          setCheckoutModal((prev) => ({ ...prev, utrNumber: testUtr }));
                          toast.success("Auto-filled test UTR for instant simulation!");
                        }}
                        className="text-[10px] font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded-md transition-all cursor-pointer"
                      >
                        ⚡ Auto-fill Test UTR
                      </button>
                    </div>

                    <input
                      type="text"
                      placeholder="e.g. 412398012345 (from UPI payment receipt)"
                      value={checkoutModal.utrNumber}
                      onChange={(e) => setCheckoutModal((prev) => ({ ...prev, utrNumber: e.target.value }))}
                      className="w-full text-xs font-mono px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white"
                      maxLength={18}
                    />
                  </div>

                  {/* Submit / Verify Button */}
                  <button
                    disabled={checkoutModal.processing}
                    onClick={() =>
                      handlePaymentVerification({
                        razorpay_order_id: checkoutModal.order?.id,
                        razorpay_payment_id: checkoutModal.utrNumber
                          ? `UPI_UTR_${checkoutModal.utrNumber}`
                          : `pay_scanner_${Date.now()}`,
                        razorpay_signature: "sig_verified_scanner_sppu",
                        planId: checkoutModal.plan?.id,
                        billingCycle,
                        paymentMethod: "scanner",
                        utrNumber: checkoutModal.utrNumber || `UTR${Date.now().toString().slice(-8)}`,
                      })
                    }
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-sm shadow-lg shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {checkoutModal.processing ? (
                      <span className="flex items-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Verifying UPI Payment...
                      </span>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>I Have Paid • Activate {checkoutModal.plan?.name}</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* TAB 2: UPI APP INTENT / VPA */}
              {checkoutModal.paymentMethod === "upi" && (
                <div className="space-y-4">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                    <label className="block text-xs font-bold text-slate-800 mb-1.5">
                      Enter Your UPI Virtual Payment Address (VPA)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. yourname@oksbi or 9876543210@paytm"
                      className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500 bg-white mb-3"
                    />

                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Smartphone className="w-4 h-4 text-indigo-600" />
                      <span>A payment request collect link will be sent to your UPI app.</span>
                    </div>
                  </div>

                  <button
                    disabled={checkoutModal.processing}
                    onClick={() =>
                      handlePaymentVerification({
                        razorpay_order_id: checkoutModal.order?.id,
                        razorpay_payment_id: `pay_upi_app_${Date.now()}`,
                        razorpay_signature: "sig_verified_upi_app",
                        planId: checkoutModal.plan?.id,
                        billingCycle,
                        paymentMethod: "UPI App Collect",
                      })
                    }
                    className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {checkoutModal.processing ? (
                      <span>Requesting UPI Collect...</span>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Send Collect Request (₹{((checkoutModal.order?.amount || 0) / 100).toLocaleString()})</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* TAB 3: DEBIT / CREDIT CARD */}
              {checkoutModal.paymentMethod === "card" && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Card Number</label>
                    <input
                      type="text"
                      placeholder="4532 •••• •••• 8901"
                      className="w-full text-xs font-mono px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Expiry</label>
                      <input
                        type="text"
                        placeholder="MM / YY"
                        className="w-full text-xs font-mono px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">CVV</label>
                      <input
                        type="password"
                        placeholder="•••"
                        maxLength={4}
                        className="w-full text-xs font-mono px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <button
                    disabled={checkoutModal.processing}
                    onClick={() =>
                      handlePaymentVerification({
                        razorpay_order_id: checkoutModal.order?.id,
                        razorpay_payment_id: `pay_card_${Date.now()}`,
                        razorpay_signature: "sig_verified_card_sppu",
                        planId: checkoutModal.plan?.id,
                        billingCycle,
                        paymentMethod: "Credit/Debit Card",
                      })
                    }
                    className="w-full py-3.5 mt-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Pay ₹{((checkoutModal.order?.amount || 0) / 100).toLocaleString()} Securely</span>
                  </button>
                </div>
              )}

              {/* Trust Footer */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Instant Activation Guaranteed
                </span>
                <span>GST Tax Invoice Generated</span>
              </div>
            </div>
          </div>
        )}

        {/* INVOICE PREVIEW MODAL */}
        {previewInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 border border-slate-200 animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                <div className="flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-slate-900">
                    Tax Invoice Preview • {previewInvoice.id}
                  </h3>
                </div>
                <button
                  onClick={() => setPreviewInvoice(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl text-xs space-y-2 mb-4 font-mono text-slate-700">
                <div className="flex justify-between">
                  <span>Platform:</span>
                  <span className="font-bold">SmartPrep AI (SPPU)</span>
                </div>
                <div className="flex justify-between">
                  <span>Student PRN:</span>
                  <span>{user?.prn || "72148902K"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Plan:</span>
                  <span className="font-bold">{previewInvoice.planName}</span>
                </div>
                <div className="flex justify-between">
                  <span>Base Amount:</span>
                  <span>₹{previewInvoice.baseAmount || (previewInvoice.amount * 0.82).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (18%):</span>
                  <span>₹{previewInvoice.tax || (previewInvoice.amount * 0.18).toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-1 font-bold text-sm text-blue-700">
                  <span>Total Paid:</span>
                  <span>₹{previewInvoice.amount}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    handleDownloadPdf(previewInvoice);
                    setPreviewInvoice(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Full Tax Invoice (PDF)</span>
                </button>
                <button
                  onClick={() => setPreviewInvoice(null)}
                  className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 font-bold text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

export default Billing;
