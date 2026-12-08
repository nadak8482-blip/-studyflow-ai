
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { supabase } from "./supabase";

import Login from "./pages/Login";
import Signup from "./pages/Signup";

import Dashboard from "./Dashboard";
import Layout from "./components/Layout";

import {
  SubjectsPage,
  TasksPage,
  TimerPage,
  AnalyticsPage,
  RewardsPage,
} from "./pages/WorkspacePages";

function ProtectedRoute({ session, loading, children }) {
  if (loading) {
    return (
      <div className="auth-loading">
        Loading StudyFlow AI...
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function PublicRoute({ session, loading, children }) {
  if (loading) {
    return (
      <div className="auth-loading">
        Loading StudyFlow AI...
      </div>
    );
  }

  if (session) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    // متابعة أي تغيير في حالة تسجيل الدخول
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        if (mounted) {
          setSession(currentSession);
          setLoading(false);
        }
      }
    );

    // فحص الجلسة الحالية عند فتح الموقع
    const checkSession = async () => {
      try {
        const { data, error } =
          await supabase.auth.getSession();

        if (!mounted) return;

        if (error) {
          console.error("Session error:", error.message);
          setSession(null);
        } else {
          setSession(data.session);
        }
      } catch (error) {
        console.error("Authentication error:", error);

        if (mounted) {
          setSession(null);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    checkSession();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute
              session={session}
              loading={loading}
            >
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path="/signup"
          element={
            <PublicRoute
              session={session}
              loading={loading}
            >
              <Signup />
            </PublicRoute>
          }
        />

        <Route
          element={
            <ProtectedRoute
              session={session}
              loading={loading}
            >
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/subjects"
            element={<SubjectsPage />}
          />

          <Route
            path="/tasks"
            element={<TasksPage />}
          />

          <Route
            path="/timer"
            element={<TimerPage />}
          />

          <Route
            path="/analytics"
            element={<AnalyticsPage />}
          />

          <Route
            path="/rewards"
            element={<RewardsPage />}
          />
        </Route>

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
