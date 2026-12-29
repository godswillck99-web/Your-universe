import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Users, Orbit, CalendarDays } from "lucide-react";

import CosmicBackground from "../components/CosmicBackground";
import { supabase } from "../lib/supabase";

// January 1, 2027 at midnight in Nigeria (WAT)
const TARGET_DATE = new Date("2027-01-01T00:00:00+01:00").getTime();

const MICROSECONDS_IN_SECOND = 1_000_000;
const MICROSECONDS_IN_MINUTE = 60 * MICROSECONDS_IN_SECOND;
const MICROSECONDS_IN_HOUR = 60 * MICROSECONDS_IN_MINUTE;
const MICROSECONDS_IN_DAY = 24 * MICROSECONDS_IN_HOUR;

function calculateCountdown(remaining) {
  const total = Math.max(0, remaining);

  return {
    days: Math.floor(total / MICROSECONDS_IN_DAY),
    hours: Math.floor((total % MICROSECONDS_IN_DAY) / MICROSECONDS_IN_HOUR),
    minutes: Math.floor(
      (total % MICROSECONDS_IN_HOUR) / MICROSECONDS_IN_MINUTE,
    ),
    seconds: Math.floor(
      (total % MICROSECONDS_IN_MINUTE) / MICROSECONDS_IN_SECOND,
    ),
    milliseconds: Math.floor(total / 1000) % 1000,
    microseconds: total % 1000,
  };
}

function CountdownUnit({ value, label, large = false }) {
  return (
    <div className="flex flex-col items-center">
      <div
        className={`font-black tabular-nums tracking-tight ${
          large
            ? "text-5xl sm:text-7xl md:text-8xl lg:text-9xl"
            : "text-3xl sm:text-4xl md:text-5xl"
        }`}
        style={{
          color: "var(--accent-color)",
          textShadow: "0 0 30px var(--accent-color)",
          fontFamily: "'Orbitron', sans-serif",
        }}
      >
        {String(value).padStart(large ? 2 : 3, "0")}
      </div>

      <p className="mt-3 text-[9px] font-semibold tracking-[0.25em] text-white/40 sm:text-xs">
        {label}
      </p>
    </div>
  );
}

// Fetches publicly visible member nicknames from Supabase.
function CommunityMarquee() {
  const [registeredPeople, setRegisteredPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchMembers = async () => {
      const { data, error: fetchError } = await supabase
        .from("profiles")
        .select("nickname, created_at")
        .order("created_at", { ascending: false })
        .limit(30);

      if (!active) return;

      if (fetchError) {
        console.error("Could not load community members:", fetchError);
        setError("We couldn't load the community right now.");
        setLoading(false);
        return;
      }

      const members = (data || []).map((person) => ({
        nickname: person.nickname,
        joinedAt: person.created_at
          ? new Date(person.created_at).toLocaleDateString("en-NG", {
              day: "numeric",
              month: "short",
              year: "numeric",
              timeZone: "Africa/Lagos",
            })
          : "Community explorer",
      }));

      setRegisteredPeople(members);
      setError("");
      setLoading(false);
    };

    fetchMembers();

    // Refresh the community list every 30 seconds.
    const refreshInterval = setInterval(fetchMembers, 30_000);

    return () => {
      active = false;
      clearInterval(refreshInterval);
    };
  }, []);

  return (
    <section className="relative z-10 mx-auto mt-32 max-w-6xl overflow-hidden">
      <div className="mb-8 text-center">
        <Users
          size={30}
          className="mx-auto mb-4"
          style={{ color: "var(--accent-color)" }}
        />

        <p
          className="mb-3 text-xs font-semibold tracking-[0.3em]"
          style={{ color: "var(--accent-color)" }}
        >
          THE UNIVERSE IS GROWING
        </p>

        <h2 className="text-2xl font-black sm:text-4xl">
          Our cosmic community.
        </h2>

        <p className="mt-3 text-sm text-white/40">
          Meet the explorers getting ready for 2027.
        </p>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-white/10 bg-white/[0.025] px-6 py-12 text-center">
          <div
            className="mx-auto mb-5 h-7 w-7 animate-spin rounded-full border-2 border-white/10 border-t-current"
            style={{ color: "var(--accent-color)" }}
          />

          <p className="text-sm text-white/40">Discovering the explorers...</p>
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-white/10 bg-white/[0.025] px-6 py-12 text-center">
          <Sparkles
            size={28}
            className="mx-auto mb-5"
            style={{ color: "var(--accent-color)" }}
          />

          <h3 className="text-lg font-bold">The universe is still here.</h3>

          <p className="mt-3 text-xs text-white/40">{error}</p>
        </div>
      ) : registeredPeople.length > 0 ? (
        <div className="relative overflow-hidden border-y border-white/10 py-7">
          <div className="community-marquee flex w-max gap-5">
            {[...registeredPeople, ...registeredPeople].map((person, index) => (
              <div
                key={`${person.nickname}-${index}`}
                className="flex min-w-[210px] items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] px-6 py-4"
              >
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-full"
                  style={{
                    background: "var(--accent-color)",
                    color: "#000",
                  }}
                >
                  <Orbit size={21} />
                </div>

                <div>
                  <p className="text-sm font-bold">{person.nickname}</p>

                  <p className="mt-1 text-[10px] text-white/40">
                    Joined {person.joinedAt}
                  </p>
                </div>

                <Sparkles
                  size={15}
                  className="ml-auto"
                  style={{ color: "var(--accent-color)" }}
                />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-white/10 bg-white/[0.025] px-6 py-12 text-center">
          <Sparkles
            size={28}
            className="mx-auto mb-5"
            style={{ color: "var(--accent-color)" }}
          />

          <h3 className="text-lg font-bold">
            The first explorers are on their way.
          </h3>

          <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-white/40">
            Your nickname will appear here after registration. Be part of the
            people making 2027 unforgettable.
          </p>
        </div>
      )}
    </section>
  );
}

function Countdown() {
  const [countdown, setCountdown] = useState(() =>
    calculateCountdown(Math.max(0, (TARGET_DATE - Date.now()) * 1000)),
  );

  const [finished, setFinished] = useState(Date.now() >= TARGET_DATE);

  useEffect(() => {
    const clockOrigin = Date.now() - performance.now();

    let animationFrame;

    const updateCountdown = () => {
      const preciseNow = clockOrigin + performance.now();

      const remainingMicroseconds = Math.max(
        0,
        Math.floor((TARGET_DATE - preciseNow) * 1000),
      );

      setCountdown(calculateCountdown(remainingMicroseconds));

      if (remainingMicroseconds <= 0) {
        setFinished(true);
        return;
      }

      animationFrame = requestAnimationFrame(updateCountdown);
    };

    updateCountdown();

    return () => cancelAnimationFrame(animationFrame);
  }, []);

  return (
    <main className="relative min-h-screen overflow-hidden bg-black px-5 pb-24 pt-32 text-white sm:px-8">
      <CosmicBackground />

      {/* COUNTDOWN HERO */}
      <section className="relative z-10 mx-auto max-w-7xl pt-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <Sparkles
            size={35}
            className="mx-auto mb-7"
            style={{ color: "var(--accent-color)" }}
          />

          <p
            className="mb-5 text-xs font-semibold tracking-[0.4em]"
            style={{ color: "var(--accent-color)" }}
          >
            THE FINAL MOMENTS OF 2026
          </p>

          <h1
            className="text-4xl font-black tracking-wider sm:text-6xl md:text-7xl"
            style={{ fontFamily: "'Orbitron', sans-serif" }}
          >
            COUNTDOWN TO
            <span
              className="mt-3 block"
              style={{ color: "var(--accent-color)" }}
            >
              2027
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-xl text-sm leading-7 text-white/40">
            Every moment brings us closer to a new chapter. A new year. A new
            universe. A new beginning.
          </p>
        </motion.div>

        {/* MAIN COUNTDOWN */}
        {!finished ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="mt-20"
          >
            <CountdownUnit value={countdown.days} label="DAYS" large />

            <div className="mx-auto mt-12 grid max-w-4xl grid-cols-3 gap-5 sm:gap-10">
              <CountdownUnit value={countdown.hours} label="HOURS" />
              <CountdownUnit value={countdown.minutes} label="MINUTES" />
              <CountdownUnit value={countdown.seconds} label="SECONDS" />
            </div>

            <div className="mx-auto mt-14 flex max-w-lg items-center justify-center gap-10 border-t border-white/10 pt-10">
              <CountdownUnit
                value={countdown.milliseconds}
                label="MILLISECONDS"
              />

              <div
                className="text-2xl font-light"
                style={{ color: "var(--accent-color)" }}
              >
                :
              </div>

              <CountdownUnit
                value={countdown.microseconds}
                label="MICROSECONDS"
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="mt-24"
          >
            <Sparkles
              size={55}
              className="mx-auto mb-8"
              style={{ color: "var(--accent-color)" }}
            />

            <h2
              className="text-5xl font-black sm:text-7xl"
              style={{
                color: "var(--accent-color)",
                fontFamily: "'Orbitron', sans-serif",
                textShadow: "0 0 35px var(--accent-color)",
              }}
            >
              HAPPY NEW YEAR!
            </h2>

            <p className="mt-7 text-xl font-bold tracking-widest">
              WELCOME TO 2027
            </p>
          </motion.div>
        )}

        {/* DATE */}
        <div className="mt-20 flex items-center justify-center gap-3 text-xs tracking-[0.2em] text-white/40">
          <CalendarDays size={17} style={{ color: "var(--accent-color)" }} />
          JANUARY 1, 2027 · 12:00 AM · WAT
        </div>
      </section>

      {/* COMMUNITY MARQUEE */}
      <CommunityMarquee />

      <style>{`
        @keyframes communitySlide {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }

        .community-marquee {
          animation: communitySlide 35s linear infinite;
        }

        .community-marquee:hover {
          animation-play-state: paused;
        }

        @media (prefers-reduced-motion: reduce) {
          .community-marquee {
            animation: none;
          }
        }
      `}</style>
    </main>
  );
}

export default Countdown;
