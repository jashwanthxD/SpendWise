import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import "./auth.css";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const canAutoFocus =
  typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: fine)").matches);

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isRegister = mode === "register";

  const update = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
    setSubmitError("");
  };

  const switchMode = () => {
    setMode(isRegister ? "login" : "register");
    setErrors({});
    setSubmitError("");
  };

  const validate = () => {
    const next = {};
    if (isRegister && !form.name.trim()) next.name = "Enter your name.";
    if (!EMAIL_PATTERN.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (!form.password) next.password = "Enter your password.";
    else if (isRegister && form.password.length < 6)
      next.password = "Use at least 6 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      if (isRegister) {
        await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        });
      } else {
        await login({ email: form.email.trim(), password: form.password });
      }
    } catch (err) {
      setSubmitError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <main className="auth">
      <div className="auth-wrap">
        <header className="auth-brand">
          <p className="auth-logo">SpendWise</p>
          <p className="auth-tagline">Know where your money goes.</p>
        </header>

        <section className="auth-card" aria-labelledby="auth-title">
          <h1 id="auth-title">{isRegister ? "Create your account" : "Welcome back"}</h1>
          <p className="auth-sub">
            {isRegister
              ? "Start tracking in under a minute."
              : "Sign in to see your balance and recent transactions."}
          </p>

          <form onSubmit={handleSubmit} noValidate>
            {isRegister && (
              <label className="field">
                <span>Name</span>
                <input
                  value={form.name}
                  onChange={update("name")}
                  autoComplete="name"
                  autoFocus={canAutoFocus}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <small className="field-error">{errors.name}</small>}
              </label>
            )}

            <label className="field">
              <span>Email</span>
              <input
                type="email"
                inputMode="email"
                value={form.email}
                onChange={update("email")}
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoFocus={canAutoFocus && !isRegister}
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && <small className="field-error">{errors.email}</small>}
            </label>

            <label className="field">
              <span>Password</span>
              <div className="password-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={update("password")}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-invalid={Boolean(errors.password)}
                />
                <button
                  type="button"
                  className="toggle-pw"
                  onClick={() => setShowPassword((shown) => !shown)}
                  aria-pressed={showPassword}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {errors.password ? (
                <small className="field-error">{errors.password}</small>
              ) : (
                isRegister && <small className="field-hint">At least 6 characters.</small>
              )}
            </label>

            {submitError && (
              <p className="banner banner-error" role="alert">
                {submitError}
              </p>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting
                ? isRegister
                  ? "Creating account…"
                  : "Signing in…"
                : isRegister
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          <p className="auth-switch">
            {isRegister ? "Already have an account?" : "New to SpendWise?"}{" "}
            <button type="button" className="link-btn" onClick={switchMode}>
              {isRegister ? "Sign in" : "Create an account"}
            </button>
          </p>
        </section>
      </div>
    </main>
  );
}
