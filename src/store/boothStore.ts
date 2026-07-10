import { create } from "zustand";
import { DEFAULT_PHOTO_COUNT } from "../lib/config";
import { clearRenderCaches } from "../features/compose/render";
import type { SavedStrip, Shot } from "../lib/types";

interface BoothState {
  templateId: string | null;
  filterId: string;
  shots: (Shot | null)[];
  /** Completed strips kept temporarily in the current room session. */
  gallery: SavedStrip[];
  setTemplate: (id: string, photoCount: number) => void;
  setFilter: (id: string) => void;
  setShot: (index: number, shot: Shot) => void;
  clearShots: () => void;
  /** Save the current completed strip to the gallery, then start a fresh set. */
  startNewSet: () => void;
  clearGallery: () => void;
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
  gallery: [],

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

  startNewSet: () =>
    set((state) => {
      const complete =
        state.templateId !== null &&
        state.shots.length > 0 &&
        state.shots.every((shot) => shot !== null);

      // The gallery takes ownership of the current shots' object URLs, so we
      // must NOT revoke them here — just hand them over and start fresh.
      const gallery = complete
        ? [
            ...state.gallery,
            {
              id: crypto.randomUUID(),
              templateId: state.templateId as string,
              filterId: state.filterId,
              shots: state.shots.filter((shot): shot is Shot => shot !== null),
              takenAt: Date.now(),
            },
          ]
        : state.gallery;

      return {
        gallery,
        templateId: null,
        filterId: "none",
        shots: Array<Shot | null>(DEFAULT_PHOTO_COUNT).fill(null),
      };
    }),

  clearGallery: () => {
    for (const strip of get().gallery) revoke(strip.shots);
    clearRenderCaches();
    set({ gallery: [] });
  },

  reset: () => {
    revoke(get().shots);
    for (const strip of get().gallery) revoke(strip.shots);
    clearRenderCaches();
    set({
      templateId: null,
      filterId: "none",
      shots: Array<Shot | null>(DEFAULT_PHOTO_COUNT).fill(null),
      gallery: [],
    });
  },
}));

// dev-only handle so the booth can be driven from the console / tests
if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).__boothStore = useBoothStore;
}
