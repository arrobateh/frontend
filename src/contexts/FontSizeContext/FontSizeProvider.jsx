import { useEffect, useState } from "react";
import { FontSizeContext } from "./FontSizeContext";

// Escala em passos: cada índice representa um --font-scale aplicado ao <html>
const SCALE_STEPS = [0.875, 1, 1.125, 1.25, 1.3];
const DEFAULT_STEP = 1; // índice do SCALE_STEPS que colorresponde a 1 (100%)
const STORAGE_KEY = "font-scale-step";

export default function FontSizeProvider({ children }) {
  const [step, setStep] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved !== null ? Number(saved) : DEFAULT_STEP;
      return Number.isNaN(parsed) ? DEFAULT_STEP : parsed;
    } catch (error) {
      console.error(error);
      return DEFAULT_STEP;
    }
  });

  useEffect(() => {
    const clampedStep = Math.min(Math.max(step, 0), SCALE_STEPS.length - 1);
    document.documentElement.style.setProperty(
      "--font-scale",
      SCALE_STEPS[clampedStep]
    );
    localStorage.setItem(STORAGE_KEY, String(clampedStep));
  }, [step]);

  const increaseFontSize = () => {
    setStep((prev) => Math.min(prev + 1, SCALE_STEPS.length - 1));
  };

  const decreaseFontSize = () => {
    setStep((prev) => Math.max(prev - 1, 0));
  };

  const resetFontSize = () => setStep(DEFAULT_STEP);

  return (
    <FontSizeContext.Provider
      value={{
        step,
        canIncrease: step < SCALE_STEPS.length - 1,
        canDecrease: step > 0,
        increaseFontSize,
        decreaseFontSize,
        resetFontSize,
      }}
    >
      {children}
    </FontSizeContext.Provider>
  );
}
