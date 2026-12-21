import React, { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import { PageLoader } from "../components/common/Spinner";

// Lazy-loaded route components for maximum code-splitting and fast initial load
const Home = lazy(() => import("../pages/Home"));
const Login = lazy(() => import("../pages/Login"));
const Register = lazy(() => import("../pages/Register"));
const Dashboard = lazy(() => import("../pages/Dashboard"));
const PYQAnalyzer = lazy(() => import("../pages/PYQAnalyzer"));
const AINotesGenerator = lazy(() => import("../pages/AINotesGenerator"));
const AIChat = lazy(() => import("../pages/AIChat"));
const MockTests = lazy(() => import("../pages/MockTests"));
const Subjects = lazy(() => import("../pages/Subjects"));
const Profile = lazy(() => import("../pages/Profile"));
const Billing = lazy(() => import("../pages/Billing"));
const Calculator = lazy(() => import("../pages/Calculator"));
const About = lazy(() => import("../pages/About"));
const NotFound = lazy(() => import("../pages/NotFound"));

export function AppRoutes(): React.ReactElement {
  return (
    <Suspense fallback={<PageLoader text="Loading SPPU SmartPrep AI..." />}>
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/calculator" element={<Calculator />} />
        <Route path="/about" element={<About />} />

        {/* Protected Student Portal Pages */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/pyq-analyzer"
          element={
            <ProtectedRoute>
              <PYQAnalyzer />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ai-notes"
          element={
            <ProtectedRoute>
              <AINotesGenerator />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ai-chat"
          element={
            <ProtectedRoute>
              <AIChat />
            </ProtectedRoute>
          }
        />

        <Route
          path="/mock-tests"
          element={
            <ProtectedRoute>
              <MockTests />
            </ProtectedRoute>
          }
        />

        <Route
          path="/subjects"
          element={
            <ProtectedRoute>
              <Subjects />
            </ProtectedRoute>
          }
        />

        <Route
          path="/syllabus"
          element={
            <ProtectedRoute>
              <Subjects />
            </ProtectedRoute>
          }
        />

        <Route
          path="/syllabus-explorer"
          element={
            <ProtectedRoute>
              <Subjects />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/billing"
          element={
            <ProtectedRoute>
              <Billing />
            </ProtectedRoute>
          }
        />

        <Route
          path="/subscription"
          element={
            <ProtectedRoute>
              <Billing />
            </ProtectedRoute>
          }
        />

        {/* 404 Catch-all */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default AppRoutes;

