import { useContext } from "react";
import { FontSizeContext } from "../../contexts/FontSizeContext/FontSizeContext";
import styles from "./FontSizeControl.module.css";

export default function FontSizeControl() {
  const { decreaseFontSize, increaseFontSize, canDecrease, canIncrease } =
    useContext(FontSizeContext);

  return (
    <div className={styles.wrapper} role="group" aria-label="Ajustar tamanho da fonte">
      <button
        type="button"
        className={styles.button}
        onClick={decreaseFontSize}
        disabled={!canDecrease}
      >
        A- <span className="srOnly">Diminuir tamanho da fonte</span>
      </button>
      
      <button
        type="button"
        className={styles.button}
        onClick={increaseFontSize}
        disabled={!canIncrease}
      >
        A+ <span className="srOnly">Aumentar tamanho da fonte</span>
      </button>
    </div>
  );

}
