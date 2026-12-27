import { useSyncExternalStore } from 'react';

// The slide being edited, by its `@id`. The block and its settings render
// apart from each other, and a widget does not know the block it belongs to:
// the id of a slide is what both have.
let active: string | null = null;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const setActiveSlide = (id: string | null) => {
  if (id === active) return;
  active = id;
  listeners.forEach((listener) => listener());
};

export const useActiveSlide = () =>
  useSyncExternalStore(
    subscribe,
    () => active,
    () => null,
  );
