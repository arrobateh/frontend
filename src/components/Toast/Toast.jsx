import { useEffect, useRef } from "react";
import styles from "./Toast.module.css";

export function Toast({ message, type = "info", onClose }) {
  const timerRef = useRef(null);

function startTimer() {
  clearTimeout(timerRef.current);
  timerRef.current = setTimeout(onClose, 3500);
}

  function pauseTimer() {
    clearTimeout(timerRef.current);
  }

useEffect(() => {
  clearTimeout(timerRef.current);
  startTimer();

  return () => clearTimeout(timerRef.current);
}, [message, type]);

  return (
    <div
      className={`${styles.toast} ${styles[type]}`}
      role="alert"
      aria-live="assertive"
      onMouseEnter={pauseTimer}
      onMouseLeave={startTimer}
      onFocus={pauseTimer}
      onBlur={startTimer}
    >
      <span className={styles.icon}>
        {type === "success" && "✓"}
        {type === "error" && "✕"}
        {type === "warning" && "!"}
      </span>
      <span className={styles.message}>{message}</span>
      <button
        className={styles.closeButton}
        onClick={onClose}
        aria-label="Fechar aviso"
      >
        ✕
      </button>
    </div>
  );
}