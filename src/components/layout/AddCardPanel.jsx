import { useRef, useEffect, useState } from "react";
import { useDashboardStore } from "../../store/dashboardStore";
import { METRIC_OPTIONS } from "../../constants/metrics";
import { useFocusTrap } from "../../hooks/useFocusTrap";

export function AddCardPanel({ isOpen, onClose }) {
  const cards = useDashboardStore((s) => s.cards);
  const addCard = useDashboardStore((s) => s.addCard);
  const removeCard = useDashboardStore((s) => s.removeCard);
  const toggleVisibility = useDashboardStore((s) => s.toggleVisibility);

  const [label, setLabel] = useState("");
  const [metricId, setMetricId] = useState(METRIC_OPTIONS[0].value);
  const [error, setError] = useState("");

  const panelRef = useRef(null);
  const labelInputRef = useRef(null);

  useFocusTrap(panelRef, isOpen);

  useEffect(() => {
    if (isOpen) {
      labelInputRef.current?.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  function handleAdd() {
    const trimmed = label.trim();
    if (!trimmed) {
      setError("Card name cannot be empty.");
      labelInputRef.current?.focus();
      return;
    }
    if (trimmed.length < 2) {
      setError("Card name must be at least 2 characters.");
      return;
    }
    if (trimmed.length > 32) {
      setError("Card name must be at most 32 characters.");
      return;
    }

    const id = `${metricId}-${Date.now()}`;
    addCard({ id, label: trimmed, metricId });
    setLabel("");
    setError("");
    onClose();
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") handleAdd();
  }

  const hiddenCards = cards.filter((c) => !c.visible);

  return (
    <aside
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label="Manage metric cards"
      className={`add-card-panel ${isOpen ? "add-card-panel--open" : ""}`}
    >
      <header className="add-card-panel__header">
        <h2>Manage Cards</h2>
        <button
          aria-label="Close panel"
          onClick={onClose}
          className="add-card-panel__close"
        >
          ✕
        </button>
      </header>

      <section className="add-card-panel__section" aria-label="Create new card">
        <h3 className="add-card-panel__section-title">New Card</h3>

        <div className="add-card-panel__field">
          <label htmlFor="card-label" className="add-card-panel__label">
            Card Name
          </label>
          <input
            ref={labelInputRef}
            id="card-label"
            type="text"
            className={`add-card-panel__input ${error ? "add-card-panel__input--error" : ""}`}
            value={label}
            onChange={(e) => {
              setLabel(e.target.value);
              setError("");
            }}
            onKeyDown={handleKeyDown}
            placeholder="e.g. My Followers"
            maxLength={32}
            aria-describedby={error ? "card-label-error" : undefined}
          />
          {error && (
            <p id="card-label-error" className="add-card-panel__error" role="alert">
              {error}
            </p>
          )}
        </div>

        <div className="add-card-panel__field">
          <label htmlFor="metric-select" className="add-card-panel__label">
            Metric Type
          </label>
          <select
            id="metric-select"
            className="add-card-panel__select"
            value={metricId}
            onChange={(e) => setMetricId(e.target.value)}
          >
            {METRIC_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <button
          className="add-card-panel__add-btn"
          onClick={handleAdd}
          aria-label="Add new metric card"
        >
          + Add Card
        </button>
      </section>

      {hiddenCards.length > 0 && (
        <section className="add-card-panel__section" aria-label="Hidden cards">
          <h3 className="add-card-panel__section-title">Hidden Cards</h3>
          <ul className="add-card-panel__list" role="list">
            {hiddenCards.map((card) => (
              <li key={card.id} className="add-card-panel__item">
                <span className="add-card-panel__metric-name">
                  {card.label}
                </span>
                <div className="add-card-panel__item-actions">
                  <button
                    onClick={() => toggleVisibility(card.id)}
                    aria-label={`Show ${card.label} card`}
                    className="add-card-panel__btn add-card-panel__btn--show"
                  >
                    Show
                  </button>
                  <button
                    onClick={() => removeCard(card.id)}
                    aria-label={`Delete ${card.label} card`}
                    className="add-card-panel__btn add-card-panel__btn--delete"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}