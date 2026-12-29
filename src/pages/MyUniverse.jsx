import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  ChevronDown,
  UserRound,
  ArrowRight,
  Orbit,
  ArrowLeft,
  Check,
  Palette,
  Telescope,
  Star,
  ShieldCheck,
  LockKeyhole,
  Heart,
  PartyPopper,
} from "lucide-react";

import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

// -----------------------------------------
// FIREWORK PARTICLES
// -----------------------------------------

const particles = Array.from({ length: 48 }, (_, i) => {
  const angle = (i / 48) * Math.PI * 2;
  const distance = 90 + (i % 4) * 35;

  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    delay: (i % 6) * 0.035,
  };
});

// -----------------------------------------
// QUESTION OPTIONS
// -----------------------------------------

const colours = [
  { name: "Gold", hex: "#D4AF37" },
  { name: "Red", hex: "#EF4444" },
  { name: "Blue", hex: "#3B82F6" },
  { name: "Purple", hex: "#A855F7" },
  { name: "Pink", hex: "#EC4899" },
  { name: "Green", hex: "#22C55E" },
  { name: "Orange", hex: "#F97316" },
  { name: "Yellow", hex: "#EAB308" },
  { name: "Cyan", hex: "#06B6D4" },
  { name: "Magenta", hex: "#D946EF" },
  { name: "Turquoise", hex: "#14B8A6" },
  { name: "White", hex: "#F8FAFC" },
  { name: "Silver", hex: "#94A3B8" },
  { name: "Black", hex: "#525252" },
  { name: "Navy", hex: "#1E3A8A" },
  { name: "Lavender", hex: "#C4B5FD" },
  { name: "Coral", hex: "#FB7185" },
  { name: "Mint", hex: "#6EE7B7" },
  { name: "Brown", hex: "#A16207" },
  { name: "Indigo", hex: "#6366F1" },
  { name: "Peach", hex: "#FDBA74" },
  { name: "Emerald", hex: "#059669" },
  { name: "Crimson", hex: "#BE123C" },
  { name: "Teal", hex: "#0D9488" },
];

const hobbies = [
  "Reading",
  "Coding",
  "Gaming",
  "Chess",
  "Drawing",
  "Painting",
  "Singing",
  "Dancing",
  "Photography",
  "Writing",
  "Cooking",
  "Travelling",
  "Swimming",
  "Gardening",
  "Filmmaking",
  "Fashion",
  "Astronomy",
  "Music production",
  "Learning languages",
  "Watching movies",
  "Playing instruments",
  "Football",
  "Fitness",
  "Design",
  "Content creation",
  "Building things",
];

const zodiacSigns = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
];

const sports = [
  "Football",
  "Basketball",
  "Tennis",
  "Athletics",
  "Swimming",
  "Boxing",
  "Volleyball",
  "Badminton",
  "Cricket",
  "Rugby",
  "Cycling",
  "Gymnastics",
  "Table tennis",
  "Golf",
  "Wrestling",
  "Motorsport",
  "Baseball",
  "Skating",
  "Surfing",
  "Chess",
  "Hockey",
  "Martial arts",
  "Handball",
  "Archery",
  "Weightlifting",
];

const snacks = [
  "Popcorn",
  "Chips",
  "Chocolate",
  "Cookies",
  "Biscuits",
  "Ice cream",
  "Doughnuts",
  "Cake",
  "Cupcakes",
  "Plantain chips",
  "Chin chin",
  "Puff-puff",
  "Meat pie",
  "Sausage roll",
  "Peanuts",
  "Cashew nuts",
  "Yoghurt",
  "Fruit salad",
  "Sandwiches",
  "Pizza",
  "French fries",
  "Pancakes",
  "Waffles",
  "Crackers",
  "Smoothies",
  "Popcorn chicken",
];

const planets = [
  "Mercury",
  "Venus",
  "Earth",
  "Mars",
  "Jupiter",
  "Saturn",
  "Uranus",
  "Neptune",
  "Pluto",
  "Ceres",
  "Eris",
  "Haumea",
  "Makemake",
  "Kepler-22b",
  "Kepler-452b",
  "Proxima Centauri b",
  "TRAPPIST-1e",
  "TOI 700 d",
  "51 Pegasi b",
  "K2-18b",
];

const movieGenres = [
  "Adventure",
  "Action",
  "Comedy",
  "Romance",
  "Science fiction",
  "Fantasy",
  "Mystery",
  "Thriller",
  "Drama",
  "Horror",
  "Animation",
  "Documentary",
  "Musical",
  "Superhero",
  "Historical",
  "Psychological",
  "Crime",
  "Survival",
  "Coming-of-age",
  "Inspirational",
  "Comedy-drama",
  "Action-comedy",
  "Space opera",
  "Epic fantasy",
];

const wishes = [
  "Success",
  "Peace",
  "Happiness",
  "Good health",
  "Academic excellence",
  "Career growth",
  "Financial stability",
  "Personal growth",
  "New opportunities",
  "Adventure",
  "Love",
  "Strong friendships",
  "Family happiness",
  "Confidence",
  "Discipline",
  "Knowledge",
  "Creativity",
  "Travelling the world",
  "Discovering my purpose",
  "Making my dreams real",
  "A fresh start",
  "Inner peace",
  "More courage",
  "Making a difference",
];

const thingsToLeave = [
  "Procrastination",
  "Self-doubt",
  "Fear of failure",
  "Negative thinking",
  "Bad habits",
  "Distractions",
  "Laziness",
  "Unnecessary stress",
  "Overthinking",
  "Limiting beliefs",
  "Unhealthy friendships",
  "Negativity",
  "Poor time management",
  "Lack of confidence",
  "Fear of trying",
  "Unfinished goals",
  "Excuses",
  "Unproductive routines",
  "Past disappointments",
  "Comparison with others",
  "Missed opportunities",
  "Unnecessary drama",
  "Giving up too easily",
  "Old limitations",
];

// -----------------------------------------
// ZODIAC CALCULATOR
// -----------------------------------------

function getZodiacSign(dateString) {
  if (!dateString) return "";

  const date = new Date(`${dateString}T12:00:00`);

  if (Number.isNaN(date.getTime())) return "";

  const month = date.getMonth() + 1;
  const day = date.getDate();

  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "Aries";

  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "Taurus";

  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return "Gemini";

  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return "Cancer";

  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "Leo";

  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "Virgo";

  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return "Libra";

  if ((month === 10 && day >= 23) || (month === 11 && day <= 21))
    return "Scorpio";

  if ((month === 11 && day >= 22) || (month === 12 && day <= 21))
    return "Sagittarius";

  if ((month === 12 && day >= 22) || (month === 1 && day <= 19))
    return "Capricorn";

  if ((month === 1 && day >= 20) || (month === 2 && day <= 18))
    return "Aquarius";

  return "Pisces";
}

// -----------------------------------------
// REUSABLE OPTION CARD
// -----------------------------------------

function OptionCard({ label, selected, onClick, colour, multiple }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`relative flex min-h-[58px] items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-all duration-200 hover:-translate-y-0.5 ${
        selected
          ? "border-[var(--accent-color)] bg-white/[0.09] text-white"
          : "border-white/10 bg-white/[0.025] text-white/60 hover:border-white/30 hover:text-white"
      }`}
    >
      {colour && (
        <span
          className="h-5 w-5 shrink-0 rounded-full border border-white/20"
          style={{ background: colour }}
        />
      )}

      <span className="flex-1">{label}</span>

      {selected && (
        <span
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
          style={{
            background: "var(--accent-color)",
            color: "#000",
          }}
        >
          <Check size={12} />
        </span>
      )}
    </button>
  );
}

// -----------------------------------------
// QUESTION SECTION
// -----------------------------------------

function QuestionHeading({ number, title, description }) {
  return (
    <div className="mb-6">
      <p
        className="mb-3 text-[10px] font-bold tracking-[0.3em]"
        style={{ color: "var(--accent-color)" }}
      >
        QUESTION {number}
      </p>

      <h3 className="text-xl font-bold sm:text-2xl">{title}</h3>

      {description && (
        <p className="mt-2 text-sm leading-6 text-white/40">{description}</p>
      )}
    </div>
  );
}

// -----------------------------------------
// LOCAL PROFILE STORAGE
// -----------------------------------------

const PROFILE_STORAGE_KEY = "your-universe-profile-v1";

const emptyAnswers = {
  colour: "",
  hobbies: [],
  zodiac: "",
  birthDate: "",
  sports: [],
  snack: "",
  planet: "",
  movieGenre: "",
  biggestWish: "",
  leaveBehind: "",
  customWish: "",
  customLeaveBehind: "",
};

function readSavedProfile() {
  if (typeof window === "undefined") return null;

  try {
    const saved = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!saved) return null;

    const profile = JSON.parse(saved);
    if (!profile?.completed || !profile?.nickname || !profile?.answers) {
      return null;
    }

    // Older versions cached private questionnaire answers in localStorage.
    // Clean the stored copy while retaining the in-memory values for this
    // session, so they can be moved into the protected table after sign-in.
    const publicOnlyProfile = {
      ...profile,
      answers: {
        ...profile.answers,
        biggestWish: "",
        leaveBehind: "",
        customWish: "",
        customLeaveBehind: "",
        birthDate: "",
      },
    };

    try {
      window.localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify(publicOnlyProfile)
      );
    } catch (storageError) {
      console.warn("Could not clean private profile data from browser storage:", storageError);
    }

    return profile;
  } catch (error) {
    console.warn("Could not read the saved universe profile:", error);
    return null;
  }
}

// -----------------------------------------
// MAIN PAGE
// -----------------------------------------

function MyUniverse() {
  const { setAccentColor } = useTheme();
  const { user, loading: authLoading } = useAuth();
  const [isSaving, setIsSaving] = useState(false);

  // Restore a previously completed profile in this browser.
  const [savedProfile, setSavedProfile] = useState(readSavedProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [exploded, setExploded] = useState(false);

  // The real name is not persisted in browser storage.
  const [fullName, setFullName] = useState("");
  const [nickname, setNickname] = useState(() => savedProfile?.nickname || "");
  const [identityReady, setIdentityReady] = useState(() => Boolean(savedProfile));

  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [completed, setCompleted] = useState(() => Boolean(savedProfile));
  const [showDateInput, setShowDateInput] = useState(false);

  const [answers, setAnswers] = useState(() => ({
    ...emptyAnswers,
    ...(savedProfile?.answers || {}),
    // Keep the calculated zodiac, not the visitor's date of birth.
    birthDate: "",
  }));

  // Load the signed-in visitor's public and private profile from Supabase.
  useEffect(() => {
    if (authLoading || !user) return;

    let active = true;

    const loadProfile = async () => {
      const [publicResult, privateResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("nickname, public_answers")
          .eq("id", user.id)
          .maybeSingle(),
        supabase
          .from("private_profiles")
          .select("real_name, private_answers")
          .eq("user_id", user.id)
          .maybeSingle(),
      ]);

      if (!active) return;

      if (publicResult.error || privateResult.error) {
        console.error("Could not load the universe profile:", publicResult.error || privateResult.error);
        setError("We couldn't load your saved universe. Please refresh and try again.");
        return;
      }

      if (!publicResult.data) return;

      const publicAnswers = publicResult.data.public_answers || {};
      const privateAnswers = privateResult.data?.private_answers || {};
      const loadedAnswers = {
        ...emptyAnswers,
        ...publicAnswers,
        ...privateAnswers,
        birthDate: "",
      };

      const loadedProfile = {
        nickname: publicResult.data.nickname,
        answers: loadedAnswers,
        completed: true,
        updatedAt: new Date().toISOString(),
      };

      setSavedProfile(loadedProfile);
      setNickname(loadedProfile.nickname);
      setFullName(privateResult.data?.real_name || "");
      setAnswers(loadedAnswers);
      setIdentityReady(true);
      setCompleted(true);
      setAccentColor(loadedAnswers.colour || "#D4AF37");
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [user, authLoading, setAccentColor]);

  useEffect(() => {
    if (savedProfile?.answers?.colour) {
      setAccentColor(savedProfile.answers.colour);
    }
  }, [savedProfile, setAccentColor]);

  // ---------------------------------------
  // FIREWORK SCROLL EFFECT
  // ---------------------------------------

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 130) {
        setExploded(true);
      } else {
        setExploded(false);
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // ---------------------------------------
  // UPDATE ANSWERS
  // ---------------------------------------

  const updateAnswer = (key, value) => {
    setAnswers((previous) => ({
      ...previous,
      [key]: value,
    }));

    setError("");
  };

  // ---------------------------------------
  // MULTI-SELECTION
  // ---------------------------------------

const toggleMultiple = (key, value) => {
  const current = answers[key];

  if (current.includes(value)) {
    updateAnswer(
      key,
      current.filter((item) => item !== value),
    );
    return;
  }

  if (current.length >= 2) {
    setError("You can select a maximum of two options.");
    return;
  }

  updateAnswer(key, [...current, value]);
};

  // ---------------------------------------
  // IDENTITY SUBMISSION
  // ---------------------------------------

  const handleIdentitySubmit = (event) => {
    event.preventDefault();

    if (!fullName.trim() || !nickname.trim()) return;

    if (authLoading || !user) {
      setError("Please sign in using the account button in the navigation bar before creating your universe.");
      return;
    }

    setError("");
    setIdentityReady(true);
    setStep(1);

    setTimeout(() => {
      document
        .getElementById("questionnaire")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 150);
  };

  // ---------------------------------------
  // VALIDATE EACH STAGE
  // ---------------------------------------

  const validateStep = () => {
    if (step === 1) {
      if (!answers.colour) {
        setError("Please choose your favourite colour.");
        return false;
      }

      if (answers.hobbies.length === 0) {
        setError("Choose at least one hobby.");
        return false;
      }

      if (!answers.zodiac && !answers.birthDate) {
        setError("Choose your zodiac sign or enter your date of birth.");
        return false;
      }
    }

    if (step === 2) {
      if (answers.sports.length === 0) {
        setError("Choose at least one favourite sport.");
        return false;
      }

      if (!answers.snack || !answers.planet) {
        setError("Please choose your favourite snack and planet.");
        return false;
      }
    }

    if (step === 3) {
      if (!answers.movieGenre || !answers.biggestWish || !answers.leaveBehind) {
        setError("Please complete all three questions.");
        return false;
      }
    }

    setError("");
    return true;
  };

  const handleNext = async () => {
    if (isSaving) return;

    if (isEditing && nickname.trim().length < 2) {
      setError("Your public nickname must contain at least two characters.");
      return;
    }

    if (!validateStep()) return;

    if (step < 3) {
      setStep((previous) => previous + 1);

      document
        .getElementById("questionnaire")
        ?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    if (authLoading || !user) {
      setError("Please sign in before saving your universe. Use the account button in the navigation bar.");
      return;
    }

    if (!fullName.trim()) {
      setError("Please enter your real name so we can save it in your private profile.");
      return;
    }

    // Store the calculated zodiac sign, but never store the date of birth.
    const answersToSave = {
      ...answers,
      zodiac: answers.zodiac || getZodiacSign(answers.birthDate),
      birthDate: "",
    };

    const publicAnswers = {
      colour: answersToSave.colour,
      hobbies: answersToSave.hobbies,
      zodiac: answersToSave.zodiac,
      sports: answersToSave.sports,
      snack: answersToSave.snack,
      planet: answersToSave.planet,
      movieGenre: answersToSave.movieGenre,
    };

    const privateAnswers = {
      biggestWish: answersToSave.biggestWish,
      leaveBehind: answersToSave.leaveBehind,
      customWish: answersToSave.customWish,
      customLeaveBehind: answersToSave.customLeaveBehind,
    };

    setIsSaving(true);
    setError("");

    try {
      const { error: saveError } = await supabase.rpc("save_universe_profile", {
        p_nickname: nickname.trim(),
        p_public_answers: publicAnswers,
        p_real_name: fullName.trim(),
        p_private_answers: privateAnswers,
      });

      if (saveError) throw saveError;

      const profileToSave = {
        nickname: nickname.trim(),
        answers: answersToSave,
        completed: true,
        updatedAt: new Date().toISOString(),
      };

      // Keep only public profile fields in browser storage. Private answers
      // are loaded from the protected private_profiles table after sign-in.
      const localPublicProfile = {
        ...profileToSave,
        answers: {
          ...publicAnswers,
          biggestWish: "",
          leaveBehind: "",
          customWish: "",
          customLeaveBehind: "",
          birthDate: "",
        },
      };

      window.localStorage.setItem(
        PROFILE_STORAGE_KEY,
        JSON.stringify(localPublicProfile)
      );

      setSavedProfile(profileToSave);
      setAnswers(answersToSave);
      setError("");
      setIsEditing(false);
      setCompleted(true);

      document
        .getElementById("universe-reveal")
        ?.scrollIntoView({ behavior: "smooth" });
    } catch (saveError) {
      console.error("Could not save the universe profile:", saveError);

      if (saveError.code === "23505") {
        setError("That nickname is already taken. Please choose another one.");
      } else {
        setError(saveError.message || "We couldn't save your universe. Please try again.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const startEditing = () => {
    setIsEditing(true);
    setCompleted(false);
    setStep(1);
    setError("");
    setShowDateInput(false);

    window.setTimeout(() => {
      document
        .getElementById("questionnaire")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const cancelEditing = () => {
    if (!savedProfile) return;

    setAnswers({
      ...emptyAnswers,
      ...savedProfile.answers,
      birthDate: "",
    });
    setNickname(savedProfile.nickname);
    setAccentColor(savedProfile.answers.colour || "#D4AF37");
    setStep(1);
    setError("");
    setShowDateInput(false);
    setIsEditing(false);
    setCompleted(true);

    window.setTimeout(() => {
      document
        .getElementById("universe-reveal")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleBack = () => {
    if (step > 1) {
      setStep((previous) => previous - 1);
      setError("");

      document
        .getElementById("questionnaire")
        ?.scrollIntoView({ behavior: "smooth" });
    }
  };

  // ---------------------------------------
  // CALCULATED ZODIAC
  // ---------------------------------------

  const calculatedZodiac = answers.birthDate
    ? getZodiacSign(answers.birthDate)
    : "";

  const finalZodiac = answers.zodiac || calculatedZodiac;

  // ---------------------------------------
  // PERSONALIZED AWARD
  // ---------------------------------------

  const getAward = () => {
    if (answers.hobbies.includes("Coding")) {
      return "THE DIGITAL VISIONARY";
    }

    if (answers.hobbies.includes("Chess")) {
      return "THE STRATEGIC MIND";
    }

    if (answers.hobbies.includes("Reading")) {
      return "THE KNOWLEDGE SEEKER";
    }

    if (answers.planet === "Mars" || answers.planet === "Jupiter") {
      return "THE COSMIC EXPLORER";
    }

    if (answers.hobbies.includes("Drawing")) {
      return "THE CREATIVE SOUL";
    }

    return "THE LIMITLESS DREAMER";
  };

  // ---------------------------------------
  // PERSONALIZED MESSAGE
  // ---------------------------------------

  const getPersonalMessage = () => {
    const wish = answers.customWish.trim() || answers.biggestWish;
    const leftBehind = answers.customLeaveBehind.trim() || answers.leaveBehind;

    return `Welcome to your universe, ${nickname}.

A new chapter is waiting for you.

With your curiosity for ${answers.planet}, your passion for ${answers.hobbies.join(
      " and ",
    )}, and your ${answers.movieGenre.toLowerCase()} spirit, your 2027 story is ready to unfold.

May this be the year you experience more ${wish.toLowerCase()}.

And as you move forward, may you leave ${leftBehind.toLowerCase()} where it belongs: in the past.

Your universe. Your story. Your 2027.`;
  };

  // ---------------------------------------
  // OPTION GRID
  // ---------------------------------------

  const renderOptions = (
    options,
    key,
    multiple = false,
    colourMode = false,
  ) => (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {options.map((option) => {
        const label = colourMode ? option.name : option;
        const value = colourMode ? option.hex : option;

        const selected = multiple
          ? answers[key].includes(value)
          : answers[key] === value;

        return (
          <OptionCard
            key={value}
            label={label}
            colour={colourMode ? option.hex : null}
            selected={selected}
            multiple={multiple}
            onClick={() => {
              if (multiple) {
                toggleMultiple(key, value);
              } else {
                updateAnswer(key, value);

                if (colourMode) {
                  setAccentColor(value);
                }
              }
            }}
          />
        );
      })}
    </div>
  );

  // ---------------------------------------
  // PAGE
  // ---------------------------------------

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      {/* ===================================
          INTRODUCTION
      =================================== */}

      <section className="relative flex min-h-[125vh] items-start justify-center px-6 pt-48">
        <div
          className="pointer-events-none absolute left-1/2 top-[35%] h-80 w-80 -translate-x-1/2 rounded-full blur-[120px]"
          style={{
            background: "var(--accent-color)",
            opacity: 0.12,
          }}
        />

        <AnimatePresence>
          {!exploded && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                scale: 1.8,
                filter: "blur(15px)",
              }}
              transition={{ duration: 0.8 }}
              className="relative z-10 max-w-4xl text-center"
            >
              <Sparkles
                size={35}
                className="mx-auto mb-8"
                style={{ color: "var(--accent-color)" }}
              />

              <p className="mb-6 text-xs tracking-[0.4em] text-white/40">
                BEFORE YOUR JOURNEY BEGINS
              </p>

              <h1
                className="text-4xl font-black leading-tight tracking-wide sm:text-6xl md:text-7xl"
                style={{ fontFamily: "'Orbitron', sans-serif" }}
              >
                WE WOULD LIKE TO
                <span
                  className="mt-3 block"
                  style={{ color: "var(--accent-color)" }}
                >
                  KNOW MORE
                </span>
                ABOUT YOU.
              </h1>

              <p className="mx-auto mt-8 max-w-lg text-sm leading-7 text-white/40">
                Every universe has a story. Every star has an identity. Before
                we create yours, we'd love to discover the person behind it.
              </p>

              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="mt-16 flex flex-col items-center gap-3"
              >
                <span className="text-[10px] tracking-[0.3em] text-white/30">
                  SCROLL TO BEGIN
                </span>

                <ChevronDown
                  size={25}
                  style={{ color: "var(--accent-color)" }}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* FIREWORK EXPLOSION */}

        <AnimatePresence>
          {exploded && (
            <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
              {[25, 50, 75].map((position, groupIndex) => (
                <div
                  key={groupIndex}
                  className="absolute top-[38%]"
                  style={{ left: `${position}%` }}
                >
                  {particles.map((particle, index) => (
                    <motion.span
                      key={index}
                      initial={{
                        x: 0,
                        y: 0,
                        opacity: 1,
                        scale: 0.5,
                      }}
                      animate={{
                        x: particle.x,
                        y: particle.y,
                        opacity: 0,
                        scale: [0.5, 1.5, 0],
                      }}
                      transition={{
                        duration: 1.5,
                        delay: particle.delay,
                        ease: "easeOut",
                      }}
                      className="absolute h-1.5 w-1.5 rounded-full"
                      style={{
                        background:
                          index % 3 === 0 ? "#fff1a8" : "var(--accent-color)",
                        boxShadow: "0 0 12px var(--accent-color)",
                      }}
                    />
                  ))}
                </div>
              ))}

              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0.5, 1.2, 1.8],
                }}
                transition={{ duration: 2 }}
                className="absolute left-1/2 top-[38%] h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(255,241,168,0.3), transparent 70%)",
                }}
              />
            </div>
          )}
        </AnimatePresence>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2">
          <motion.div
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Sparkles size={20} style={{ color: "var(--accent-color)" }} />
          </motion.div>
        </div>
      </section>

      {/* ===================================
          IDENTITY FORM
      =================================== */}

      {!identityReady && (
        <section
          id="identity"
          className="relative z-10 mx-auto max-w-3xl px-6 pb-32 pt-20"
        >
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8 }}
          >
            <div className="mb-8 text-center">
              <Orbit
                size={35}
                className="mx-auto mb-5"
                style={{ color: "var(--accent-color)" }}
              />

              <p
                className="mb-4 text-xs tracking-[0.3em]"
                style={{ color: "var(--accent-color)" }}
              >
                CHAPTER 01 — IDENTITY
              </p>

              <h2 className="text-3xl font-black sm:text-4xl">
                First, let's meet.
              </h2>

              <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-white/40">
                Tell us what to call you and what name you'd like the universe
                to know you by.
              </p>
            </div>

            <motion.form
              onSubmit={handleIdentitySubmit}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl border border-white/10 bg-white/[0.03] p-7 sm:p-10"
            >
              <label className="mb-3 flex items-center gap-2 text-xs tracking-widest text-white/60">
                <UserRound size={15} />
                YOUR REAL NAME
              </label>

              <input
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Enter your name"
                autoComplete="name"
                required
                className="mb-8 w-full rounded-xl border border-white/10 bg-black/50 px-5 py-4 text-sm text-white outline-none transition-all placeholder:text-white/20 focus:border-[var(--accent-color)]"
              />

              <label className="mb-3 flex items-center gap-2 text-xs tracking-widest text-white/60">
                <Sparkles size={15} />
                YOUR PUBLIC NICKNAME
              </label>

              <input
                type="text"
                value={nickname}
                onChange={(event) => setNickname(event.target.value)}
                placeholder="Choose your universe identity"
                minLength={2}
                maxLength={24}
                required
                className="w-full rounded-xl border border-white/10 bg-black/50 px-5 py-4 text-sm text-white outline-none transition-all placeholder:text-white/20 focus:border-[var(--accent-color)]"
              />

              <p className="mt-3 text-xs leading-6 text-white/30">
                Your nickname is the name other visitors will see on your public
                profile and community marquee. Your real name remains private.
              </p>

              <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.025] p-5">
                <div className="mb-3 flex items-center gap-2">
                  <ShieldCheck
                    size={20}
                    style={{ color: "var(--accent-color)" }}
                  />
                  <span className="text-sm font-semibold">
                    Your privacy matters
                  </span>
                </div>

                <p className="text-xs leading-6 text-white/40">
                  Your real name will not appear on your public profile. Only
                  your chosen nickname is intended to be visible to other
                  visitors.
                </p>

                <div className="mt-4 flex items-center gap-2 text-xs text-white/30">
                  <LockKeyhole size={14} />
                  Your private information is saved separately from your public
                  profile.
                </div>
              </div>

              {!user && (
                <p className="mt-6 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-xs leading-6 text-amber-200/80">
                  Sign in from the navigation bar before creating your universe.
                  Your profile will be saved to your account and available
                  across devices.
                </p>
              )}

              {error && (
                <p
                  role="alert"
                  className="mt-4 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-xs leading-6 text-red-300"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl px-6 py-4 text-xs font-bold tracking-widest text-black transition-all hover:scale-[1.02]"
                style={{ background: "var(--accent-color)" }}
              >
                CREATE MY UNIVERSE
                <ArrowRight size={17} />
              </button>
            </motion.form>
          </motion.div>
        </section>
      )}

      {/* ===================================
          QUESTIONNAIRE
      =================================== */}

      {identityReady && !completed && (
        <section
          id="questionnaire"
          className="relative z-10 mx-auto max-w-4xl px-6 pb-32 pt-16"
        >
          <div className="mb-10 text-center">
            <Orbit
              size={38}
              className="mx-auto mb-5"
              style={{ color: "var(--accent-color)" }}
            />

            <p
              className="mb-3 text-xs tracking-[0.3em]"
              style={{ color: "var(--accent-color)" }}
            >
              YOUR UNIVERSE IS TAKING SHAPE
            </p>

            <h2 className="text-3xl font-black sm:text-4xl">
              {isEditing
                ? "Update your universe"
                : `Let's discover you, ${nickname}.`}
            </h2>

            <p className="mt-4 text-sm text-white/40">
              {isEditing
                ? "Your previous answers are already filled in. Change anything you like, then save your updates."
                : "A few questions. A universe of possibilities."}
            </p>
          </div>

          {isEditing && (
            <div className="mb-8 space-y-6 rounded-2xl border border-white/10 bg-white/[0.025] p-5">
              {/* PRIVATE REAL NAME */}

              <div>
                <label className="mb-3 flex items-center gap-2 text-xs tracking-widest text-white/50">
                  <LockKeyhole size={15} />
                  YOUR REAL NAME (PRIVATE)
                </label>

                <input
                  type="text"
                  value={fullName}
                  onChange={(event) => {
                    setFullName(event.target.value);
                    setError("");
                  }}
                  placeholder="Enter your real name"
                  autoComplete="name"
                  required
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-5 py-4 text-sm text-white outline-none transition-all placeholder:text-white/20 focus:border-[var(--accent-color)]"
                />

                <p className="mt-2 text-xs leading-6 text-white/30">
                  Your real name is private and is not displayed on your public
                  profile.
                </p>
              </div>

              {/* PUBLIC NICKNAME */}

              <div>
                <label className="mb-3 block text-xs tracking-widest text-white/50">
                  PUBLIC NICKNAME
                </label>

                <input
                  type="text"
                  value={nickname}
                  onChange={(event) => setNickname(event.target.value)}
                  minLength={2}
                  maxLength={24}
                  required
                  placeholder="Your public nickname"
                  className="w-full rounded-xl border border-white/10 bg-black/50 px-5 py-4 text-sm text-white outline-none transition-all placeholder:text-white/20 focus:border-[var(--accent-color)]"
                />

                <p className="mt-2 text-xs text-white/30">
                  This is the name intended to appear on your public profile.
                </p>
              </div>
            </div>
          )}

          {/* PROGRESS BAR */}

          <div className="mb-8">
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="text-white/40">CHAPTER {step} OF 3</span>

              <span style={{ color: "var(--accent-color)" }}>
                {Math.round((step / 3) * 100)}% COMPLETE
              </span>
            </div>

            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full"
                animate={{ width: `${(step / 3) * 100}%` }}
                transition={{ duration: 0.5 }}
                style={{ background: "var(--accent-color)" }}
              />
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 35 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -35 }}
              transition={{ duration: 0.3 }}
              className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 sm:p-10"
            >
              {/* =================================
                  CHAPTER 1
              ================================= */}

              {step === 1 && (
                <div className="space-y-12">
                  <div>
                    <div className="mb-5 flex items-center gap-3">
                      <Palette
                        size={23}
                        style={{ color: "var(--accent-color)" }}
                      />

                      <QuestionHeading
                        number="01"
                        title="What's your favourite colour?"
                        description="Choose the colour that represents your universe. Your choice will change the website's accent colour."
                      />
                    </div>

                    {renderOptions(colours, "colour", false, true)}
                  </div>

                  <div>
                    <QuestionHeading
                      number="02"
                      title="What are your favourite hobbies?"
                      description="Choose up to two. What do you genuinely enjoy doing?"
                    />

                    <div className="mb-4 flex items-center justify-between text-xs text-white/30">
                      <span>SELECT UP TO TWO</span>
                      <span>{answers.hobbies.length}/2 selected</span>
                    </div>

                    {renderOptions(hobbies, "hobbies", true)}
                  </div>

                  <div>
                    <QuestionHeading
                      number="03"
                      title="What's your zodiac sign?"
                      description="Choose your sign, or let us calculate it using your date of birth."
                    />

                    {!showDateInput ? (
                      <>
                        {renderOptions(zodiacSigns, "zodiac")}

                        <button
                          type="button"
                          onClick={() => {
                            setShowDateInput(true);
                            updateAnswer("zodiac", "");
                          }}
                          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-4 text-sm text-white/50 transition hover:border-[var(--accent-color)] hover:text-white"
                        >
                          I DON'T KNOW MY SIGN — USE MY DATE OF BIRTH
                          <ArrowRight size={15} />
                        </button>
                      </>
                    ) : (
                      <div className="rounded-2xl border border-white/10 bg-black/40 p-5">
                        <label className="mb-3 block text-xs tracking-widest text-white/50">
                          ENTER YOUR DATE OF BIRTH
                        </label>

                        <input
                          type="date"
                          value={answers.birthDate}
                          max={new Date().toISOString().split("T")[0]}
                          onChange={(event) => {
                            updateAnswer("birthDate", event.target.value);
                          }}
                          className="w-full rounded-xl border border-white/10 bg-black px-4 py-4 text-sm text-white outline-none focus:border-[var(--accent-color)]"
                        />

                        {calculatedZodiac && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-5 rounded-xl border border-white/10 p-4 text-center"
                          >
                            <Sparkles
                              className="mx-auto mb-3"
                              style={{ color: "var(--accent-color)" }}
                            />

                            <p className="text-xs text-white/40">
                              YOUR ZODIAC SIGN IS
                            </p>

                            <p
                              className="mt-2 text-2xl font-bold"
                              style={{ color: "var(--accent-color)" }}
                            >
                              {calculatedZodiac}
                            </p>
                          </motion.div>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setShowDateInput(false);
                            updateAnswer("birthDate", "");
                          }}
                          className="mt-4 text-xs text-white/40 underline"
                        >
                          Choose my sign manually instead
                        </button>

                        <p className="mt-4 text-xs leading-6 text-white/30">
                          Your date of birth is private. Only the calculated
                          zodiac sign is intended for your public profile.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* =================================
                  CHAPTER 2
              ================================= */}

              {step === 2 && (
                <div className="space-y-12">
                  <div>
                    <QuestionHeading
                      number="04"
                      title="What's your favourite sport?"
                      description="Choose up to two sports you enjoy the most."
                    />

                    <div className="mb-4 flex justify-between text-xs text-white/30">
                      <span>SELECT UP TO TWO</span>
                      <span>{answers.sports.length}/2 selected</span>
                    </div>

                    {renderOptions(sports, "sports", true)}
                  </div>

                  <div>
                    <QuestionHeading
                      number="05"
                      title="What's your favourite snack?"
                      description="If you could grab one snack right now, what would it be?"
                    />

                    {renderOptions(snacks, "snack")}
                  </div>

                  <div>
                    <div className="mb-5 flex items-center gap-3">
                      <Telescope
                        size={23}
                        style={{ color: "var(--accent-color)" }}
                      />

                      <QuestionHeading
                        number="06"
                        title="Which planet would you love to visit?"
                        description="Choose the world you'd most like to explore."
                      />
                    </div>

                    {renderOptions(planets, "planet")}

                    <p className="mt-4 text-xs leading-6 text-white/30">
                      This list includes the eight planets, dwarf planets and
                      some known planets outside our solar system.
                    </p>
                  </div>
                </div>
              )}

              {/* =================================
                  CHAPTER 3
              ================================= */}

              {step === 3 && (
                <div className="space-y-12">
                  <div>
                    <QuestionHeading
                      number="07"
                      title="If your 2027 were a movie, what genre would it be?"
                      description="Choose the kind of story you'd love your year to become."
                    />

                    {renderOptions(movieGenres, "movieGenre")}
                  </div>

                  <div>
                    <QuestionHeading
                      number="08"
                      title="What's your biggest wish for 2027?"
                      description="Choose the one thing you hope this year brings you."
                    />

                    {renderOptions(wishes, "biggestWish")}

                    <input
                      type="text"
                      value={answers.customWish}
                      onChange={(event) =>
                        updateAnswer("customWish", event.target.value)
                      }
                      placeholder="Or describe your wish in your own words..."
                      maxLength={120}
                      className="mt-4 w-full rounded-xl border border-white/10 bg-black/50 px-5 py-4 text-sm text-white outline-none placeholder:text-white/20 focus:border-[var(--accent-color)]"
                    />
                  </div>

                  <div>
                    <QuestionHeading
                      number="09"
                      title="What do you wish to leave behind in 2026?"
                      description="Choose something you don't want following you into the new year."
                    />

                    {renderOptions(thingsToLeave, "leaveBehind")}

                    <input
                      type="text"
                      value={answers.customLeaveBehind}
                      onChange={(event) =>
                        updateAnswer("customLeaveBehind", event.target.value)
                      }
                      placeholder="Or write your own answer..."
                      maxLength={120}
                      className="mt-4 w-full rounded-xl border border-white/10 bg-black/50 px-5 py-4 text-sm text-white outline-none placeholder:text-white/20 focus:border-[var(--accent-color)]"
                    />
                  </div>

                  {/* PRIVACY NOTICE */}

                  <div className="rounded-2xl border border-white/10 bg-black/50 p-5">
                    <div className="mb-3 flex items-center gap-2">
                      <LockKeyhole
                        size={19}
                        style={{ color: "var(--accent-color)" }}
                      />

                      <h4 className="text-sm font-semibold">
                        A private moment
                      </h4>
                    </div>

                    <p className="text-xs leading-6 text-white/40">
                      Your biggest wish and what you want to leave behind are
                      personal answers. They are intended for your private
                      experience and will not be displayed on your public
                      profile. This is a front-end preview; secure storage and
                      database privacy controls must be implemented before
                      collecting real visitor information.
                    </p>
                  </div>
                </div>
              )}

              {/* ERROR MESSAGE */}

              {error && (
                <motion.p
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-8 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-300"
                >
                  {error}
                </motion.p>
              )}

              {/* NAVIGATION BUTTONS */}

              <div className="mt-10 flex items-center justify-between gap-4 border-t border-white/10 pt-7">
                {step > 1 ? (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-xs font-semibold text-white/60 transition hover:border-white/30 hover:text-white"
                  >
                    <ArrowLeft size={16} />
                    BACK
                  </button>
                ) : isEditing ? (
                  <button
                    type="button"
                    onClick={cancelEditing}
                    className="rounded-xl border border-white/10 px-5 py-3 text-xs font-semibold text-white/50 transition hover:border-white/30 hover:text-white"
                  >
                    CANCEL EDITING
                  </button>
                ) : (
                  <span className="text-xs text-white/20">YOUR JOURNEY</span>
                )}

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={isSaving}
                  className="flex items-center gap-3 rounded-xl px-6 py-4 text-xs font-bold tracking-widest text-black transition hover:scale-[1.02] disabled:cursor-wait disabled:opacity-60"
                  style={{ background: "var(--accent-color)" }}
                >
                  {isSaving
                    ? "SAVING..."
                    : step === 3
                      ? isEditing
                        ? "SAVE CHANGES"
                        : "CREATE MY UNIVERSE"
                      : "CONTINUE"}
                  {!isSaving && <ArrowRight size={17} />}
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </section>
      )}

      {/* ===================================
          FINAL REVEAL
      =================================== */}

      {completed && (
        <section
          id="universe-reveal"
          className="relative z-10 mx-auto max-w-4xl px-6 pb-32 pt-20"
        >
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="text-center"
          >
            <motion.div
              animate={{
                rotate: [0, 8, -8, 0],
                scale: [1, 1.08, 1],
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
              }}
            >
              <Sparkles
                size={55}
                className="mx-auto mb-8"
                style={{ color: "var(--accent-color)" }}
              />
            </motion.div>

            <p
              className="mb-5 text-xs tracking-[0.4em]"
              style={{ color: "var(--accent-color)" }}
            >
              YOUR UNIVERSE HAS BEEN CREATED
            </p>

            <h2
              className="text-4xl font-black sm:text-6xl"
              style={{ fontFamily: "'Orbitron', sans-serif" }}
            >
              WELCOME,
              <span
                className="mt-3 block"
                style={{ color: "var(--accent-color)" }}
              >
                {nickname.toUpperCase()}.
              </span>
            </h2>

            <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-white/40">
              Every answer tells a little more of your story. Here's what makes
              your universe yours.
            </p>
          </motion.div>

          {/* PERSONAL AWARD */}

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-14 rounded-3xl border p-8 text-center sm:p-12"
            style={{
              borderColor: "var(--accent-color)",
              background:
                "linear-gradient(145deg, rgba(255,255,255,0.06), rgba(0,0,0,0.7))",
            }}
          >
            <PartyPopper
              size={32}
              className="mx-auto mb-5"
              style={{ color: "var(--accent-color)" }}
            />

            <p className="text-xs tracking-[0.3em] text-white/40">
              YOUR 2027 TITLE
            </p>

            <h3
              className="mt-4 text-2xl font-black sm:text-4xl"
              style={{ color: "var(--accent-color)" }}
            >
              {getAward()}
            </h3>

            <p className="mt-4 text-sm text-white/40">
              A little title inspired by your answers.
            </p>
          </motion.div>

          {/* PERSONAL MESSAGE */}

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="mt-8 rounded-3xl border border-white/10 bg-white/[0.025] p-7 sm:p-10"
          >
            <div className="mb-7 flex items-center gap-3">
              <Heart size={22} style={{ color: "var(--accent-color)" }} />

              <h3 className="text-xl font-bold">A message for your 2027</h3>
            </div>

            <p className="whitespace-pre-line text-sm leading-8 text-white/65">
              {getPersonalMessage()}
            </p>
          </motion.div>

          {/* ANSWER SUMMARY */}

          <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.025] p-7 sm:p-10">
            <div className="mb-7 flex items-center gap-3">
              <Star size={22} style={{ color: "var(--accent-color)" }} />

              <h3 className="text-xl font-bold">Your universe at a glance</h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {[
                [
                  "Favourite colour",
                  colours.find((c) => c.hex === answers.colour)?.name,
                ],
                ["Hobbies", answers.hobbies.join(", ")],
                ["Zodiac sign", finalZodiac],
                ["Favourite sports", answers.sports.join(", ")],
                ["Favourite snack", answers.snack],
                ["Favourite planet", answers.planet],
                ["2027 movie genre", answers.movieGenre],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border border-white/10 bg-black/40 p-4"
                >
                  <p className="text-[10px] tracking-widest text-white/30">
                    {label.toUpperCase()}
                  </p>

                  <p
                    className="mt-2 text-sm font-semibold"
                    style={{ color: "var(--accent-color)" }}
                  >
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-6 text-xs leading-6 text-white/30">
              Your biggest wish and what you want to leave behind are
              intentionally excluded from this summary.
            </p>
          </div>

          <div className="mt-10 text-center">
            <Sparkles
              size={22}
              className="mx-auto mb-4"
              style={{ color: "var(--accent-color)" }}
            />

            <p className="text-xs tracking-[0.3em] text-white/30">
              YOUR STORY. YOUR UNIVERSE. YOUR 2027.
            </p>
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={startEditing}
              className="inline-flex items-center justify-center gap-3 rounded-xl border px-7 py-4 text-xs font-bold tracking-widest transition hover:scale-[1.02]"
              style={{
                borderColor: "var(--accent-color)",
                color: "var(--accent-color)",
                background: "rgba(255,255,255,0.03)",
              }}
            >
              <Palette size={16} />
              EDIT MY UNIVERSE
            </button>
          </div>

          <p className="mt-8 text-center text-xs leading-6 text-white/25">
            Your universe is linked to your signed-in account. Public details
            appear on your profile, while your real name and personal answers
            are stored separately and protected by account-level database rules.
          </p>
        </section>
      )}
    </main>
  );
}

export default MyUniverse;
