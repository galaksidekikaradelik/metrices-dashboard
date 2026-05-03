import { useState } from "react";
import { useThemeStore } from "../../store/themeStore";
import { KeyboardHelpModal } from "../ui/KeyboardHelpModal";

export function Header({ onAddCard }) {
  const theme = useThemeStore((s) => s.theme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <>
      <header className="dashboard-header">
        <h1 className="dashboard-header__title">Metrics Dashboard</h1>
        <div className="dashboard-header__actions">
          <button
            className="dashboard-header__icon-btn"
            onClick={() => setHelpOpen(true)}
            aria-label="Open keyboard shortcuts"
            title="Keyboard shortcuts"
          >
            ⌨️
          </button>
          <button
            className="dashboard-header__theme-btn"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          <button
            className="dashboard-header__add-btn"
            onClick={onAddCard}
            aria-label="Open add metric panel"
          >
            + Add Card
          </button>
        </div>
      </header>

      <KeyboardHelpModal
        isOpen={helpOpen}
        onClose={() => setHelpOpen(false)}
      />
    </>
  );
}