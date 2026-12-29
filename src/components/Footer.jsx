import { motion } from "framer-motion";
import { Sparkles, Orbit, ArrowUp, Star } from "lucide-react";

function Footer() {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer className="relative z-10 mt-32 border-t border-white/10 bg-black/60 px-6 pb-10 pt-20">
      {/* Top decoration */}
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-center text-center">
          {/* Cosmic emblem */}
          <motion.div
            animate={{
              rotate: 360,
            }}
            transition={{
              duration: 25,
              repeat: Infinity,
              ease: "linear",
            }}
            className="mb-8 flex h-20 w-20 items-center justify-center rounded-full border"
            style={{
              borderColor: "var(--accent-color)",
              boxShadow:
                "0 0 35px color-mix(in srgb, var(--accent-color) 25%, transparent)",
            }}
          >
            <Orbit
              size={38}
              strokeWidth={1}
              style={{ color: "var(--accent-color)" }}
            />
          </motion.div>

          {/* Branding */}
          <div
            className="text-3xl font-black tracking-[0.2em] sm:text-5xl"
            style={{ fontFamily: "'Orbitron', sans-serif" }}
          >
            2027
          </div>

          <h2
            className="mt-3 text-sm font-semibold tracking-[0.35em]"
            style={{ color: "var(--accent-color)" }}
          >
            YOUR UNIVERSE
          </h2>

          <p className="mt-6 max-w-md text-sm leading-7 text-white/40">
            Every ending is the beginning of something extraordinary. Your next
            chapter is waiting among the stars.
          </p>

          {/* Decorative stars */}
          <div
            className="my-10 flex items-center gap-5"
            style={{ color: "var(--accent-color)" }}
          >
            <Star size={12} />
            <Sparkles size={20} />
            <Star size={12} />
          </div>

          {/* Back to top */}
          <button
            onClick={scrollToTop}
            className="group flex items-center gap-3 rounded-full border border-white/10 px-6 py-3 text-xs tracking-widest text-white/60 transition-all duration-300 hover:border-[var(--accent-color)] hover:text-white"
          >
            BACK TO THE UNIVERSE
            <ArrowUp
              size={15}
              className="transition-transform duration-300 group-hover:-translate-y-1"
              style={{ color: "var(--accent-color)" }}
            />
          </button>
        </div>

        {/* Bottom copyright */}
        <div className="mt-20 flex flex-col items-center justify-between gap-4 border-t border-white/[0.07] pt-7 text-center sm:flex-row">
          <p className="text-[10px] tracking-widest text-white/25">
            © 2027 YOUR UNIVERSE. ALL RIGHTS RESERVED.
          </p>

          <div className="flex items-center gap-2 text-[10px] tracking-widest text-white/25">
            <Sparkles size={12} style={{ color: "var(--accent-color)" }} />
            MADE FOR THE NEXT CHAPTER
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
