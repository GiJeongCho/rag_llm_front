import { useEffect, useState, useCallback } from "react";
import classNames from "classnames/bind";
import styles from "./ThemeToggle.module.scss";

const cx = classNames.bind(styles);

type ThemeMode = "light" | "dark";

const STORAGE_KEY = "theme";

type ThemeToggleProps = { vertical?: boolean };

const ThemeToggle = ({vertical = false}: ThemeToggleProps) => {
  const [theme, setTheme] = useState<ThemeMode>("light");

  // 현재 테마 적용
  const applyTheme = useCallback((mode: ThemeMode) => {
    const root = document.documentElement;
    if (mode === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
  }, []);

  // 초깃값 로드
  useEffect(() => {
    const stored = (localStorage.getItem(STORAGE_KEY) as ThemeMode) || null;
    let initial: ThemeMode = "light";
    if (stored === "dark" || stored === "light") {
      initial = stored;
    } else {
      const hasDark = document.documentElement.getAttribute("data-theme") === "dark";
      initial = hasDark ? "dark" : "light";
    }
    setTheme(initial);
    applyTheme(initial);
  }, [applyTheme]);

  const handleToggle = () => {
    let next: ThemeMode = "light";
    if (theme === "light") {
      next = "dark";
    } else {
      next = "light";
    }
    setTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
  };

  const isDark = theme === "dark";
  let iconSrc = "/lightmode.svg";
  if (isDark) {
    iconSrc = "/darkmode.svg";
  }

  return (
    <button
      type="button"
      aria-label="Toggle color theme"
      className={cx("theme_toggle",{vertical})}
      onClick={handleToggle}
    >
      <span className={cx("thumb")}>
        <img className={cx("icon")} src={iconSrc} alt={isDark ? "dark mode" : "light mode"} />
      </span>
    </button>
  );
};

export default ThemeToggle;



