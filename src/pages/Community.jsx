
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Search,
  Users,
  Orbit,
  Sparkles,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

import { supabase } from "../lib/supabase";

function Community() {
  const [search, setSearch] = useState("");
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchProfiles = async () => {
      if (active) {
        setError("");
        setLoading(true);
      }

      let query = supabase
        .from("profiles")
        .select("id, nickname, public_answers, created_at")
        .order("created_at", { ascending: false })
        .limit(100);

      const trimmedSearch = search.trim();

      if (trimmedSearch) {
        query = query.ilike("nickname", `%${trimmedSearch}%`);
      }

      const { data, error: fetchError } = await query;

      if (!active) return;

      if (fetchError) {
        console.error("Community loading failed:", fetchError);
        setError("We couldn't load the community. Please try again.");
        setProfiles([]);
      } else {
        setProfiles(data || []);
      }

      setLoading(false);
    };

    fetchProfiles();

    const interval = setInterval(fetchProfiles, 30_000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [search]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-black px-5 pb-28 pt-36 text-white sm:px-8">
      {/* BACKGROUND GLOW */}
      <div
        className="pointer-events-none absolute left-1/2 top-48 h-80 w-80 -translate-x-1/2 rounded-full blur-[130px]"
        style={{
          background: "var(--accent-color)",
          opacity: 0.12,
        }}
      />

      <section className="relative z-10 mx-auto max-w-7xl">
        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mx-auto max-w-3xl text-center"
        >
          <Users
            size={38}
            className="mx-auto mb-7"
            style={{ color: "var(--accent-color)" }}
          />

          <p
            className="mb-5 text-xs font-semibold tracking-[0.4em]"
            style={{ color: "var(--accent-color)" }}
          >
            DISCOVER YOUR PEOPLE
          </p>

          <h1
            className="text-4xl font-black tracking-wide sm:text-6xl"
            style={{ fontFamily: "'Orbitron', sans-serif" }}
          >
            THE COSMIC
            <span
              className="mt-3 block"
              style={{ color: "var(--accent-color)" }}
            >
              COMMUNITY
            </span>
          </h1>

          <p className="mx-auto mt-7 max-w-xl text-sm leading-7 text-white/40">
            Every explorer has a story. Discover the people joining the
            universe, explore their identities and find fellow explorers.
          </p>
        </motion.div>

        {/* SEARCH */}
        <div className="mx-auto mt-16 max-w-2xl">
          <div className="relative">
            <Search
              size={19}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-white/30"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search explorers by nickname..."
              maxLength={24}
              className="w-full rounded-2xl border border-white/10 bg-white/[0.035] py-5 pl-14 pr-5 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-[var(--accent-color)]"
            />
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <p className="text-xs text-white/35">
              {loading
                ? "Discovering explorers..."
                : `${profiles.length} ${profiles.length === 1 ? "EXPLORER" : "EXPLORERS"} FOUND`}
            </p>

            <div className="flex items-center gap-2 text-[10px] tracking-widest text-white/30">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: "var(--accent-color)" }}
              />
              LIVE DIRECTORY
            </div>
          </div>
        </div>

        {/* PROFILE RESULTS */}
        <div className="mt-10">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-24">
              <RefreshCw
                size={28}
                className="animate-spin"
                style={{ color: "var(--accent-color)" }}
              />

              <p className="mt-5 text-sm text-white/40">
                Searching the universe...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-3xl border border-white/10 bg-white/[0.025] px-6 py-16 text-center">
              <Sparkles
                size={30}
                className="mx-auto mb-5"
                style={{ color: "var(--accent-color)" }}
              />

              <h2 className="text-lg font-bold">
                Something interrupted our search.
              </h2>

              <p className="mt-3 text-sm text-white/40">{error}</p>

              <button
                onClick={() => setSearch((current) => `${current} `)}
                className="mt-6 text-xs font-bold tracking-widest"
                style={{ color: "var(--accent-color)" }}
              >
                TRY AGAIN
              </button>
            </div>
          ) : profiles.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {profiles.map((profile, index) => {
                const answers = profile.public_answers || {};

                return (
                  <motion.div
                    key={profile.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: Math.min(index * 0.04, 0.4),
                    }}
                  >
                    <Link
                      to={`/community/${profile.id}`}
                      className="group block h-full rounded-3xl border border-white/10 bg-white/[0.025] p-6 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent-color)]/50 hover:bg-white/[0.045]"
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className="flex h-14 w-14 items-center justify-center rounded-2xl"
                          style={{
                            background: answers.colour || "var(--accent-color)",
                            color: "#000",
                            boxShadow: `0 0 25px ${answers.colour || "var(--accent-color)"}33`,
                          }}
                        >
                          <Orbit size={27} />
                        </div>

                        <Sparkles
                          size={18}
                          className="text-white/20 transition group-hover:text-[var(--accent-color)]"
                        />
                      </div>

                      <h2 className="mt-7 text-xl font-bold">
                        {profile.nickname}
                      </h2>

                      <p className="mt-2 text-xs text-white/35">
                        Joined{" "}
                        {profile.created_at
                          ? new Date(profile.created_at).toLocaleDateString(
                              "en-NG",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                                timeZone: "Africa/Lagos",
                              }
                            )
                          : "the community"}
                      </p>

                      <div className="mt-6 flex flex-wrap gap-2">
                        {answers.planet && (
                          <span className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] text-white/50">
                            {answers.planet}
                          </span>
                        )}

                        {answers.movieGenre && (
                          <span className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] text-white/50">
                            {answers.movieGenre}
                          </span>
                        )}
                      </div>

                      <div
                        className="mt-7 flex items-center justify-between border-t border-white/10 pt-5 text-xs font-bold tracking-widest transition"
                        style={{ color: "var(--accent-color)" }}
                      >
                        VIEW PROFILE
                        <ArrowRight
                          size={16}
                          className="transition group-hover:translate-x-1"
                        />
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-3xl border border-white/10 bg-white/[0.025] px-6 py-20 text-center">
              <Orbit
                size={38}
                className="mx-auto mb-6"
                style={{ color: "var(--accent-color)" }}
              />

              <h2 className="text-xl font-bold">
                {search.trim()
                  ? "No explorers found."
                  : "The universe is waiting."}
              </h2>

              <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-white/40">
                {search.trim()
                  ? "We couldn't find a member with that nickname. Try another search."
                  : "No profiles have been created yet. The first explorers will appear here."}
              </p>

              {search.trim() && (
                <button
                  onClick={() => setSearch("")}
                  className="mt-7 text-xs font-bold tracking-widest"
                  style={{ color: "var(--accent-color)" }}
                >
                  CLEAR SEARCH
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default Community;
