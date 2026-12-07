import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import SeoHead from "../components/SeoHead";
import TurnstileWidget from "../components/TurnstileWidget";
import { trackEvent } from "../lib/analytics";

export default function Auth() {
  const [searchParams, setSearchParams] = useSearchParams();
  const verifyToken = searchParams.get("verifyToken") || "";
  const resetToken = searchParams.get("resetToken") || "";

  const [mode, setMode] = useState(resetToken ? "reset" : "signup");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    honeypot: "",
  });
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.authenticated && data.user) {
          setCurrentUser(data.user);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!verifyToken) return;
    fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: verifyToken }),
    })
      .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
      .then(({ ok, d }) => {
        if (ok) {
          setStatusMessage(d.message || "Email verified successfully!");
          setCurrentUser((u) => (u ? { ...u, emailVerified: true } : u));
        } else {
          setErrorMessage(d.error || "Verification failed.");
        }
        setSearchParams({});
      })
      .catch(() => setErrorMessage("Unable to verify email right now."));
  }, [verifyToken, setSearchParams]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setStatusMessage("");
    setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      let endpoint = "/api/auth/signup";
      let payload = { ...formData, turnstileToken };

      if (mode === "login") {
        endpoint = "/api/auth/login";
        payload = {
          email: formData.email,
          password: formData.password,
          turnstileToken,
        };
      } else if (mode === "forgot") {
        endpoint = "/api/auth/forgot-password";
        payload = { email: formData.email };
      } else if (mode === "reset") {
        endpoint = "/api/auth/reset-password";
        payload = { token: resetToken, password: formData.password };
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMessage(data.error || "Authentication failed. Please try again.");
        return;
      }

      if (mode === "signup" || mode === "login") {
        trackEvent(mode === "signup" ? "signup" : "login");
        setCurrentUser(data.user || null);
      }
      if (mode === "reset") {
        setSearchParams({});
        setMode("login");
      }

      setStatusMessage(data.message || "Success!");
      setFormData({ name: "", email: "", password: "", honeypot: "" });
    } catch {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setCurrentUser(null);
    setStatusMessage("You have been signed out.");
  };

  const handleDeleteAccount = async () => {
    const res = await fetch("/api/auth/delete-account", { method: "DELETE" }).catch(
      () => null
    );
    if (res?.ok) {
      setCurrentUser(null);
      setStatusMessage("Your account has been deleted.");
    } else {
      setErrorMessage("Unable to delete account right now.");
    }
  };

  return (
    <>
      <SeoHead
        title={mode === "signup" ? "Sign Up" : "Log In"}
        description="Sign up or log in to your SIEME account."
        path="/auth"
        noIndex
      />
      <div className="px-6 sm:px-8 lg:px-12 py-12 flex items-center justify-center">
        <div className="w-full max-w-md glass-card rounded-2xl p-6 sm:p-8 animate-fade-in-up">
          <p className="text-xs uppercase tracking-[0.2em] text-teal-600 font-semibold">
            SIEME Account
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl text-zinc-950">
            {currentUser
              ? `Welcome, ${currentUser.name}`
              : mode === "signup"
              ? "Create Your Account"
              : mode === "login"
              ? "Log In to SIEME"
              : mode === "forgot"
              ? "Reset Password"
              : "Set New Password"}
          </h1>

          {!currentUser && (mode === "signup" || mode === "login") && (
            <div className="mt-6 grid grid-cols-2 gap-2 p-1 rounded-xl bg-zinc-100 border border-zinc-200">
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className={`py-2.5 rounded-lg text-sm font-semibold transition cursor-pointer ${
                  mode === "signup"
                    ? "bg-teal-500 text-white"
                    : "text-zinc-600 hover:text-zinc-950"
                }`}
              >
                Sign Up
              </button>
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`py-2.5 rounded-lg text-sm font-semibold transition cursor-pointer ${
                  mode === "login"
                    ? "bg-teal-500 text-white"
                    : "text-zinc-600 hover:text-zinc-950"
                }`}
              >
                Log In
              </button>
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="mt-5 rounded-xl bg-teal-50 border border-teal-300 p-4 text-sm text-teal-900"
            >
              {statusMessage}
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mt-5 rounded-xl bg-red-50 border border-red-300 p-4 text-sm text-red-900"
            >
              {errorMessage}
            </div>
          )}

          {currentUser ? (
            <div className="mt-6 space-y-4">
              <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4 text-sm text-zinc-700 space-y-1">
                <p>
                  <span className="font-semibold text-zinc-950">Email:</span>{" "}
                  {currentUser.email}
                </p>
                <p>
                  <span className="font-semibold text-zinc-950">Status:</span>{" "}
                  {currentUser.emailVerified ? "Verified" : "Pending email verification"}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full py-3 rounded-xl bg-blue-950 hover:bg-teal-600 text-white font-semibold transition cursor-pointer"
              >
                Log Out
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="w-full py-2.5 rounded-xl border border-zinc-300 hover:bg-red-50 hover:border-red-300 text-zinc-700 hover:text-red-800 text-xs font-semibold transition cursor-pointer"
              >
                Delete Account
              </button>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <input
                  type="text"
                  name="honeypot"
                  value={formData.honeypot}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />

                {mode === "signup" && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-zinc-950"
                    />
                  </div>
                )}

                {mode !== "reset" && (
                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                    >
                      Email
                    </label>
                    <input
                      id="auth-email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-zinc-950"
                    />
                  </div>
                )}

                {mode !== "forgot" && (
                  <div>
                    <label
                      htmlFor="auth-password"
                      className="block text-xs uppercase tracking-wider text-zinc-600 font-semibold mb-2"
                    >
                      Password
                    </label>
                    <input
                      id="auth-password"
                      name="password"
                      type="password"
                      required
                      minLength={8}
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full rounded-xl bg-white border border-zinc-300 focus:border-teal-600 px-4 py-3 text-zinc-950"
                    />
                  </div>
                )}

                {(mode === "signup" || mode === "login") && (
                  <TurnstileWidget onVerify={setTurnstileToken} />
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full mt-2 py-3.5 rounded-xl bg-blue-950 hover:bg-teal-600 disabled:opacity-60 text-white font-semibold transition cursor-pointer shadow-[0_10px_28px_-6px_rgba(13,148,136,0.65)]"
                >
                  {submitting
                    ? "Please wait..."
                    : mode === "signup"
                    ? "Sign Up"
                    : mode === "login"
                    ? "Log In"
                    : mode === "forgot"
                    ? "Send Reset Link"
                    : "Update Password"}
                </button>
              </form>

              <p className="mt-6 text-center text-xs text-zinc-600 space-y-2">
                {mode === "signup" ? (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="text-teal-600 hover:text-teal-600 font-semibold cursor-pointer"
                    >
                      Log in
                    </button>
                  </>
                ) : mode === "login" ? (
                  <>
                    Don&apos;t have an account?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("signup")}
                      className="text-teal-600 hover:text-teal-600 font-semibold cursor-pointer"
                    >
                      Sign up
                    </button>
                    <span className="block mt-2">
                      <button
                        type="button"
                        onClick={() => switchMode("forgot")}
                        className="text-zinc-600 hover:text-teal-600 font-medium cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </span>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => switchMode("login")}
                    className="text-teal-600 hover:text-teal-600 font-semibold cursor-pointer"
                  >
                    Back to Log In
                  </button>
                )}
              </p>
            </>
          )}
        </div>
      </div>
    </>
  );
}
