import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Crown,
  LockKeyhole,
  RefreshCw,
  Sparkles,
  Trophy,
  XCircle,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  CircleX,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import AuthModal from "../components/AuthModal";

const QUESTION_TIME_SECONDS = 15;

const QUESTIONS = [
  {
    id: 1,
    level: "EASY",
    points: 10,
    prompt:
      "I have keys but no locks, space but no room. You can enter, but you cannot go outside. What am I?",
  },
  {
    id: 2,
    level: "EASY",
    points: 10,
    prompt: "The more you take, the more you leave behind. What are they?",
  },
  {
    id: 3,
    level: "EASY",
    points: 10,
    prompt:
      "I have hands but cannot clap. I have a face but cannot smile. What am I?",
  },
  {
    id: 4,
    level: "EASY",
    points: 10,
    prompt: "What gets wetter the more it dries?",
  },
  {
    id: 5,
    level: "EASY",
    points: 10,
    prompt: "I have one eye but cannot see. What am I?",
  },
  {
    id: 6,
    level: "CHALLENGING",
    points: 20,
    prompt:
      "I speak without a mouth and hear without ears. I have no body, but I come alive with the wind. What am I?",
  },
  {
    id: 7,
    level: "CHALLENGING",
    points: 20,
    prompt: "I can fill an entire room, yet I take up no space. What am I?",
  },
  {
    id: 8,
    level: "CHALLENGING",
    points: 20,
    prompt:
      "What appears once in a minute, twice in a moment, but never in a thousand years?",
  },
  {
    id: 9,
    level: "CHALLENGING",
    points: 20,
    prompt: "I travel around the world while staying in one corner. What am I?",
  },
  {
    id: 10,
    level: "CHALLENGING",
    points: 20,
    prompt: "I am always ahead of you, but you can never see me. What am I?",
  },
  {
    id: 11,
    level: "TOUGH",
    points: 30,
    prompt:
      "The more you keep me, the less you can share me. Once you share me, I am no longer what I was. What am I?",
  },
  {
    id: 12,
    level: "TOUGH",
    points: 30,
    prompt: "What can be broken without being touched?",
  },
  {
    id: 13,
    level: "TOUGH",
    points: 30,
    prompt: "The more of me there is, the less you can see. What am I?",
  },
  {
    id: 14,
    level: "TOUGH",
    points: 30,
    prompt:
      "What can you hold in your left hand, but never in your right hand?",
  },
  {
    id: 15,
    level: "TOUGH",
    points: 30,
    prompt:
      "I have 13 hearts, but no lungs, stomach, or other organs. What am I?",
  },
];

function formatElapsed(milliseconds) {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

async function getFunctionErrorMessage(invokeError) {
  if (!invokeError) return "An unknown error occurred.";

  try {
    const response = invokeError.context;

    if (response) {
      const details = await response.clone().json();

      if (details?.error) return details.error;
      if (details?.message) return details.message;
    }
  } catch {
    // The response may not contain JSON.
  }

  return invokeError.message || "The challenge service encountered an error.";
}

function RiddleReview({ review }) {
  const [expanded, setExpanded] = useState({});

  if (!review?.length) {
    return (
      <div className="mt-8 border border-white/10 bg-black/30 p-6 text-center">
        <BookOpenCheck className="mx-auto mb-3 text-white/30" size={28} />
        <h3 className="font-bold">REVIEW UNAVAILABLE</h3>
        <p className="mt-2 text-sm leading-6 text-white/45">
          Your answers were not saved for this attempt. New completed attempts
          will have a full review available.
        </p>
      </div>
    );
  }

  const correctCount = review.filter((item) => item.isCorrect).length;
  const incorrectCount = review.length - correctCount;

  return (
    <div className="mt-10 border-t border-white/10 pt-8 text-left">
      <div className="mb-7 text-center">
        <div className="mb-3 inline-flex items-center gap-2 border border-[var(--accent-color)]/30 bg-[var(--accent-color)]/5 px-4 py-2 text-[10px] tracking-[0.2em] text-[var(--accent-color)]">
          <BookOpenCheck size={14} />
          YOUR LEARNING SESSION
        </div>

        <h3 className="text-2xl font-black tracking-tight">RIDDLE REVIEW</h3>

        <p className="mt-2 text-sm text-white/40">
          Look back at your answers and discover what you missed.
        </p>
      </div>

      <div className="mb-7 grid grid-cols-2 gap-3">
        <div className="border border-green-400/20 bg-green-400/[0.04] p-4 text-center">
          <CircleCheck className="mx-auto mb-2 text-green-400" size={21} />
          <p className="text-2xl font-black text-green-400">{correctCount}</p>
          <p className="mt-1 text-[10px] tracking-widest text-white/40">
            CORRECT
          </p>
        </div>

        <div className="border border-red-400/20 bg-red-400/[0.04] p-4 text-center">
          <CircleX className="mx-auto mb-2 text-red-400" size={21} />
          <p className="text-2xl font-black text-red-400">{incorrectCount}</p>
          <p className="mt-1 text-[10px] tracking-widest text-white/40">
            INCORRECT
          </p>
        </div>
      </div>

      <div className="mb-5 flex items-center justify-between">
        <p className="text-[10px] tracking-[0.2em] text-white/35">
          ALL QUESTIONS
        </p>
        <p className="text-[10px] tracking-widest text-white/30">
          {review.length} QUESTIONS
        </p>
      </div>

      <div className="space-y-3">
        {review.map((item, index) => {
          const question = QUESTIONS[index];
          const isOpen = Boolean(expanded[index]);

          return (
            <div
              key={item.questionNumber}
              className={`overflow-hidden border ${
                item.isCorrect
                  ? "border-green-400/20 bg-green-400/[0.025]"
                  : "border-red-400/20 bg-red-400/[0.025]"
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  setExpanded((previous) => ({
                    ...previous,
                    [index]: !previous[index],
                  }))
                }
                className="flex w-full items-center justify-between gap-4 p-4 text-left transition hover:bg-white/[0.025] sm:p-5"
                aria-expanded={isOpen}
              >
                <div className="flex min-w-0 items-center gap-3">
                  {item.isCorrect ? (
                    <CheckCircle2
                      className="shrink-0 text-green-400"
                      size={20}
                    />
                  ) : (
                    <XCircle className="shrink-0 text-red-400" size={20} />
                  )}

                  <div className="min-w-0">
                    <p className="text-[10px] tracking-widest text-white/35">
                      QUESTION {item.questionNumber}
                    </p>

                    <p className="mt-1 truncate text-xs font-bold tracking-wider sm:text-sm">
                      {question.level} · {question.points} POINTS
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`text-[9px] font-bold tracking-widest ${
                      item.isCorrect ? "text-green-400" : "text-red-400"
                    }`}
                  >
                    {item.isCorrect ? "CORRECT" : "INCORRECT"}
                  </span>

                  {isOpen ? (
                    <ChevronUp size={17} className="text-white/40" />
                  ) : (
                    <ChevronDown size={17} className="text-white/40" />
                  )}
                </div>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-5 border-t border-white/10 p-4 sm:p-5">
                      <div>
                        <p className="mb-2 text-[9px] tracking-[0.2em] text-white/35">
                          THE RIDDLE
                        </p>
                        <p className="text-sm leading-7 text-white/80">
                          {question.prompt}
                        </p>
                      </div>

                      <div>
                        <p className="mb-2 text-[9px] tracking-[0.2em] text-white/35">
                          YOUR ANSWER
                        </p>

                        <p
                          className={`text-sm font-semibold ${
                            item.isCorrect ? "text-green-400" : "text-red-300"
                          }`}
                        >
                          {item.playerAnswer || "Not answered"}
                        </p>
                      </div>

                      <div className="border border-green-400/15 bg-green-400/[0.04] p-4">
                        <p className="mb-2 text-[9px] tracking-[0.2em] text-green-400/70">
                          CORRECT ANSWER
                        </p>

                        <p className="text-sm font-bold text-green-400">
                          {item.correctAnswer}
                        </p>
                      </div>

                      <div>
                        <p className="mb-2 text-[9px] tracking-[0.2em] text-[var(--accent-color)]">
                          UNDERSTANDING THE ANSWER
                        </p>

                        <p className="text-xs leading-7 text-white/55">
                          {item.explanation}
                        </p>
                      </div>

                      <p className="text-[10px] tracking-widest text-white/30">
                        POINTS EARNED: {item.pointsEarned} / {question.points}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RiddleChallenge() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  const [authOpen, setAuthOpen] = useState(false);
  const [phase, setPhase] = useState("intro");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [draftAnswer, setDraftAnswer] = useState("");
  const [answers, setAnswers] = useState([]);
  const [deadline, setDeadline] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_TIME_SECONDS);
  const [backendLoading, setBackendLoading] = useState(false);
  const [attempt, setAttempt] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [reviewOpen, setReviewOpen] = useState(false);

  const startedAtRef = useRef(0);
  const finalAnswersRef = useRef([]);
  const elapsedRef = useRef(0);
  const timeoutHandledRef = useRef(false);

  const currentQuestion = QUESTIONS[questionIndex];

  const checkAttempt = useCallback(async () => {
    if (!user) {
      setAttempt(null);
      return;
    }

    setBackendLoading(true);
    setError("");

    try {
      const { data, error: invokeError } = await supabase.functions.invoke(
        "riddle-challenge",
        {
          body: { action: "status" },
        },
      );

      if (invokeError) {
        const message = await getFunctionErrorMessage(invokeError);

        console.error("Riddle challenge backend error:", {
          message,
          status: invokeError.context?.status,
          error: invokeError,
        });

        setError(`Challenge service error: ${message}`);
        return;
      }

      if (data?.error) {
        setError(data.error);
        return;
      }

      setAttempt(data?.attempt ?? null);
    } catch (err) {
      console.error("Unexpected challenge error:", err);
      setError(err.message || "An unexpected challenge error occurred.");
    } finally {
      setBackendLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && user) checkAttempt();

    if (!authLoading && !user) {
      setAttempt(null);
      setBackendLoading(false);
    }
  }, [authLoading, user, checkAttempt]);

  const submitAttempt = useCallback(async (finalAnswers) => {
    setPhase("submitting");
    setError("");

    finalAnswersRef.current = finalAnswers;

    if (!elapsedRef.current) {
      elapsedRef.current = Math.max(10000, Date.now() - startedAtRef.current);
    }

    const { data, error: invokeError } = await supabase.functions.invoke(
      "riddle-challenge",
      {
        body: {
          action: "submit",
          answers: finalAnswers,
          elapsed_ms: elapsedRef.current,
        },
      },
    );

    if (invokeError) {
      console.error("Could not submit riddle attempt:", invokeError);

      setError(await getFunctionErrorMessage(invokeError));

      setPhase("submit-error");
      return;
    }

    if (!data?.success) {
      setError(data?.error || "Your result could not be saved.");
      setPhase("submit-error");
      return;
    }

    setResult(data);
    setAttempt(data.attempt ?? null);
    setPhase("result");
  }, []);

  const advance = useCallback(
    (answer) => {
      if (phase !== "playing") return;

      const nextAnswers = [...answers, String(answer ?? "").trim()];

      setAnswers(nextAnswers);
      setDraftAnswer("");
      timeoutHandledRef.current = true;

      if (questionIndex === QUESTIONS.length - 1) {
        submitAttempt(nextAnswers);
        return;
      }

      setQuestionIndex((index) => index + 1);
      setDeadline(Date.now() + QUESTION_TIME_SECONDS * 1000);
      setSecondsLeft(QUESTION_TIME_SECONDS);
    },
    [answers, phase, questionIndex, submitAttempt],
  );

  useEffect(() => {
    if (phase !== "playing") return undefined;

    timeoutHandledRef.current = false;

    const interval = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));

      setSecondsLeft(remaining);

      if (Date.now() >= deadline && !timeoutHandledRef.current) {
        timeoutHandledRef.current = true;
        advance("");
      }
    }, 200);

    return () => window.clearInterval(interval);
  }, [phase, deadline, advance]);

  const startChallenge = () => {
    if (!isAuthenticated || !user || attempt || backendLoading || error) return;

    setAnswers([]);
    setQuestionIndex(0);
    setDraftAnswer("");
    setResult(null);
    setReviewOpen(false);
    setError("");

    startedAtRef.current = Date.now();
    elapsedRef.current = 0;
    timeoutHandledRef.current = false;

    setSecondsLeft(QUESTION_TIME_SECONDS);
    setDeadline(Date.now() + QUESTION_TIME_SECONDS * 1000);
    setPhase("playing");
  };

  const retrySubmission = () => {
    submitAttempt(finalAnswersRef.current);
  };

  const progress =
    phase === "playing"
      ? (questionIndex / QUESTIONS.length) * 100
      : phase === "result"
        ? 100
        : 0;

  const completedAttempt = result?.attempt ?? attempt;
  const review = completedAttempt?.review ?? [];

  return (
    <main className="relative min-h-screen overflow-hidden bg-black px-5 pb-24 pt-36 text-white sm:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.12),transparent_55%)]" />

      <div className="pointer-events-none absolute left-1/2 top-48 h-72 w-72 -translate-x-1/2 rounded-full border border-[var(--accent-color)]/10" />

      <div className="relative z-10 mx-auto max-w-4xl">
        <motion.header
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 border border-[var(--accent-color)]/30 bg-[var(--accent-color)]/5 px-4 py-2 text-[10px] tracking-[0.25em] text-[var(--accent-color)]">
            <Sparkles size={13} /> THE TEST OF WIT
          </div>

          <h1
            className="text-4xl font-black tracking-tight sm:text-6xl"
            style={{ fontFamily: "'Orbitron', sans-serif" }}
          >
            RIDDLE{" "}
            <span style={{ color: "var(--accent-color)" }}>CHALLENGE</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/50 sm:text-base">
            Fifteen riddles. Three levels. One chance to prove how sharp your
            thinking can be.
          </p>
        </motion.header>

        {phase === "playing" ? (
          <section className="border border-white/10 bg-white/[0.025] p-6 sm:p-10">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[10px] tracking-[0.25em] text-white/35">
                  QUESTION {questionIndex + 1} OF {QUESTIONS.length}
                </p>

                <p
                  className="mt-2 text-sm font-bold tracking-widest"
                  style={{ color: "var(--accent-color)" }}
                >
                  {currentQuestion.level} · {currentQuestion.points} POINTS
                </p>
              </div>

              <div
                className={`flex items-center gap-2 border px-4 py-3 tabular-nums ${
                  secondsLeft <= 8
                    ? "border-red-400/40 text-red-300"
                    : "border-white/10 text-white"
                }`}
              >
                <Clock3 size={16} />
                <span className="text-lg font-bold">
                  00:{String(secondsLeft).padStart(2, "0")}
                </span>
              </div>
            </div>

            <div className="mb-7 h-1 overflow-hidden bg-white/10">
              <div
                className="h-full transition-all"
                style={{
                  width: `${progress}%`,
                  background: "var(--accent-color)",
                }}
              />
            </div>

            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <p className="mb-4 text-xs tracking-[0.2em] text-white/30">
                THINK CAREFULLY
              </p>

              <h2 className="min-h-36 text-2xl font-semibold leading-relaxed sm:text-3xl">
                {currentQuestion.prompt}
              </h2>
            </motion.div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                advance(draftAnswer);
              }}
              className="mt-9"
            >
              <label
                htmlFor="riddle-answer"
                className="mb-3 block text-[10px] tracking-[0.2em] text-white/40"
              >
                YOUR ANSWER
              </label>

              <input
                id="riddle-answer"
                autoComplete="off"
                maxLength={100}
                value={draftAnswer}
                onChange={(event) => setDraftAnswer(event.target.value)}
                placeholder="Type your answer..."
                className="w-full border border-white/15 bg-black/50 px-5 py-4 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[var(--accent-color)]"
              />

              <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <p className="self-center text-xs text-white/30">
                  No penalty for an incorrect answer. It simply earns 0 points.
                </p>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-3 bg-[var(--accent-color)] px-7 py-4 text-xs font-bold tracking-widest text-black transition hover:brightness-110"
                >
                  {questionIndex === QUESTIONS.length - 1
                    ? "FINISH CHALLENGE"
                    : "SUBMIT ANSWER"}
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>
          </section>
        ) : phase === "submitting" ? (
          <section className="border border-white/10 bg-white/[0.025] p-12 text-center">
            <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-[var(--accent-color)]" />
            <h2 className="text-xl font-bold">VALIDATING YOUR RESULT</h2>
            <p className="mt-3 text-sm text-white/45">
              Your answers are being checked securely.
            </p>
          </section>
        ) : phase === "submit-error" ? (
          <section className="border border-red-400/20 bg-red-400/[0.04] p-8 text-center sm:p-10">
            <XCircle className="mx-auto mb-4 text-red-300" size={32} />

            <h2 className="text-xl font-bold">RESULT NOT SAVED</h2>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-white/55">
              {error}
            </p>

            <button
              onClick={retrySubmission}
              className="mt-7 inline-flex items-center gap-2 border border-white/15 px-6 py-3 text-xs font-bold tracking-widest transition hover:border-[var(--accent-color)]"
            >
              <RefreshCw size={15} />
              RETRY SUBMISSION
            </button>
          </section>
        ) : phase === "result" ? (
          <section className="border border-[var(--accent-color)]/25 bg-white/[0.025] p-8 text-center sm:p-12">
            <Trophy
              className="mx-auto mb-5"
              size={38}
              style={{ color: "var(--accent-color)" }}
            />

            <p className="text-[10px] tracking-[0.3em] text-white/35">
              CHALLENGE COMPLETED
            </p>

            <h2
              className="mt-3 text-5xl font-black tabular-nums"
              style={{ color: "var(--accent-color)" }}
            >
              {result?.score ?? attempt?.score ?? 0}
              <span className="ml-2 text-sm tracking-widest text-white/40">
                / 300 PTS
              </span>
            </h2>

            <p className="mt-4 text-sm text-white/50">
              Your time:{" "}
              {formatElapsed(result?.elapsed_ms ?? attempt?.elapsed_ms ?? 0)}
            </p>

            <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-white/45">
              Your score has been recorded. Your place on the global leaderboard
              will reflect your result.
            </p>

            <p className="mt-5 text-xs tracking-widest text-[var(--accent-color)]">
              ONE ATTEMPT · RESULT SEALED
            </p>

            <button
              type="button"
              onClick={() => setReviewOpen((previous) => !previous)}
              className="mt-8 inline-flex items-center justify-center gap-3 border border-[var(--accent-color)]/40 px-7 py-4 text-xs font-bold tracking-widest text-[var(--accent-color)] transition hover:bg-[var(--accent-color)]/10"
            >
              <BookOpenCheck size={17} />
              {reviewOpen ? "CLOSE RIDDLE REVIEW" : "REVIEW MY ANSWERS"}
              {reviewOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>

            {reviewOpen && <RiddleReview review={review} />}
          </section>
        ) : (
          <section className="border border-white/10 bg-white/[0.025] p-7 sm:p-10">
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ["EASY", "5 RIDDLES", "10 PTS EACH"],
                ["CHALLENGING", "5 RIDDLES", "20 PTS EACH"],
                ["TOUGH", "5 RIDDLES", "30 PTS EACH"],
              ].map(([level, count, points]) => (
                <div
                  key={level}
                  className="border border-white/10 bg-black/30 p-5 text-center"
                >
                  <p
                    className="text-xs font-bold tracking-widest"
                    style={{ color: "var(--accent-color)" }}
                  >
                    {level}
                  </p>
                  <p className="mt-3 text-sm text-white/60">{count}</p>
                  <p className="mt-1 text-[10px] tracking-widest text-white/30">
                    {points}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 space-y-4 border-y border-white/10 py-7 text-sm leading-7 text-white/55">
              <p className="flex gap-3">
                <Clock3
                  className="mt-1 shrink-0"
                  size={17}
                  style={{ color: "var(--accent-color)" }}
                />
                You have 15 seconds for each riddle. When time runs out, that
                question earns 0 points.
              </p>

              <p className="flex gap-3">
                <CheckCircle2
                  className="mt-1 shrink-0"
                  size={17}
                  style={{ color: "var(--accent-color)" }}
                />
                Correct answers earn the points shown for their level. Incorrect
                answers earn 0.
              </p>

              <p className="flex gap-3">
                <LockKeyhole
                  className="mt-1 shrink-0"
                  size={17}
                  style={{ color: "var(--accent-color)" }}
                />
                One submitted attempt per account. Your final score cannot be
                changed.
              </p>
            </div>

            {authLoading || backendLoading ? (
              <p className="py-8 text-center text-sm text-white/40">
                Checking your challenge access...
              </p>
            ) : !isAuthenticated ? (
              <div className="py-8 text-center">
                <LockKeyhole
                  className="mx-auto mb-4"
                  size={28}
                  style={{ color: "var(--accent-color)" }}
                />

                <h2 className="text-xl font-bold">
                  Sign in to enter the challenge
                </h2>

                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-white/45">
                  Your attempt and score are linked to your Your Universe
                  account. You can explore the rules now and sign in when you're
                  ready.
                </p>

                <button
                  onClick={() => setAuthOpen(true)}
                  className="mt-6 bg-[var(--accent-color)] px-7 py-4 text-xs font-bold tracking-widest text-black transition hover:brightness-110"
                >
                  SIGN IN TO PLAY
                </button>
              </div>
            ) : attempt ? (
              <div className="py-8 text-center">
                <Crown
                  className="mx-auto mb-4"
                  size={30}
                  style={{ color: "var(--accent-color)" }}
                />

                <h2 className="text-xl font-bold">
                  Your attempt is already recorded
                </h2>

                <p className="mt-3 text-sm text-white/50">
                  You scored{" "}
                  <strong className="text-white">{attempt.score}/300</strong> in{" "}
                  {formatElapsed(attempt.elapsed_ms)}.
                </p>

                <p className="mt-3 text-xs tracking-widest text-white/30">
                  ONE ATTEMPT · NO RESET AVAILABLE
                </p>

                <button
                  type="button"
                  onClick={() => setReviewOpen((previous) => !previous)}
                  className="mt-7 inline-flex items-center gap-3 border border-[var(--accent-color)]/40 px-6 py-4 text-xs font-bold tracking-widest text-[var(--accent-color)] transition hover:bg-[var(--accent-color)]/10"
                >
                  <BookOpenCheck size={17} />
                  {reviewOpen ? "CLOSE REVIEW" : "REVIEW MY ANSWERS"}
                  {reviewOpen ? (
                    <ChevronUp size={16} />
                  ) : (
                    <ChevronDown size={16} />
                  )}
                </button>

                {reviewOpen && <RiddleReview review={attempt.review} />}
              </div>
            ) : (
              <div className="pt-8 text-center">
                {error && (
                  <p
                    role="alert"
                    className="mx-auto mb-5 max-w-xl text-xs leading-6 text-amber-200/80"
                  >
                    {error}
                  </p>
                )}

                <button
                  onClick={startChallenge}
                  disabled={Boolean(error)}
                  className="inline-flex items-center gap-3 bg-[var(--accent-color)] px-8 py-4 text-xs font-bold tracking-widest text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  BEGIN CHALLENGE
                  <ArrowRight size={16} />
                </button>

                <p className="mt-4 text-[10px] tracking-widest text-white/25">
                  MAXIMUM SCORE: 300 POINTS
                </p>
              </div>
            )}
          </section>
        )}
      </div>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </main>
  );
}

export default RiddleChallenge;
