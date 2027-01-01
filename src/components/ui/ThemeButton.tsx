"use client";

import { useTheme } from "./ThemeProvider";

const ICONS = {
  dark: <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />,
  light: (
    <>
      <circle cx="12" cy="12" r="5" />
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </>
  ),
  sepia: <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2V3zM22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7V3z" />,
};

/** Cycles dark → light → sepia. Shared by the site nav and the reader. */
export function ThemeButton({ className }: { className?: string }) {
  const { theme, cycleTheme } = useTheme();
  return (
    <button type="button" className={className} onClick={cycleTheme} title={`Theme: ${theme}`} aria-label={`Change theme, currently ${theme}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
        {ICONS[theme]}
      </svg>
    </button>
  );
}
