import { useState, useCallback } from "react";
import {
  DndContext,
  closestCenter,
  MouseSensor,
  TouchSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { useDashboardStore } from "../../store/dashboardStore";
import { MetricCard } from "../cards/MetricCard";
import { Header } from "./Header";
import { AddCardPanel } from "./AddCardPanel";

export function Dashboard() {
  const cards = useDashboardStore((s) => s.cards);
  const requestDelete = useDashboardStore((s) => s.requestDelete);
  const reorderCards = useDashboardStore((s) => s.reorderCards);
  const [panelOpen, setPanelOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const visibleCards = cards.filter((c) => c.visible);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 200, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = useCallback(
    ({ active, over }) => {
      if (!over || active.id === over.id) return;

      const oldIndex = visibleCards.findIndex((c) => c.id === active.id);
      const newIndex = visibleCards.findIndex((c) => c.id === over.id);

      if (oldIndex === -1 || newIndex === -1) return;

      const reorderedVisible = arrayMove([...visibleCards], oldIndex, newIndex);

      const newCards = [];
      let visibleIndex = 0;
      cards.forEach((card) => {
        if (card.visible) {
          newCards.push(reorderedVisible[visibleIndex]);
          visibleIndex++;
        } else {
          newCards.push(card);
        }
      });

      reorderCards(newCards);
    },
    [cards, visibleCards, reorderCards]
  );

  const handleRemove = useCallback(
    (id) => requestDelete(id),
    [requestDelete]
  );

  const handleClose = useCallback(() => setPanelOpen(false), []);

  return (
    <>
      <Header onAddCard={() => setPanelOpen(true)} />

      <main className="dashboard-main" aria-label="Metrics dashboard">
        <div
          role="status"
          aria-live="assertive"
          aria-atomic="true"
          className="sr-only"
        >
          {announcement}
        </div>

        {visibleCards.length === 0 ? (
          <section className="dashboard-empty" aria-live="polite">
            <p>No metric cards added yet.</p>
            <button onClick={() => setPanelOpen(true)}>
              Add your first card
            </button>
          </section>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={({ active }) => {
              const card = cards.find((c) => c.id === active.id);
              setAnnouncement(`Picked up ${card?.label} card`);
            }}
            onDragEnd={({ active, over }) => {
              if (over && active.id !== over.id) {
                const card = cards.find((c) => c.id === active.id);
                setAnnouncement(`${card?.label} card moved`);
              } else {
                setAnnouncement("Drop cancelled");
              }
              handleDragEnd({ active, over });
            }}
          >
            <SortableContext
              items={visibleCards.map((c) => c.id)}
              strategy={rectSortingStrategy}
            >
              <section
                className="dashboard-grid"
                aria-label="Metric cards"
              >
                {visibleCards.map((card) => (
                  <MetricCard
                    key={card.id}
                    id={card.id}
                    label={card.label}
                    metricId={card.metricId}
                    onRemove={handleRemove}
                  />
                ))}
              </section>
            </SortableContext>
          </DndContext>
        )}
      </main>

      <AddCardPanel isOpen={panelOpen} onClose={handleClose} />
    </>
  );
}