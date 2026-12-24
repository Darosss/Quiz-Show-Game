"use client";

import { useSyncExternalStore } from "react";
import styles from "./theme-toggle.module.scss";

type Theme = "dark" | "light";

const STORAGE_KEY = "quiz-show-theme";
const THEME_EVENT = "quiz-show-theme-change";

function isTheme(value: string | null): value is Theme {
  return value === "dark" || value === "light";
}

function getSystemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getStoredTheme(): Theme | null {
  const value = window.localStorage.getItem(STORAGE_KEY);
  return isTheme(value) ? value : null;
}

function resolveTheme(): Theme {
  return getStoredTheme() ?? getSystemTheme();
}

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

function subscribe(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const handleMediaChange = () => {
    if (getStoredTheme() !== null) return;
    applyTheme(getSystemTheme());
    onStoreChange();
  };
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    applyTheme(resolveTheme());
    onStoreChange();
  };
  const handleLocalChange = () => {
    onStoreChange();
  };

  media.addEventListener("change", handleMediaChange);
  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_EVENT, handleLocalChange);

  return () => {
    media.removeEventListener("change", handleMediaChange);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_EVENT, handleLocalChange);
  };
}

function getSnapshot(): Theme {
  return resolveTheme();
}

function getServerSnapshot(): Theme {
  return "dark";
}

function subscribeMounted() {
  return () => {};
}

function getMountedSnapshot() {
  return true;
}

function getMountedServerSnapshot() {
  return false;
}

export const ThemeToggle = () => {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const mounted = useSyncExternalStore(
    subscribeMounted,
    getMountedSnapshot,
    getMountedServerSnapshot
  );

  const handleToggle = () => {
    const nextTheme: Theme = resolveTheme() === "dark" ? "light" : "dark";
    window.localStorage.setItem(STORAGE_KEY, nextTheme);
    applyTheme(nextTheme);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const isDark = theme === "dark";
  const hasExplicitChoice =
    mounted && typeof window !== "undefined" && getStoredTheme() !== null;
  const label = !mounted
    ? "Toggle color theme"
    : isDark
      ? "Switch to light theme"
      : "Switch to dark theme";

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={handleToggle}
      aria-label={label}
      aria-pressed={mounted ? isDark : undefined}
      title={label}
      data-theme-choice={hasExplicitChoice ? "explicit" : "system"}
      suppressHydrationWarning
    >
      <span className={styles.icon} aria-hidden="true">
        {!mounted ? (
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M12 3.75V20.25"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path
              d="M12 5.5C15.5899 5.5 18.5 8.41015 18.5 12C18.5 15.5899 15.5899 18.5 12 18.5"
              fill="currentColor"
            />
          </svg>
        ) : isDark ? (
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="12" cy="12" r="4.25" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M12 2.5V5M12 19V21.5M4.22 4.22L5.99 5.99M18.01 18.01L19.78 19.78M2.5 12H5M19 12H21.5M4.22 19.78L5.99 18.01M18.01 5.99L19.78 4.22"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M14.5 2.75C13.45 2.59 12.36 2.62 11.28 2.86C7.19 3.78 4.25 7.43 4.25 11.62C4.25 16.57 8.26 20.58 13.21 20.58C16.45 20.58 19.38 18.86 20.96 16.18C18.84 16.93 16.45 16.67 14.54 15.42C12.12 13.84 10.83 11.07 11.18 8.21C11.39 6.48 12.18 4.96 13.36 3.82C13.72 3.47 14.1 3.11 14.5 2.75Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </span>
    </button>
  );
};
