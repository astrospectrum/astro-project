"use client";

import { Sun, Moon } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export default function ThemeToggle() {
  const { toggleMode } = useTheme();
  return (
    <button onClick={toggleMode} className="nav-icon theme-switch" aria-label="Toggle theme">
      <Sun size={19} />
      <Moon size={19} />
    </button>
  );
}
