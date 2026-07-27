import { useEffect, useRef } from "react";
import styles from "./ChatMessages.module.css";
import UserMessage from "../UserMessage/UserMessage";
import ChatBotMessage from "../ChatBotMessage/ChatBotMessage";

function ChatMessages({ messages, isTyping }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  return (
    <div className={styles.container} aria-live="polite" aria-label="Histórico de mensagens">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={msg.sender === "user" ? styles.userRow : styles.botRow}
        >
          {msg.sender === "user" ? (
            <UserMessage text={msg.text} />
          ) : (
            <ChatBotMessage text={msg.text} />
          )}
        </div>
      ))}

      {isTyping && (
        <div className={styles.botRow} aria-label="Claudinho está digitando">
          <ChatBotMessage isTyping />
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}

export default ChatMessages;