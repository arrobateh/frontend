import styles from "./Base.module.css";

function Base({ children }) {
  return (
    <main id="main" className={styles.base}>
      {children}
    </main>
  );
}

export default Base;