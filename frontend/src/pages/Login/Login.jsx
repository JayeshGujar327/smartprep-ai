import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../../services/authService";
import { useAuth } from "../../hooks/useAuth";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import AuthLayout from "../../components/layout/AuthLayout";
import { Sparkles, Lock, Mail, ArrowRight } from "lucide-react";

function Login() {
  useDocumentTitle("Sign In");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setErrorMsg("");
  };

  const handleDemoFill = () => {
    setFormData({
      email: "student@sppu.edu",
      password: "password123",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const response = await login(formData);
      // response is either a string token or an object with token
      const token = typeof response === "object" && response.token ? response.token : response;

      if (!token || typeof token !== "string") {
        throw new Error("Invalid response from server");
      }

      loginUser(token, { name: "Student", email: formData.email });
      navigate("/dashboard");
    } catch (error) {
      console.error("Login failed:", error);
      const msg =
        error.response?.data ||
        error.message ||
        "Invalid email or password. Please verify credentials.";
      setErrorMsg(typeof msg === "string" ? msg : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="text-center mb-6">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-md shadow-blue-500/20 mb-3">
          <Sparkles className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">
          Sign In to SmartPrep AI
        </h2>
        <p className="text-xs text-slate-500 mt-1">
          Access your SPPU past paper predictions, syllabus notes, and AI tutor
        </p>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="student@sppu.edu"
              className="w-full border border-slate-200 pl-10 pr-4 py-3 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="w-full border border-slate-200 pl-10 pr-4 py-3 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-bold text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <span>{loading ? "Authenticating..." : "Sign In"}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {/* Quick Demo Credential Button */}
      <div className="mt-4 pt-4 border-t border-slate-100 text-center">
        <button
          type="button"
          onClick={handleDemoFill}
          className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
        >
          Fill Demo Student Credentials (Quick Access)
        </button>
      </div>

      <div className="mt-4 text-center text-xs text-slate-500">
        Don't have an account?{" "}
        <Link to="/register" className="font-bold text-blue-600 hover:underline">
          Register Free
        </Link>
      </div>
    </AuthLayout>
  );
}

export default Login;
