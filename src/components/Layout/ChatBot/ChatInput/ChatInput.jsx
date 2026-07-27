import { useState } from "react";
import { FiSend } from "react-icons/fi";
import styles from "./ChatInput.module.css";

function ChatInput({ onSendMessage }) {
  const [message, setMessage] = useState("");

  function handleSend() {
    if (!message.trim()) return;
    onSendMessage(message.trim());
    setMessage("");
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className={styles.container}>
      <input
        className={styles.input}
        type="text"
        placeholder="Digite sua mensagem..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        aria-label="Campo de mensagem"
        autoComplete="off"
      />

      <button
        className={styles.button}
        onClick={handleSend}
        aria-label="Enviar mensagem"
        title="Enviar"
        disabled={!message.trim()}
      >
        <FiSend className={styles.sendIcon} aria-hidden="true" />
      </button>
    </div>
  );
}

export default ChatInput;