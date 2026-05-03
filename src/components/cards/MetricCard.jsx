import { memo, useState, useRef } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMetricData } from "../../hooks/useMetricData";
import { CardSkeleton } from "./CardSkeleton";
import { METRIC_DEFINITIONS } from "../../constants/metrics";
import { useDashboardStore } from "../../store/dashboardStore";

function MetricCardComponent({ id, label, metricId, onRemove }) {
  const definition = METRIC_DEFINITIONS.find((m) => m.id === metricId);
  const { value, trend, loading, error } = useMetricData(metricId);
  const toggleVisibility = useDashboardStore((s) => s.toggleVisibility);
  const editCard = useDashboardStore((s) => s.editCard);

  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(label);
  const [editError, setEditError] = useState("");
  const editInputRef = useRef(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const formattedValue =
    value !== null
      ? `${definition?.unit ?? ""}${value.toLocaleString()}`
      : "—";

  const trendLabel =
    trend !== null ? `${trend > 0 ? "+" : ""}${trend}%` : null;

  const trendPositive = trend > 0;

  function handleEditSave() {
    const trimmed = editValue.trim();
    if (!trimmed) {
      setEditError("Name cannot be empty.");
      return;
    }
    if (trimmed.length < 2) {
      setEditError("At least 2 characters.");
      return;
    }
    if (trimmed.length > 32) {
      setEditError("At most 32 characters.");
      return;
    }
    editCard(id, trimmed);
    setIsEditing(false);
    setEditError("");
  }

  function handleEditKeyDown(e) {
    if (e.key === "Enter") handleEditSave();
    if (e.key === "Escape") {
      setIsEditing(false);
      setEditValue(label);
      setEditError("");
    }
  }

  return (
    <article
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`metric-card ${isDragging ? "metric-card--dragging" : ""}`}
      aria-label={`${label} metric card`}
    >
      <header className="metric-card__header">
        <span className="metric-card__drag-handle" aria-hidden="true">
          ⠿
        </span>

        {isEditing ? (
          <div className="metric-card__edit-wrap">
            <input
              ref={editInputRef}
              className={`metric-card__edit-input ${editError ? "metric-card__edit-input--error" : ""}`}
              value={editValue}
              onChange={(e) => {
                setEditValue(e.target.value);
                setEditError("");
              }}
              onKeyDown={handleEditKeyDown}
              maxLength={32}
              aria-label="Edit card name"
              autoFocus
            />
            {editError && (
              <p className="metric-card__edit-error" role="alert">
                {editError}
              </p>
            )}
            <button
              className="metric-card__edit-save"
              onClick={(e) => {
                e.stopPropagation();
                handleEditSave();
              }}
              aria-label="Save card name"
            >
              ✓
            </button>
          </div>
        ) : (
          <h2 className="metric-card__title">{label}</h2>
        )}

        <div className="metric-card__actions">
          {!isEditing && (
            <button
              className="metric-card__action-btn"
              aria-label={`Edit ${label} card name`}
              onClick={(e) => {
                e.stopPropagation();
                setEditValue(label);
                setIsEditing(true);
              }}
            >
              Edit
            </button>
          )}
          <button
            className="metric-card__action-btn"
            aria-label={`Hide ${label} card`}
            onClick={(e) => {
              e.stopPropagation();
              toggleVisibility(id);
            }}
          >
            Hide
          </button>
          <button
            className="metric-card__action-btn metric-card__action-btn--remove"
            aria-label={`Remove ${label} card`}
            onClick={(e) => {
              e.stopPropagation();
              onRemove(id);
            }}
          >
            ✕
          </button>
        </div>
      </header>

      <section className="metric-card__body">
        {loading ? (
          <CardSkeleton />
        ) : error ? (
          <p className="metric-card__error" role="alert">
            Failed to load data
          </p>
        ) : (
          <>
            <p className="metric-card__value">{formattedValue}</p>
            {trendLabel && (
              <p
                className={`metric-card__trend metric-card__trend--${
                  trendPositive ? "up" : "down"
                }`}
                aria-label={`Trend: ${trendLabel}`}
              >
                {trendPositive ? "▲" : "▼"} {trendLabel}
              </p>
            )}
            <p className="metric-card__description">
              {definition?.description}
            </p>
          </>
        )}
      </section>
    </article>
  );
}

export const MetricCard = memo(MetricCardComponent);