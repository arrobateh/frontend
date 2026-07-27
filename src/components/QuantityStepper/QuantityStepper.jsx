import { useId } from "react";
import styles from "./QuantityStepper.module.css";

export function QuantityStepper({
  id,
  text,
  value,
  onChange,
  min = 1,
  max,
}) {
  function increment() {
    onChange(Math.min(value + 1, max));
  }

  function decrement() {
    onChange(Math.max(value - 1, min));
  }

  function handleChange(e) {
    const newValue = Number(e.target.value);

    if (isNaN(newValue)) return;

    if (newValue < min) {
      onChange(min);
      return;
    }

    if (max && newValue > max) {
      onChange(max);
      return;
    }

    onChange(newValue);
  }

  const generatedId = useId();
  const quantityId = id || generatedId;
  const isAtMax = max !== undefined && value >= max;
  const isAtMin = value <= min;

  return (
    <>
      {text ? (
        <label htmlFor={quantityId} className={styles["quantityLabel"]}>
          {text}
        </label>
      ) : null}
      <div
        className={styles.wrapper}
        role="group"
        aria-label="Controle de quantidade"
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <input
            id={quantityId}
            type="number"
            min={min}
            max={max}
            value={value}
            aria-label={text ? undefined : "Quantidade do produto"}
            onChange={handleChange}
          />
        </div>

        <div className={styles.arrows}>
          <button
            type="button"
            onClick={increment}
            aria-label="Aumentar quantidade"
            disabled={isAtMax}
          >
            ▲
          </button>

          <button
            type="button"
            onClick={decrement}
            aria-label="Diminuir quantidade"
            disabled={isAtMin}
          >
            ▼
          </button>
        </div>
      </div>
    </>
  );
}