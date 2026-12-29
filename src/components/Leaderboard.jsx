import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Crown, Medal, Trophy } from "lucide-react";
import { supabase } from "../lib/supabase";

const rankStyles = {
  1: { color: "#d4af37", icon: Crown },
  2: { color: "#c0c0c0", icon: Medal },
  3: { color: "#cd7f32", icon: Medal },
};

function Leaderboard() {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadLeaderboard = async () => {
      const { data, error: queryError } = await supabase
        .from("public_leaderboard")
        .select("user_id, nickname, score, elapsed_ms, completed_at")
        .order("score", { ascending: false })
        .order("elapsed_ms", { ascending: true })
        .limit(10);

      if (!active) return;
      if (queryError) {
        console.error("Could not load leaderboard:", queryError);
        setError("The leaderboard could not be loaded right now.");
      } else {
        setPlayers(data ?? []);
        setError("");
      }
      setLoading(false);
    };

    loadLeaderboard();
    const interval = window.setInterval(loadLeaderboard, 30000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  return (
    <section className="relative z-10 mx-auto mt-32 max-w-6xl px-6">
      <div className="mb-10 text-center">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#d4af37]/20 bg-[#d4af37]/5 px-5 py-2 text-xs tracking-[0.2em]" style={{ color: "var(--accent-color)" }}>
          <Trophy size={15} /> THE HALL OF GREATNESS
        </div>
        <h2 className="text-3xl font-black tracking-wider sm:text-5xl" style={{ fontFamily: "'Orbitron', sans-serif" }}>
          GLOBAL <span className="mt-2 block" style={{ color: "var(--accent-color)" }}>LEADERBOARD</span>
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-white/40">The sharpest minds rise to the top. Complete the challenge and earn your place among the stars.</p>
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-[#d4af37]/20 bg-[#080808] p-5 shadow-[0_0_60px_rgba(212,175,55,0.05)] sm:p-10">
        <div className="pointer-events-none absolute -right-32 -top-32 h-72 w-72 opacity-10 blur-[100px]" style={{ background: "var(--accent-color)" }} />
        <div className="relative z-10 mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2"><Trophy size={17} style={{ color: "var(--accent-color)" }} /><h3 className="font-bold tracking-wider">TOP CHALLENGERS</h3></div>
            <p className="mt-2 text-xs text-white/30">Official results from completed riddle attempts</p>
          </div>
          <span className="rounded-full border border-white/10 px-4 py-2 text-[10px] tracking-widest text-white/40">LIVE RANKINGS</span>
        </div>

        {loading ? (
          <p className="relative z-10 py-12 text-center text-sm text-white/40">Loading real challenge results...</p>
        ) : error ? (
          <p className="relative z-10 py-12 text-center text-sm text-white/40">{error}</p>
        ) : players.length === 0 ? (
          <div className="relative z-10 py-12 text-center">
            <Trophy className="mx-auto mb-4 text-white/20" size={32} />
            <h4 className="font-semibold">The leaderboard is waiting.</h4>
            <p className="mt-2 text-sm text-white/35">Be among the first to complete the Riddle Challenge.</p>
          </div>
        ) : (
          <div className="relative z-10 space-y-3">
            {players.map((player, index) => {
              const rank = index + 1;
              const style = rankStyles[rank] ?? { color: "var(--accent-color)", icon: null };
              const RankIcon = style.icon;
              return (
                <div key={player.user_id} className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-4 transition-colors hover:border-white/20 hover:bg-white/[0.04]">
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="w-5 shrink-0 text-sm text-white/30">{rank}</span>
                    {RankIcon && <RankIcon size={18} style={{ color: style.color }} />}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{player.nickname}</p>
                      <p className="mt-1 text-[10px] text-white/30">{Math.floor(Number(player.elapsed_ms) / 60000)}m {Math.floor((Number(player.elapsed_ms) % 60000) / 1000)}s</p>
                    </div>
                  </div>
                  <p className="ml-3 shrink-0 text-sm font-bold" style={{ color: "var(--accent-color)" }}>{player.score} PTS</p>
                </div>
              );
            })}
          </div>
        )}

        <div className="relative z-10 mt-9 text-center">
          <Link to="/riddles" className="group inline-flex items-center gap-3 rounded-full border border-[#d4af37]/40 px-7 py-4 text-xs font-bold tracking-widest transition-all duration-300 hover:bg-[#d4af37] hover:text-black">
            ENTER THE CHALLENGE <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Leaderboard;
