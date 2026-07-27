import styles from "./ChatBotMessage.module.css";

function ChatBotMessage({ text, isTyping }) {
  if (isTyping) {
    return (
      <div className={styles.bubble} aria-label="Claudinho está digitando">
        <span className={styles.dot} />
        <span className={styles.dot} />
        <span className={styles.dot} />
      </div>
    );
  }

  return (
    <div className={styles.bubble}>
      {text}
    </div>
  );
}

export default ChatBotMessage;