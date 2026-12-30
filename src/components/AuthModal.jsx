import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  LoaderCircle,
  Mail,
  LockKeyhole,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

function AuthModal({ open, onClose }) {
  const { signUp, signIn, resendVerification, resetPassword } = useAuth();

  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [verificationPending, setVerificationPending] = useState(false);

  const resetForm = () => {
    setMode("login");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    setNotice("");
    setVerificationPending(false);
  };

  const resetAndClose = () => {
    resetForm();
    onClose();
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setNotice("");
    setPassword("");
    setConfirmPassword("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setNotice("");
    setSending(true);

    try {
      if (mode === "signup") {
        if (password !== confirmPassword) {
          throw new Error("Your passwords do not match.");
        }

        const { data, error } = await signUp(email, password);

        if (error) throw error;

        if (data?.session) {
          setNotice(
            "Your account has been created. You can now enter Your Universe.",
          );
        } else {
          setVerificationPending(true);
        }
      }

      if (mode === "login") {
        const { error } = await signIn(email, password);

        if (error) {
          if (
            error.code === "email_not_confirmed" ||
            error.message?.toLowerCase().includes("email not confirmed")
          ) {
            setVerificationPending(true);
            throw new Error(
              "Your email hasn't been verified yet. Check your inbox or resend the verification email.",
            );
          }

          throw error;
        }

        resetAndClose();
      }

      if (mode === "forgot") {
        const { error } = await resetPassword(email);

        if (error) throw error;

        setNotice(
          "If an account exists for this email, a password reset link will be sent.",
        );
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setNotice("");
    setSending(true);

    try {
      const { error } = await resendVerification(email);

      if (error) throw error;

      setNotice(
        "A new verification email has been requested. Check your inbox.",
      );
    } catch (err) {
      setError(err.message || "Could not resend the verification email.");
    } finally {
      setSending(false);
    }
  };

  const title =
    mode === "signup"
      ? "Create your account."
      : mode === "forgot"
        ? "Reset your password."
        : "Welcome back.";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/80 px-4 py-8 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) resetAndClose();
          }}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
            className="relative my-auto w-full max-w-md border border-white/10 bg-[#090909] p-7 shadow-2xl sm:p-9"
            initial={{ opacity: 0, y: 22, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
          >
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Close authentication window"
              className="absolute right-5 top-5 text-white/50 transition hover:text-white"
            >
              <X size={19} />
            </button>

            <div className="mb-7 flex h-11 w-11 items-center justify-center border border-[var(--accent-color)]/40 bg-[var(--accent-color)]/10 text-[var(--accent-color)]">
              {verificationPending ? (
                <Mail size={20} />
              ) : (
                <LockKeyhole size={20} />
              )}
            </div>

            {verificationPending ? (
              <>
                <p className="mb-3 text-[10px] font-semibold tracking-[0.3em] text-[var(--accent-color)]">
                  EMAIL VERIFICATION
                </p>

                <h2
                  id="auth-title"
                  className="text-3xl font-semibold text-white"
                >
                  Verify your email.
                </h2>

                <p className="mt-4 text-sm leading-7 text-white/60">
                  We've requested a verification email for{" "}
                  <span className="text-white">{email}</span>. Open it and
                  follow the link before signing in.
                </p>

                {notice && (
                  <p
                    role="status"
                    className="mt-4 text-xs leading-6 text-green-400"
                  >
                    {notice}
                  </p>
                )}

                {error && (
                  <p
                    role="alert"
                    className="mt-4 text-xs leading-6 text-red-400"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleResend}
                  disabled={sending}
                  className="mt-6 flex w-full items-center justify-center gap-2 bg-[var(--accent-color)] px-5 py-4 text-xs font-bold tracking-widest text-black disabled:opacity-60"
                >
                  {sending ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <>
                      RESEND VERIFICATION EMAIL <ArrowUpRight size={16} />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setVerificationPending(false);
                    setError("");
                    setNotice("");
                    setMode("login");
                  }}
                  className="mt-6 inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-[var(--accent-color)]"
                >
                  <ArrowLeft size={14} /> BACK TO SIGN IN
                </button>
              </>
            ) : (
              <>
                <p className="mb-3 text-[10px] font-semibold tracking-[0.3em] text-[var(--accent-color)]">
                  YOUR UNIVERSE ACCOUNT
                </p>

                <h2
                  id="auth-title"
                  className="text-3xl font-semibold text-white"
                >
                  {title}
                </h2>

                <p className="mt-3 text-sm leading-7 text-white/60">
                  {mode === "signup"
                    ? "Create an account to participate in the Your Universe experience."
                    : mode === "forgot"
                      ? "Enter your email address and we'll send instructions to reset your password."
                      : "Sign in to continue exploring your universe."}
                </p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  <div>
                    <label
                      htmlFor="universe-email"
                      className="mb-2 block text-[10px] font-semibold tracking-[0.2em] text-white/50"
                    >
                      EMAIL ADDRESS
                    </label>

                    <input
                      id="universe-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="w-full border border-white/15 bg-white/[0.04] px-4 py-4 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[var(--accent-color)]"
                    />
                  </div>

                  {mode !== "forgot" && (
                    <div>
                      <label
                        htmlFor="universe-password"
                        className="mb-2 block text-[10px] font-semibold tracking-[0.2em] text-white/50"
                      >
                        PASSWORD
                      </label>

                      <input
                        id="universe-password"
                        type="password"
                        autoComplete={
                          mode === "signup"
                            ? "new-password"
                            : "current-password"
                        }
                        required
                        minLength={8}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="At least 8 characters"
                        className="w-full border border-white/15 bg-white/[0.04] px-4 py-4 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[var(--accent-color)]"
                      />
                    </div>
                  )}

                  {mode === "signup" && (
                    <div>
                      <label
                        htmlFor="universe-confirm-password"
                        className="mb-2 block text-[10px] font-semibold tracking-[0.2em] text-white/50"
                      >
                        CONFIRM PASSWORD
                      </label>

                      <input
                        id="universe-confirm-password"
                        type="password"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(event.target.value)
                        }
                        placeholder="Enter your password again"
                        className="w-full border border-white/15 bg-white/[0.04] px-4 py-4 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[var(--accent-color)]"
                      />
                    </div>
                  )}

                  {mode === "login" && (
                    <div className="text-right">
                      <button
                        type="button"
                        onClick={() => changeMode("forgot")}
                        className="text-xs text-white/50 transition hover:text-[var(--accent-color)]"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}

                  {error && (
                    <p role="alert" className="text-xs leading-5 text-red-400">
                      {error}
                    </p>
                  )}

                  {notice && (
                    <p
                      role="status"
                      className="text-xs leading-5 text-green-400"
                    >
                      {notice}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    className="flex w-full items-center justify-center gap-3 bg-[var(--accent-color)] px-5 py-4 text-xs font-bold tracking-[0.18em] text-black transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
                  >
                    {sending ? (
                      <>
                        <LoaderCircle size={16} className="animate-spin" />
                        PLEASE WAIT...
                      </>
                    ) : (
                      <>
                        {mode === "signup"
                          ? "CREATE ACCOUNT"
                          : mode === "forgot"
                            ? "SEND RESET LINK"
                            : "SIGN IN"}
                        <ArrowUpRight size={16} />
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-6 text-center text-xs text-white/45">
                  {mode === "signup" ? (
                    <>
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => changeMode("login")}
                        className="font-semibold text-[var(--accent-color)]"
                      >
                        Sign in
                      </button>
                    </>
                  ) : mode === "login" ? (
                    <>
                      New to Your Universe?{" "}
                      <button
                        type="button"
                        onClick={() => changeMode("signup")}
                        className="font-semibold text-[var(--accent-color)]"
                      >
                        Create an account
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => changeMode("login")}
                      className="font-semibold text-[var(--accent-color)]"
                    >
                      Back to sign in
                    </button>
                  )}
                </div>

                <p className="mt-5 text-center text-[10px] leading-5 text-white/35">
                  Email verification is required before you can access account
                  features.
                </p>
              </>
            )}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default AuthModal;
