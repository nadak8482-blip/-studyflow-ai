
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../supabase";
import "./Auth.css";

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || "");
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleVerify = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!email.trim() || token.trim().length !== 6) {
      setMessage("Enter your email and the 6-digit code.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: token.trim(),
        type: "signup",
      });

      if (error) throw error;

      navigate("/dashboard", { replace: true });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const resendCode = async () => {
    setMessage("");
    setLoading(true);

    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: email.trim(),
      });

      if (error) throw error;

      setMessage("A new verification code has been sent!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">✦ StudyFlow AI</div>

        <h1>Verify your email ✉️</h1>

        <p className="auth-subtitle">
          Enter the 6-digit code sent to your email address.
        </p>

        <form onSubmit={handleVerify}>
          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />

          <label>Verification Code</label>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            value={token}
            onChange={(e) =>
              setToken(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Verifying..." : "Verify Account"}
          </button>
        </form>

        <button
          type="button"
          className="auth-resend"
          onClick={resendCode}
          disabled={loading || !email.trim()}
        >
          Resend Code
        </button>

        {message && <p className="auth-message">{message}</p>}

        <p className="auth-footer">
          <Link to="/signup">Back to Sign Up</Link>
        </p>
      </div>
    </div>
  );
}
