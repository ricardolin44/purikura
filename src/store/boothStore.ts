import { create } from "zustand";
import { DEFAULT_PHOTO_COUNT } from "../lib/config";
import type { Shot } from "../lib/types";

interface BoothState {
  templateId: string | null;
  filterId: string;
  shots: (Shot | null)[];
  setTemplate: (id: string, photoCount: number) => void;
  setFilter: (id: string) => void;
  setShot: (index: number, shot: Shot) => void;
  clearShots: () => void;
  reset: () => void;
}

function revoke(shots: (Shot | null)[]) {
  for (const shot of shots) {
    if (shot) URL.revokeObjectURL(shot.url);
  }
}

export const useBoothStore = create<BoothState>((set, get) => ({
  templateId: null,
  filterId: "none",
  shots: Array<Shot | null>(DEFAULT_PHOTO_COUNT).fill(null),

  setTemplate: (id, photoCount) =>
    set((state) => {
      // Keep existing shots when the slot count matches, so the same photos
      // can be restyled with a different theme without re-shooting.
      if (state.shots.length === photoCount) return { templateId: id };
      revoke(state.shots);
      return { templateId: id, shots: Array<Shot | null>(photoCount).fill(null) };
    }),

  setFilter: (id) => set({ filterId: id }),

  setShot: (index, shot) =>
    set((state) => {
      const shots = [...state.shots];
      const old = shots[index];
      if (old) URL.revokeObjectURL(old.url);
      shots[index] = shot;
      return { shots };
    }),

  clearShots: () => {
    revoke(get().shots);
    set((state) => ({ shots: Array<Shot | null>(state.shots.length).fill(null) }));
  },

  reset: () => {
    revoke(get().shots);
    set({
      templateId: null,
      filterId: "none",
      shots: Array<Shot | null>(DEFAULT_PHOTO_COUNT).fill(null),
    });
  },
}));

// dev-only handle so the booth can be driven from the console / tests
if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).__boothStore = useBoothStore;
}
