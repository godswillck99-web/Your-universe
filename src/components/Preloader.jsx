import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

function Preloader() {
  return (
    <motion.main
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.7, ease: "easeInOut" }}
      className="fixed inset-0 z-[100] flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#030303] text-white"
    >
      {/* BACKGROUND GLOW */}
      <div
        className="pointer-events-none absolute h-[500px] w-[500px] rounded-full opacity-20 blur-[120px]"
        style={{
          background: "var(--accent-color)",
        }}
      />

      {/* BACKGROUND STARS */}
      {Array.from({ length: 35 }).map((_, index) => (
        <motion.div
          key={index}
          className="absolute h-1 w-1 rounded-full bg-[#d4af37]"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            opacity: [0.1, 0.9, 0.1],
            scale: [0.5, 1.5, 0.5],
          }}
          transition={{
            duration: 2 + Math.random() * 3,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
        />
      ))}

      {/* CENTRAL CELESTIAL EMBLEM */}
      <div className="relative flex h-48 w-48 items-center justify-center">
        {/* OUTER ORBIT */}
        <motion.div
          className="absolute inset-0 rounded-full border border-[#d4af37]/20"
          animate={{ rotate: 360 }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <div className="absolute -top-1 left-1/2 h-2 w-2 rounded-full bg-[#fff1a8] shadow-[0_0_15px_#d4af37]" />
        </motion.div>

        {/* SECOND ORBIT */}
        <motion.div
          className="absolute inset-5 rounded-full border border-[#d4af37]/40"
          animate={{ rotate: -360 }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <div className="absolute bottom-5 -left-1 h-3 w-3 rounded-full bg-[#d4af37] shadow-[0_0_15px_#d4af37]" />
        </motion.div>

        {/* INNER GLOW */}
        <motion.div
          className="absolute h-24 w-24 rounded-full bg-[#d4af37]/10 blur-2xl"
          animate={{
            scale: [0.8, 1.3, 0.8],
            opacity: [0.3, 0.8, 0.3],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
        />

        {/* LOGO */}
        <motion.div
          animate={{
            scale: [0.95, 1.05, 0.95],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
          }}
          className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border border-[#d4af37]/60 bg-[#0b0904] shadow-[0_0_40px_rgba(212,175,55,0.25)]"
        >
          <Sparkles
            size={42}
            strokeWidth={1.3}
            style={{ color: "var(--accent-color)" }}
          />
        </motion.div>
      </div>

      {/* BRAND NAME */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.8 }}
        className="mt-12 text-center"
      >
        <h1
          className="text-2xl font-bold tracking-[0.2em] sm:text-3xl"
          style={{
            fontFamily: "'Orbitron', sans-serif",
            color: "var(--accent-color)",
          }}
        >
          2027
        </h1>

        <p className="mt-3 text-xs tracking-[0.35em] text-white/70">
          YOUR UNIVERSE
        </p>
      </motion.div>

      {/* LOADING TEXT */}
      <motion.p
        animate={{ opacity: [0.35, 1, 0.35] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="mt-12 text-[10px] font-medium tracking-[0.3em] text-white/50"
      >
        PREPARING YOUR UNIVERSE
      </motion.p>

      {/* PROGRESS BAR */}
      <div className="mt-5 h-[2px] w-48 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full"
          style={{ background: "var(--accent-color)" }}
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{
            duration: 2.5,
            ease: "easeInOut",
          }}
        />
      </div>

      <p className="absolute bottom-8 text-[9px] tracking-[0.3em] text-white/20">
        DISCOVER · CHALLENGE · CELEBRATE
      </p>
    </motion.main>
  );
}

export default Preloader;
