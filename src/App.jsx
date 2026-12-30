import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import Preloader from "./components/Preloader";

import Home from "./pages/Home";
import MyUniverse from "./pages/MyUniverse";
import RiddleChallenge from "./pages/RiddleChallenge";
import Countdown from "./pages/Countdown";
import TimeCapsule from "./pages/TimeCapsule";
import Community from "./pages/Community";
import PublicProfile from "./pages/PublicProfile";

function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2800);

    return () => clearTimeout(timer);
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AnimatePresence mode="wait">
            {isLoading ? (
              <Preloader key="preloader" />
            ) : (
              <div key="website">
                <Navbar />

                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/universe" element={<MyUniverse />} />
                  <Route path="/riddles" element={<RiddleChallenge />} />
                  <Route path="/countdown" element={<Countdown />} />
                  <Route path="/time-capsule" element={<TimeCapsule />} />

                  <Route path="/community" element={<Community />} />
                  <Route path="/community/:id" element={<PublicProfile />} />
                </Routes>
              </div>
            )}
          </AnimatePresence>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
