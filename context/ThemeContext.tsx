/*import React, { createContext, useState, useContext, ReactNode } from "react";
import { Themes } from "../constants/Colors"; // Import theme colors

// Define ThemeContext type
type ThemeContextType = {
  isDarkTheme: boolean;
  theme: typeof Themes.light; // Dynamic theme object
  toggleTheme: () => void;
};

// Create ThemeContext
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// ThemeProvider component
export const ThemeProvider = ({ children }) => {
  const [isDarkTheme, setIsDarkTheme] = useState(true);

  const toggleTheme = useCallback(() => {
    setIsDarkTheme((prev) => !prev);
  }, []);

  const theme = useMemo(
    () => (isDarkTheme ? darkTheme : lightTheme),
    [isDarkTheme]
  );
  return (

    <ThemeContext.Provider value={{ isDarkTheme, theme: isDarkTheme ? Themes.dark : Themes.light, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use ThemeContext
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};*/

import React, { createContext, useState, useContext, ReactNode, useMemo, useCallback } from "react";
import { Themes } from "../constants/Colors"; // Import theme colors

// Define ThemeContext type
type ThemeContextType = {
  isDarkTheme: boolean;
  theme: typeof Themes.light; // Dynamic theme object
  toggleTheme: () => void;
};

// Create ThemeContext
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// ThemeProvider component
export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [isDarkTheme, setIsDarkTheme] = useState(true);

  // Toggle function (memoized to prevent unnecessary re-renders)
  const toggleTheme = useCallback(() => {
    setIsDarkTheme((prev) => !prev);
  }, []);

  // Memoized theme object (prevents recalculating on every render)
  const theme = useMemo(() => (isDarkTheme ? Themes.dark : Themes.light), [isDarkTheme]);

  return (
    <ThemeContext.Provider value={{ isDarkTheme, theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use ThemeContext
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
export default ThemeContext;
