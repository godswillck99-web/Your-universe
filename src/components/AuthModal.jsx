import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, LoaderCircle, Mail, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

function AuthModal({ open, onClose }) {
  const { sendMagicLink } = useAuth();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSending(true);

    try {
      const result = await sendMagicLink(email);
      if (result.error) throw result.error;
      setSent(true);
    } catch (err) {
      setError(err.message || "We couldn't send the sign-in link. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const resetAndClose = () => {
    setEmail("");
    setError("");
    setSent(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 px-4 py-8 backdrop-blur-md"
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
            className="relative w-full max-w-md border border-white/10 bg-[#090909] p-7 shadow-2xl sm:p-9"
            initial={{ opacity: 0, y: 22, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
          >
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Close sign-in window"
              className="absolute right-5 top-5 text-white/50 transition hover:text-white"
            >
              <X size={19} />
            </button>

            <div className="mb-7 flex h-11 w-11 items-center justify-center border border-[var(--accent-color)]/40 bg-[var(--accent-color)]/10 text-[var(--accent-color)]">
              <Mail size={20} />
            </div>

            {sent ? (
              <>
                <p className="mb-3 text-[10px] font-semibold tracking-[0.3em] text-[var(--accent-color)]">
                  CHECK YOUR INBOX
                </p>
                <h2 id="auth-title" className="text-3xl font-semibold text-white">
                  Your link is on its way.
                </h2>
                <p className="mt-4 text-sm leading-7 text-white/60">
                  We sent a sign-in link to <span className="text-white">{email}</span>.
                  Open that email and follow the link to return to Your Universe.
                </p>
                <p className="mt-4 text-xs leading-6 text-white/40">
                  If it doesn't arrive, check your spam folder or try again with the correct address.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-7 inline-flex items-center gap-2 text-xs font-semibold tracking-widest text-[var(--accent-color)] transition hover:opacity-70"
                >
                  <ArrowLeft size={14} /> USE ANOTHER EMAIL
                </button>
              </>
            ) : (
              <>
                <p className="mb-3 text-[10px] font-semibold tracking-[0.3em] text-[var(--accent-color)]">
                  YOUR UNIVERSE ACCOUNT
                </p>
                <h2 id="auth-title" className="text-3xl font-semibold text-white">
                  Enter your universe.
                </h2>
                <p className="mt-3 text-sm leading-7 text-white/60">
                  Enter your email and we'll send you a secure sign-in link. No password needed.
                </p>

                <form onSubmit={handleSubmit} className="mt-8">
                  <label htmlFor="universe-email" className="mb-2 block text-[10px] font-semibold tracking-[0.2em] text-white/50">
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

                  {error && (
                    <p role="alert" className="mt-3 text-xs leading-5 text-red-400">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    className="mt-5 flex w-full items-center justify-center gap-3 bg-[var(--accent-color)] px-5 py-4 text-xs font-bold tracking-[0.18em] text-black transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
                  >
                    {sending ? (
                      <><LoaderCircle size={16} className="animate-spin" /> SENDING LINK...</>
                    ) : (
                      <>SEND MAGIC LINK <ArrowUpRight size={16} /></>
                    )}
                  </button>
                </form>
                <p className="mt-5 text-center text-[10px] leading-5 text-white/35">
                  By continuing, you'll use this email to access your account across the website.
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
