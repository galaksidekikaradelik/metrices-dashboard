import { useEffect } from "react";
import { Dashboard } from "./components/layout/Dashboard";
import { ErrorBoundary } from "./components/ui/ErrorBoundary";
import { UndoToast } from "./components/ui/UndoToast";
import { useThemeStore } from "./store/themeStore";
import "./index.css";

export default function App() {
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  return (
    <ErrorBoundary>
      <div className="app">
        <Dashboard />
        <UndoToast />
      </div>
    </ErrorBoundary>
  );
}