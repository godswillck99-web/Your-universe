import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  LockKeyhole,
  MailOpen,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import AuthModal from "../components/AuthModal";

const UNLOCK_AT = new Date("2027-12-31T00:00:00+01:00").getTime();
const MAX_LENGTH = 5000;

function getTimeLeft() {
  return Math.max(0, UNLOCK_AT - Date.now());
}

function formatCountdown(milliseconds) {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}

function TimeCapsule() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const [message, setMessage] = useState("");
  const [hasCapsule, setHasCapsule] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");
  const [checking, setChecking] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [authOpen, setAuthOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);

  const unlocked = timeLeft <= 0;
  const countdown = useMemo(() => formatCountdown(timeLeft), [timeLeft]);

  // Keep the countdown updated.
  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  // Load the user's capsule only when their email is verified.
  const loadCapsule = useCallback(async () => {
    if (!isAuthenticated || !user) {
      setHasCapsule(false);
      setSavedMessage("");
      setChecking(false);
      setError("");
      return;
    }

    setChecking(true);
    setError("");

    // Before the unlock date, only check whether a capsule exists.
    // The actual message must remain inaccessible until unlocking.
    if (!unlocked) {
      const { data, error: statusError } = await supabase.rpc(
        "has_my_time_capsule",
      );

      if (statusError) {
        console.error("Could not check time capsule status:", statusError);

        setError(
          "We couldn't check your capsule status. Please refresh and try again.",
        );
      } else {
        setHasCapsule(Boolean(data));
      }

      setChecking(false);
      return;
    }

    // After unlocking, retrieve only this user's capsule.
    const { data, error: readError } = await supabase
      .from("time_capsules")
      .select("message, unlock_date")
      .eq("user_id", user.id)
      .maybeSingle();

    if (readError) {
      console.error("Could not open time capsule:", readError);
      setError("Your capsule couldn't be opened. Please try again.");
    } else if (data) {
      setHasCapsule(true);
      setSavedMessage(data.message);
    } else {
      setHasCapsule(false);
      setSavedMessage("");
    }

    setChecking(false);
  }, [unlocked, user, isAuthenticated]);

  useEffect(() => {
    if (authLoading) return;

    loadCapsule();
  }, [authLoading, loadCapsule]);

  // Seal the user's message.
  const handleSeal = async (event) => {
    event.preventDefault();

    const cleanMessage = message.trim();

    if (
      !isAuthenticated ||
      !user ||
      !cleanMessage ||
      submitting ||
      hasCapsule
    ) {
      return;
    }

    if (cleanMessage.length > MAX_LENGTH) {
      setError(
        `Your message must be ${MAX_LENGTH.toLocaleString()} characters or fewer.`,
      );
      return;
    }

    setSubmitting(true);
    setError("");

    const { error: insertError } = await supabase.from("time_capsules").insert({
      user_id: user.id,
      message: cleanMessage,
      unlock_date: "2027-12-31",
    });

    if (insertError) {
      console.error("Could not seal time capsule:", insertError);

      if (insertError.code === "23505") {
        setHasCapsule(true);
        setError("A time capsule has already been sealed with this account.");
      } else {
        setError("Your message couldn't be sealed. Please try again.");
      }
    } else {
      setHasCapsule(true);
      setMessage("");
    }

    setSubmitting(false);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-black px-5 pb-24 pt-36 text-white sm:px-8">
      {/* BACKGROUND */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_55%)]" />

      <div className="pointer-events-none absolute left-1/2 top-40 h-72 w-72 -translate-x-1/2 rounded-full border border-[var(--accent-color)]/10" />

      <div className="pointer-events-none absolute left-1/2 top-44 h-60 w-60 -translate-x-1/2 rounded-full border border-[var(--accent-color)]/10" />

      <div className="relative z-10 mx-auto max-w-4xl">
        {/* HEADER */}
        <motion.header
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 border border-[var(--accent-color)]/30 bg-[var(--accent-color)]/5 px-4 py-2 text-[10px] tracking-[0.25em] text-[var(--accent-color)]">
            <Sparkles size={13} />A MESSAGE TO YOUR FUTURE SELF
          </div>

          <h1
            className="text-4xl font-black tracking-tight sm:text-6xl"
            style={{ fontFamily: "'Orbitron', sans-serif" }}
          >
            TIME <span style={{ color: "var(--accent-color)" }}>CAPSULE</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/50 sm:text-base">
            Leave a message for the person you'll become. Your words will stay
            sealed until the final day of 2027.
          </p>
        </motion.header>

        {/* COUNTDOWN */}
        <section className="mb-8 border border-white/10 bg-white/[0.025] p-6 sm:p-9">
          <div className="mb-7 flex items-center justify-center gap-3 text-[10px] tracking-[0.24em] text-white/45">
            <Clock3 size={15} style={{ color: "var(--accent-color)" }} />

            {unlocked
              ? "YOUR CAPSULE IS READY"
              : "SEALED UNTIL DECEMBER 31, 2027 · WAT"}
          </div>

          {unlocked ? (
            <div className="text-center">
              <div className="mb-4 text-4xl">✦</div>

              <h2 className="text-2xl font-bold sm:text-3xl">
                The future is here.
              </h2>

              <p className="mt-3 text-sm text-white/50">
                Your time capsule can now be opened.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2 sm:gap-4">
              {[
                ["DAYS", countdown.days],
                ["HOURS", countdown.hours],
                ["MINUTES", countdown.minutes],
                ["SECONDS", countdown.seconds],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="border border-white/10 bg-black/40 px-2 py-5 text-center sm:py-7"
                >
                  <div
                    className="text-2xl font-bold tabular-nums sm:text-4xl"
                    style={{ color: "var(--accent-color)" }}
                  >
                    {String(value).padStart(2, "0")}
                  </div>

                  <div className="mt-2 text-[8px] tracking-[0.18em] text-white/35 sm:text-[10px]">
                    {label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* AUTHENTICATION AND CAPSULE CONTENT */}
        {authLoading || checking ? (
          <div className="border border-white/10 bg-white/[0.025] p-8 text-center text-sm text-white/45">
            Checking your time capsule...
          </div>
        ) : !isAuthenticated ? (
          <div className="border border-white/10 bg-white/[0.025] p-8 text-center sm:p-10">
            <LockKeyhole
              className="mx-auto mb-5"
              size={30}
              style={{ color: "var(--accent-color)" }}
            />

            <h2 className="text-xl font-bold">
              Sign in to create your capsule
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-white/50">
              Your capsule is private and tied to your Your Universe account.
              Sign in with your verified email to seal a message or read it when
              it unlocks.
            </p>

            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="mt-7 inline-flex items-center gap-2 bg-[var(--accent-color)] px-6 py-3 text-xs font-bold tracking-[0.16em] text-black transition hover:brightness-110"
            >
              SIGN IN <ArrowUpRight size={15} />
            </button>
          </div>
        ) : hasCapsule && unlocked ? (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="border border-[var(--accent-color)]/30 bg-[var(--accent-color)]/[0.04] p-7 sm:p-10"
          >
            <div
              className="mb-5 flex items-center gap-2 text-xs tracking-[0.2em]"
              style={{ color: "var(--accent-color)" }}
            >
              <MailOpen size={17} />
              CAPSULE OPENED
            </div>

            <h2 className="mb-5 text-2xl font-bold">
              A message from your past self.
            </h2>

            <div className="whitespace-pre-wrap break-words border-l-2 border-[var(--accent-color)]/60 bg-black/30 p-5 text-sm leading-8 text-white/80">
              {savedMessage}
            </div>

            <p className="mt-5 text-xs text-white/35">
              This message is private and can only be viewed from its owner's
              account.
            </p>
          </motion.section>
        ) : hasCapsule ? (
          <div className="border border-[var(--accent-color)]/25 bg-[var(--accent-color)]/[0.04] p-8 text-center sm:p-10">
            <LockKeyhole
              className="mx-auto mb-5"
              size={32}
              style={{ color: "var(--accent-color)" }}
            />

            <h2 className="text-2xl font-bold">Your message is sealed.</h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-white/50">
              Your words are safely stored. You can return on December 31, 2027
              to discover what you wrote to your future self.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 text-xs text-white/40">
              <ShieldCheck size={15} style={{ color: "var(--accent-color)" }} />
              PRIVATE · ONE-TIME CAPSULE
            </div>
          </div>
        ) : unlocked ? (
          <div className="border border-white/10 bg-white/[0.025] p-8 text-center">
            <CheckCircle2
              className="mx-auto mb-4"
              size={30}
              style={{ color: "var(--accent-color)" }}
            />

            <h2 className="text-xl font-bold">No capsule was found.</h2>

            <p className="mt-3 text-sm text-white/50">
              There isn't a sealed message on this account.
            </p>
          </div>
        ) : (
          <section className="border border-white/10 bg-white/[0.025] p-6 sm:p-9">
            <div className="mb-6 flex items-start gap-3">
              <div
                className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--accent-color)]/25 bg-[var(--accent-color)]/10"
                style={{ color: "var(--accent-color)" }}
              >
                <LockKeyhole size={18} />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  Write your future a letter.
                </h2>

                <p className="mt-2 text-xs leading-6 text-white/45">
                  Be honest. Write about your hopes, the things you're working
                  towards, or what you want to remember.
                </p>
              </div>
            </div>

            <form onSubmit={handleSeal}>
              <label
                htmlFor="time-capsule-message"
                className="mb-3 block text-[10px] font-semibold tracking-[0.2em] text-white/50"
              >
                YOUR MESSAGE
              </label>

              <textarea
                id="time-capsule-message"
                value={message}
                onChange={(event) =>
                  setMessage(event.target.value.slice(0, MAX_LENGTH))
                }
                maxLength={MAX_LENGTH}
                rows={9}
                placeholder="Dear future me..."
                className="w-full resize-y border border-white/10 bg-black/50 p-4 text-sm leading-7 text-white outline-none transition placeholder:text-white/20 focus:border-[var(--accent-color)]/60"
              />

              <div className="mt-2 flex justify-between gap-3 text-[10px] text-white/30">
                <span>Up to 5,000 characters</span>

                <span className="tabular-nums">
                  {message.length.toLocaleString()} / 5,000
                </span>
              </div>

              <div className="mt-5 flex gap-3 border border-white/10 bg-black/30 p-4 text-xs leading-6 text-white/45">
                <ShieldCheck
                  className="mt-0.5 shrink-0"
                  size={17}
                  style={{ color: "var(--accent-color)" }}
                />

                <p>
                  Once sealed, your message cannot be edited or deleted. Only
                  your account can read it after the unlock date. Please review
                  it carefully before submitting.
                </p>
              </div>

              {error && (
                <p role="alert" className="mt-4 text-xs leading-6 text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={!message.trim() || submitting}
                className="mt-6 flex w-full items-center justify-center gap-3 bg-[var(--accent-color)] px-6 py-4 text-xs font-bold tracking-[0.18em] text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {submitting
                  ? "SEALING YOUR MESSAGE..."
                  : "SEAL MY TIME CAPSULE"}

                {!submitting && <LockKeyhole size={15} />}
              </button>
            </form>
          </section>
        )}

        {error && !hasCapsule && !isAuthenticated && (
          <p className="mt-4 text-center text-xs text-red-400">{error}</p>
        )}

        <p className="mt-8 text-center text-[10px] leading-6 tracking-wide text-white/25">
          ONE MESSAGE · ONE ACCOUNT · ONE MOMENT IN TIME
        </p>
      </div>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </main>
  );
}

export default TimeCapsule;
