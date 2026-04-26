import { create } from 'zustand';

interface Reading {
  value: number;
  recorded_at: string;
}

interface GlucoseState {
  readings: Reading[];
  setInitialReadings: (readings: Reading[]) => void;
  addReading: (reading: Reading) => void;
}

export const useGlucoseStore = create<GlucoseState>((set) => ({
  readings: [],
  setInitialReadings: (readings) => set({ readings: readings.slice(-100) }),
  addReading: (reading) =>
    set((state) => ({
      readings: [...state.readings.slice(-99), reading], // Cap memory leak to 100 array items
    })),
}));
