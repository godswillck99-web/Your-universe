import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [accentColor, setAccentColor] = useState(() => {
    return localStorage.getItem("universe-accent") || "#d4af37";
  });

  useEffect(() => {
    document.documentElement.style.setProperty("--accent-color", accentColor);

    localStorage.setItem("universe-accent", accentColor);
  }, [accentColor]);

  return (
    <ThemeContext.Provider value={{ accentColor, setAccentColor }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
