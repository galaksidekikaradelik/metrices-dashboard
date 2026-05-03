import { useEffect, useRef } from "react";
import { useFocusTrap } from "../../hooks/useFocusTrap";

const SHORTCUTS = [
  { keys: ["Tab"], description: "Move between elements" },
  { keys: ["Shift", "Tab"], description: "Move backwards between elements" },
  { keys: ["Enter", "Space"], description: "Activate button or start drag" },
  { keys: ["↑", "↓", "←", "→"], description: "Move card while dragging" },
  { keys: ["Escape"], description: "Cancel drag or close panel" },
];

export function KeyboardHelpModal({ isOpen, onClose }) {
  const modalRef = useRef(null);
  useFocusTrap(modalRef, isOpen);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    if (isOpen) document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard shortcuts"
        className="modal"
      >
        <header className="modal__header">
          <h2 className="modal__title">Keyboard Shortcuts</h2>
          <button
            className="modal__close"
            aria-label="Close keyboard shortcuts"
            onClick={onClose}
          >
            ✕
          </button>
        </header>

        <ul className="modal__list" role="list">
          {SHORTCUTS.map((shortcut, i) => (
            <li key={i} className="modal__item">
              <span className="modal__keys">
                {shortcut.keys.map((key, j) => (
                  <span key={j}>
                    <kbd className="modal__kbd">{key}</kbd>
                    {j < shortcut.keys.length - 1 && (
                      <span className="modal__plus">+</span>
                    )}
                  </span>
                ))}
              </span>
              <span className="modal__desc">{shortcut.description}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}