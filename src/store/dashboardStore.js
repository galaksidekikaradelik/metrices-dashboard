import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  addCardToList,
  requestDeleteFromList,
  undoDeleteFromList,
  toggleVisibilityInList,
  editCardInList,
} from "../utils/cardUtils";

export const useDashboardStore = create(
  persist(
    (set) => ({
      cards: [],
      pendingDelete: null,

      addCard: (card) =>
        set((state) => ({
          cards: addCardToList(state.cards, card),
        })),

      requestDelete: (id) =>
        set((state) => {
          const result = requestDeleteFromList(state.cards, id);
          return {
            cards: result.cards,
            pendingDelete: result.pendingDelete,
          };
        }),

      undoDelete: () =>
        set((state) => ({
          cards: undoDeleteFromList(state.cards, state.pendingDelete),
          pendingDelete: null,
        })),

      confirmDelete: () =>
        set(() => ({ pendingDelete: null })),

      toggleVisibility: (id) =>
        set((state) => ({
          cards: toggleVisibilityInList(state.cards, id),
        })),

      editCard: (id, label) =>
        set((state) => ({
          cards: editCardInList(state.cards, id, label),
        })),

      reorderCards: (newOrder) =>
        set(() => ({ cards: newOrder })),
    }),
    {
      name: "dashboard-layout",
      partialize: (state) => ({ cards: state.cards }),
    }
  )
);