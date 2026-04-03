import { create } from 'zustand';

interface GameState {
  heldItem: string | null;
  setHeldItem: (item: string | null) => void;
  hoveredItem: string | null;
  setHoveredItem: (item: string | null) => void;
}

export const useGameStore = create<GameState>((set) => ({
  heldItem: null,
  setHeldItem: (item) => set({ heldItem: item }),
  hoveredItem: null,
  setHoveredItem: (item) => set({ hoveredItem: item })
}));
