import { create } from "zustand";
import { persist } from "zustand/middleware";
import { emptyForm, exampleForm } from "./defaults";
import type { CasForm } from "./types";

interface CasState {
  step: number;
  form: CasForm;
  setStep: (step: number) => void;
  update: (recipe: (form: CasForm) => CasForm) => void;
  reset: () => void;
  loadExample: () => void;
}

export const useCas = create<CasState>()(
  persist(
    (set, get) => ({
      step: 0,
      form: emptyForm(),
      setStep: (step) => set({ step }),
      update: (recipe) => set({ form: recipe(get().form) }),
      reset: () => set({ form: emptyForm(), step: 0 }),
      loadExample: () => set({ form: exampleForm(get().form.gmail), step: 1 }),
    }),
    { name: "rgukt-ap-cas-v1", version: 1, skipHydration: true },
  ),
);
