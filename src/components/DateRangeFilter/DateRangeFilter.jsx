import { useState, useRef, useEffect, useId } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { ptBR } from "date-fns/locale";
import styles from "./DateRangeFilter.module.css";

function formatDate(date) {
  if (!date) return "";
  return date.toLocaleDateString("pt-BR");
}

export function DateRangeFilter({ range, onChange, labelledBy }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerId = useId();

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && isOpen) {
        setIsOpen(false);
        containerRef.current?.querySelector("button")?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const displayText =
    range?.from && range?.to
      ? range.from.getTime() === range.to.getTime()
        ? formatDate(range.from)
        : `${formatDate(range.from)} - ${formatDate(range.to)}`
      : range?.from
      ? formatDate(range.from)
      : "Selecione o período";

  return (
    <div className={styles.wrapper} ref={containerRef}>
      <button
        type="button"
        id={triggerId}
        className={styles.trigger}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-labelledby={labelledBy ? `${labelledBy} ${triggerId}` : undefined}
      >
        {displayText}
      </button>

      {isOpen && (
        <div className={styles.popover} role="dialog" aria-label="Selecionar período">
          <DayPicker
            mode="range"
            selected={range}
            onSelect={onChange}
            locale={ptBR}
            showOutsideDays
            disabled={{ after: new Date() }}
            classNames={{
              selected: styles.customSelected,
              range_start: styles.customStart,
              range_end: styles.customEnd,
              range_middle: styles.customMiddle,
              day: styles.customDay,
            }}
            footer={
              <div className={styles.footer}>
                <button
                  type="button"
                  onClick={() => onChange(undefined)}
                  className={styles.footerButton}
                >
                  Limpar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const today = new Date();
                    onChange({ from: today, to: today });
                  }}
                  className={styles.footerButton}
                >
                  Hoje
                </button>
              </div>
            }
          />
        </div>
      )}
    </div>
  );
}