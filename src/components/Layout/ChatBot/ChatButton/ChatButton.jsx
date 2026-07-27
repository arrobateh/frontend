import { FiMessageSquare } from "react-icons/fi";
import styles from "./ChatButton.module.css";

function ChatButton({ onClick }) {
  return (
    <button
      className={styles.chatButton}
      onClick={onClick}
      aria-label="Abrir assistente Claudinho"
      title="Abrir assistente Claudinho"
    >
      <FiMessageSquare className={styles.icon} aria-hidden="true" />
    </button>
  );
}

export default ChatButton;