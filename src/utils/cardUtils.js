export function addCardToList(cards, card) {
  const exists = cards.find((c) => c.id === card.id);
  if (exists) {
    return cards.map((c) =>
      c.id === card.id ? { ...c, visible: true } : c
    );
  }
  return [
    ...cards,
    {
      id: card.id,
      label: card.label,
      metricId: card.metricId,
      visible: true,
    },
  ];
}

export function requestDeleteFromList(cards, id) {
  const index = cards.findIndex((c) => c.id === id);
  if (index === -1) return { cards, pendingDelete: null };

  const card = cards[index];
  return {
    cards: cards.filter((c) => c.id !== id),
    pendingDelete: {
      id: card.id,
      label: card.label,
      metricId: card.metricId,
      visible: card.visible,
      index,
    },
  };
}

export function undoDeleteFromList(cards, pendingDelete) {
  if (!pendingDelete) return cards;
  const { id, label, metricId, visible, index } = pendingDelete;
  const newCards = [...cards];
  newCards.splice(index, 0, { id, label, metricId, visible });
  return newCards;
}

export function toggleVisibilityInList(cards, id) {
  return cards.map((c) =>
    c.id === id ? { ...c, visible: !c.visible } : c
  );
}

export function editCardInList(cards, id, label) {
  return cards.map((c) =>
    c.id === id ? { ...c, label } : c
  );
}