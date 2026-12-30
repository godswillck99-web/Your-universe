import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LogOut, Sparkles, UserRound, Users, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";
import AuthModal from "./AuthModal";

function hasPublicData(answers) {
  if (!answers || typeof answers !== "object") return false;

  return Object.values(answers).some((value) => {
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === "string") return value.trim().length > 0;
    return value !== null && value !== undefined;
  });
}

function Navbar() {
  const { user, loading, signOut, isAuthenticated } = useAuth();

  const [authOpen, setAuthOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [publicProfileCount, setPublicProfileCount] = useState(0);
  const [messageDismissed, setMessageDismissed] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchPublicProfiles = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, public_answers");

      if (error) {
        console.error("Could not load community profiles:", error);
        return;
      }

      if (!active) return;

      const discoverableProfiles = (data || []).filter((profile) => {
        const isAnotherUser = profile.id !== user?.id;
        return isAnotherUser && hasPublicData(profile.public_answers);
      });

      setPublicProfileCount(discoverableProfiles.length);
    };

    fetchPublicProfiles();

    const channel = supabase
      .channel("community-profile-notifications")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "profiles",
        },
        () => {
          fetchPublicProfiles();
        },
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  // Close the account menu when the user signs out.
  useEffect(() => {
    if (!isAuthenticated) {
      setAccountOpen(false);
    }
  }, [isAuthenticated]);

  const handleSignOut = async () => {
    const { error } = await signOut();

    if (error) {
      console.error("Sign out failed:", error);
    }

    setAccountOpen(false);
  };

  return (
    <>
      <nav className="fixed top-0 left-0 z-50 w-full border-b border-white/10 bg-black/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6">
          {/* LOGO */}
          <Link to="/" className="flex items-center gap-3">
            <Sparkles size={23} style={{ color: "var(--accent-color)" }} />

            <span className="text-xs font-bold tracking-[0.2em] text-white sm:text-sm sm:tracking-[0.25em]">
              YOUR UNIVERSE
            </span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-6">
            {/* COSMIC COMMUNITY */}
            <div className="relative">
              <Link
                to="/community"
                onClick={() => setMessageDismissed(true)}
                className="relative flex items-center gap-2 text-[10px] font-bold tracking-[0.12em] text-white/60 transition hover:text-[var(--accent-color)] sm:text-xs sm:tracking-[0.18em]"
                aria-label={`Community. ${publicProfileCount} public profiles available.`}
                title={`${publicProfileCount} public profiles to explore`}
              >
                <span className="relative">
                  <Users size={17} />

                  {publicProfileCount > 0 && (
                    <span className="absolute -right-2.5 -top-3 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border border-black bg-[var(--accent-color)] px-1 text-[9px] font-black leading-none text-black shadow-[0_0_12px_var(--accent-color)]">
                      {publicProfileCount > 99 ? "99+" : publicProfileCount}
                    </span>
                  )}
                </span>

                <span>COMMUNITY</span>
              </Link>

              {/* COMMUNITY MESSAGE */}
              {publicProfileCount > 0 && !messageDismissed && (
                <div className="absolute right-0 top-full z-50 mt-4 w-64 border border-[var(--accent-color)]/30 bg-[#090909] p-4 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
                  <button
                    type="button"
                    onClick={() => setMessageDismissed(true)}
                    className="absolute right-2 top-2 text-white/40 transition hover:text-white"
                    aria-label="Dismiss community message"
                  >
                    <X size={14} />
                  </button>

                  <div className="mb-2 flex items-center gap-2">
                    <Sparkles
                      size={15}
                      style={{ color: "var(--accent-color)" }}
                    />

                    <span className="text-[9px] font-bold tracking-[0.18em] text-[var(--accent-color)]">
                      COSMIC COMMUNITY
                    </span>
                  </div>

                  <p className="pr-2 text-xs leading-relaxed text-white/75">
                    Your universe is getting bigger! There are{" "}
                    <span className="font-bold text-white">
                      {publicProfileCount} public{" "}
                      {publicProfileCount === 1 ? "profile" : "profiles"}
                    </span>{" "}
                    to discover. Take a moment to explore each other's
                    universes.
                  </p>

                  <Link
                    to="/community"
                    onClick={() => setMessageDismissed(true)}
                    className="mt-3 inline-block text-[9px] font-bold tracking-[0.15em] text-[var(--accent-color)] transition hover:opacity-70"
                  >
                    EXPLORE PROFILES →
                  </Link>
                </div>
              )}
            </div>

            {/* ACCOUNT */}
            <div className="relative">
              {loading ? (
                <span
                  className="block h-9 w-16 animate-pulse bg-white/5 sm:w-20"
                  aria-label="Loading account"
                />
              ) : isAuthenticated ? (
                <button
                  type="button"
                  onClick={() => setAccountOpen((current) => !current)}
                  className="flex items-center gap-2 border border-white/15 px-2 py-2 text-xs text-white/80 transition hover:border-[var(--accent-color)]/60 sm:px-3"
                  aria-expanded={accountOpen}
                  aria-label="Open account menu"
                >
                  <UserRound
                    size={15}
                    style={{ color: "var(--accent-color)" }}
                  />

                  <span className="hidden max-w-32 truncate sm:inline">
                    {user?.email}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setAuthOpen(true)}
                  className="border border-[var(--accent-color)]/60 px-3 py-2 text-[9px] font-bold tracking-[0.15em] text-[var(--accent-color)] transition hover:bg-[var(--accent-color)] hover:text-black sm:px-4 sm:text-[10px]"
                >
                  SIGN IN
                </button>
              )}

              {accountOpen && isAuthenticated && (
                <div className="absolute right-0 top-full mt-3 w-52 border border-white/10 bg-[#090909] p-2 shadow-xl">
                  <p className="truncate px-3 py-2 text-[10px] text-white/45">
                    {user?.email}
                  </p>

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2 px-3 py-3 text-left text-xs text-white/75 transition hover:bg-white/5 hover:text-white"
                  >
                    <LogOut size={14} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}

export default Navbar;
