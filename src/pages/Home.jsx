import { Link } from "react-router-dom";
import Leaderboard from "../components/Leaderboard";
import FruitOfTheYear from "../components/FruitOfTheYear";
import Footer from "../components/Footer";

import {
  Orbit,
  Brain,
  Timer,
  Hourglass,
  ArrowUpRight,
  Sparkles,
} from "lucide-react";

import CosmicBackground from "../components/CosmicBackground";

const destinations = [
  {
    title: "MY UNIVERSE",
    description: "Discover your identity and create your 2027 experience.",
    path: "/universe",
    icon: Orbit,
    number: "01",
  },
  {
    title: "RIDDLE CHALLENGE",
    description: "Challenge your mind and climb the global leaderboard.",
    path: "/riddles",
    icon: Brain,
    number: "02",
  },
  {
    title: "COUNTDOWN",
    description: "Watch every second bring us closer to 2027.",
    path: "/countdown",
    icon: Timer,
    number: "03",
  },
  {
    title: "TIME CAPSULE",
    description: "Write a message for the person you will become.",
    path: "/time-capsule",
    icon: Hourglass,
    number: "04",
  },
];

function Home() {
  return (
    <main
      id="top"
      className="relative min-h-screen overflow-hidden bg-black px-6 pb-24 pt-32 text-white"
    >
      {" "}
      {/* ANIMATED COSMIC BACKGROUND */}
      <CosmicBackground />
      {/* HERO SECTION */}
      <section className="relative z-10 mx-auto max-w-5xl text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 px-5 py-2 text-xs tracking-[0.2em] text-white/60">
          <Sparkles size={14} style={{ color: "var(--accent-color)" }} />A NEW
          CHAPTER AWAITS
        </div>

        <h1
          className="text-5xl font-black leading-tight tracking-wider sm:text-7xl md:text-8xl"
          style={{ fontFamily: "'Orbitron', sans-serif" }}
        >
          2027
          <span className="block" style={{ color: "var(--accent-color)" }}>
            YOUR UNIVERSE
          </span>
        </h1>

        <p className="mx-auto mt-7 max-w-xl text-sm leading-7 text-white/50 sm:text-base">
          A new year. A new universe. Discover yourself, challenge your mind and
          create memories that will last beyond the stars.
        </p>
      </section>
      {/* NAVIGATION CARDS */}
      <section className="relative z-10 mx-auto mt-20 max-w-6xl">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p
              className="mb-2 text-xs font-semibold tracking-[0.3em]"
              style={{ color: "var(--accent-color)" }}
            >
              EXPLORE YOUR UNIVERSE
            </p>

            <h2 className="text-2xl font-bold sm:text-3xl">
              Choose your destination.
            </h2>
          </div>

          <span className="hidden text-xs text-white/30 sm:block">
            04 DESTINATIONS
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {destinations.map((destination) => {
            const Icon = destination.icon;

            return (
              <Link
                key={destination.path}
                to={destination.path}
                className="group relative flex min-h-[280px] flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-7 transition-all duration-500 hover:-translate-y-2 hover:border-[var(--accent-color)] hover:bg-white/[0.06] hover:shadow-[0_0_35px_var(--accent-color)]"
              >
                {/* GOLD SHINE */}
                <span
                  className={`gold-shine gold-shine-${destination.number}`}
                  aria-hidden="true"
                />

                {/* CARD TOP */}
                <div className="relative z-10 flex items-start justify-between">
                  <span className="text-xs tracking-widest text-white/30">
                    {destination.number}
                  </span>

                  <ArrowUpRight
                    size={20}
                    className="text-white/30 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-white"
                  />
                </div>

                {/* CARD CONTENT */}
                <div className="relative z-10">
                  <div
                    className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] transition-all duration-300 group-hover:scale-110"
                    style={{ color: "var(--accent-color)" }}
                  >
                    <Icon size={32} strokeWidth={1.5} />
                  </div>

                  <h3 className="mb-3 text-lg font-bold tracking-wide">
                    {destination.title}
                  </h3>

                  <p className="text-xs leading-6 text-white/40">
                    {destination.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      <Leaderboard />
      <FruitOfTheYear />
      <Footer />
    </main>
  );
}

export default Home;
