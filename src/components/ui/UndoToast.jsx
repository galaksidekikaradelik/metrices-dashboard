import { useEffect, useState, useRef } from "react";
import { useDashboardStore } from "../../store/dashboardStore";

const TIMEOUT = 30000;

export function UndoToast() {
  const pendingDelete = useDashboardStore((s) => s.pendingDelete);
  const undoDelete = useDashboardStore((s) => s.undoDelete);
  const confirmDelete = useDashboardStore((s) => s.confirmDelete);

  const [timeLeft, setTimeLeft] = useState(30);
  const timerRef = useRef(null);
  const intervalRef = useRef(null);
  const confirmRef = useRef(confirmDelete);

  useEffect(() => {
    confirmRef.current = confirmDelete;
  }, [confirmDelete]);

  useEffect(() => {
    if (!pendingDelete?.id) return;

    clearTimeout(timerRef.current);
    clearInterval(intervalRef.current);

    timerRef.current = setTimeout(() => {
      confirmRef.current();
    }, TIMEOUT);

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // timeLeft-i reset et — növbəti tick-də
    const resetTimer = setTimeout(() => setTimeLeft(30), 0);

    return () => {
      clearTimeout(timerRef.current);
      clearTimeout(resetTimer);
      clearInterval(intervalRef.current);
    };
  }, [pendingDelete?.id]);

  if (!pendingDelete) return null;

  const progress = (timeLeft / 30) * 100;

  return (
    <div
      role="alert"
      aria-live="polite"
      aria-label={`${pendingDelete.label} card deleted. ${timeLeft} seconds to undo.`}
      className="undo-toast"
    >
      <div
        className="undo-toast__progress"
        style={{ width: `${progress}%` }}
        aria-hidden="true"
      />

      <div className="undo-toast__content">
        <p className="undo-toast__message">
          <span className="undo-toast__label">"{pendingDelete.label}"</span>
          {" "}silindi
        </p>

        <div className="undo-toast__actions">
          <span className="undo-toast__timer" aria-hidden="true">
            {timeLeft}s
          </span>
          <button
            className="undo-toast__undo"
            onClick={undoDelete}
            aria-label="Undo delete"
          >
            Undo
          </button>
          <button
            className="undo-toast__close"
            onClick={confirmDelete}
            aria-label="Dismiss"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}