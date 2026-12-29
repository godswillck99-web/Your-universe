import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Orbit,
  Sparkles,
  Palette,
  Telescope,
  Star,
  Film,
  Trophy,
  Utensils,
  CalendarDays,
  Heart,
} from "lucide-react";

import { supabase } from "../lib/supabase";

function ProfileDetail({ icon: Icon, label, value }) {
  if (!value || (Array.isArray(value) && value.length === 0)) {
    return null;
  }

  const displayValue = Array.isArray(value) ? value.join(" · ") : value;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition hover:border-[var(--accent-color)]/40">
      <div className="flex items-center gap-3">
        <Icon size={19} style={{ color: "var(--accent-color)" }} />

        <p className="text-[10px] font-bold tracking-[0.2em] text-white/40">
          {label.toUpperCase()}
        </p>
      </div>

      <p className="mt-5 text-sm font-semibold leading-7 text-white/85">
        {displayValue}
      </p>
    </div>
  );
}

function PublicProfile() {
  const { id } = useParams();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchProfile = async () => {
      setLoading(true);
      setError("");
      setProfile(null);

      const { data, error: fetchError } = await supabase
        .from("profiles")
        .select("id, nickname, public_answers, created_at")
        .eq("id", id)
        .maybeSingle();

      if (!active) return;

      if (fetchError) {
        console.error("Could not load public profile:", fetchError);
        setError("We couldn't load this profile. Please try again.");
      } else if (!data) {
        setError(
          "This explorer doesn't exist or their profile isn't available.",
        );
      } else {
        setProfile(data);
      }

      setLoading(false);
    };

    fetchProfile();

    return () => {
      active = false;
    };
  }, [id]);

  const answers = profile?.public_answers || {};

  const joinedDate = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString("en-NG", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Africa/Lagos",
      })
    : "Community explorer";

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black px-6 pt-28 text-white">
        <div className="text-center">
          <Orbit
            size={35}
            className="mx-auto animate-spin"
            style={{ color: "var(--accent-color)" }}
          />

          <p className="mt-6 text-sm text-white/40">
            Discovering this explorer...
          </p>
        </div>
      </main>
    );
  }

  if (error || !profile) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black px-6 pt-28 text-white">
        <div className="max-w-md text-center">
          <Orbit
            size={42}
            className="mx-auto mb-6"
            style={{ color: "var(--accent-color)" }}
          />

          <h1 className="text-2xl font-black">Explorer not found.</h1>

          <p className="mt-4 text-sm leading-7 text-white/40">
            {error || "This profile is currently unavailable."}
          </p>

          <Link
            to="/community"
            className="mt-8 inline-flex items-center gap-2 rounded-xl border border-white/15 px-6 py-4 text-xs font-bold tracking-widest transition hover:border-[var(--accent-color)]"
            style={{ color: "var(--accent-color)" }}
          >
            <ArrowLeft size={16} />
            BACK TO COMMUNITY
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black px-5 pb-28 pt-36 text-white sm:px-8">
      {/* BACKGROUND */}
      <div
        className="pointer-events-none absolute left-1/2 top-40 h-96 w-96 -translate-x-1/2 rounded-full blur-[140px]"
        style={{
          background: answers.colour || "var(--accent-color)",
          opacity: 0.12,
        }}
      />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* BACK LINK */}
        <Link
          to="/community"
          className="inline-flex items-center gap-3 text-xs font-semibold tracking-widest text-white/45 transition hover:text-white"
        >
          <ArrowLeft size={17} />
          COSMIC COMMUNITY
        </Link>

        {/* PROFILE HERO */}
        <motion.section
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mt-14 rounded-3xl border border-white/10 bg-white/[0.025] px-6 py-14 text-center sm:px-12"
        >
          <div
            className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-white/20"
            style={{
              background: answers.colour || "var(--accent-color)",
              color: "#000",
              boxShadow: `0 0 60px ${answers.colour || "var(--accent-color)"}55`,
            }}
          >
            <Orbit size={43} />
          </div>

          <p
            className="mt-9 text-[10px] font-bold tracking-[0.4em]"
            style={{ color: "var(--accent-color)" }}
          >
            COSMIC EXPLORER
          </p>

          <h1
            className="mt-4 break-words text-3xl font-black sm:text-5xl"
            style={{ fontFamily: "'Orbitron', sans-serif" }}
          >
            {profile.nickname}
          </h1>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-white/35">
            <CalendarDays size={15} />
            Joined {joinedDate}
          </div>

          <p className="mx-auto mt-7 max-w-lg text-sm leading-7 text-white/40">
            An explorer in the universe of 2027. Discover a little more about
            their interests, favourites and cosmic identity.
          </p>
        </motion.section>

        {/* PROFILE DETAILS */}
        <motion.section
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mt-12"
        >
          <div className="mb-8">
            <p
              className="mb-3 text-[10px] font-bold tracking-[0.3em]"
              style={{ color: "var(--accent-color)" }}
            >
              A LITTLE ABOUT THEM
            </p>

            <h2 className="text-2xl font-black sm:text-3xl">Their universe.</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <ProfileDetail
              icon={Palette}
              label="Favourite colour"
              value={answers.colour}
            />

            <ProfileDetail
              icon={Star}
              label="Zodiac sign"
              value={answers.zodiac}
            />

            <ProfileDetail
              icon={Heart}
              label="Hobbies"
              value={answers.hobbies}
            />

            <ProfileDetail
              icon={Trophy}
              label="Favourite sports"
              value={answers.sports}
            />

            <ProfileDetail
              icon={Utensils}
              label="Favourite snack"
              value={answers.snack}
            />

            <ProfileDetail
              icon={Telescope}
              label="Dream planet to visit"
              value={answers.planet}
            />

            <ProfileDetail
              icon={Film}
              label="2027 movie genre"
              value={answers.movieGenre}
            />
          </div>
        </motion.section>

        {/* PRIVACY NOTICE */}
        <div className="mt-12 rounded-2xl border border-white/10 bg-white/[0.02] p-6">
          <div className="flex items-center gap-3">
            <Sparkles size={20} style={{ color: "var(--accent-color)" }} />

            <h3 className="text-sm font-bold">A glimpse into their universe</h3>
          </div>

          <p className="mt-4 text-xs leading-7 text-white/40">
            This explorer's public profile only displays information intended
            for the community. Private account details and personal answers are
            not displayed here.
          </p>
        </div>

        {/* FOOTER */}
        <div className="mt-14 text-center">
          <Sparkles
            size={22}
            className="mx-auto mb-5"
            style={{ color: "var(--accent-color)" }}
          />

          <p className="text-[10px] tracking-[0.35em] text-white/30">
            EVERY EXPLORER HAS A STORY.
          </p>
        </div>
      </div>
    </main>
  );
}

export default PublicProfile;
