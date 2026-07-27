import { useState } from "react";
import ChatButton from "./ChatButton/ChatButton";
import ChatCard from "./ChatCard/ChatCard";
import { enviarMensagem } from "../../../services/api";
import { useAuth } from "../../../contexts/AuthContext";

function ChatBot() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "bot",
      text: "Olá sou o Claudinho, seu assistente virtual do loghub. Como posso te ajudar hoje?",
    },
  ]);

  function openChat() {
    setIsOpen(true);
  }

  function closeChat() {
    if (isClosing) return;

    setIsClosing(true);

    setTimeout(() => {
      setIsOpen(false);
      setIsClosing(false);
    }, 280);
  }

  async function sendMessage(text) {
    const userMessage = { id: Date.now(), sender: "user", text };
    setMessages((old) => [...old, userMessage]);
    setIsTyping(true);

    try {
      const response = await enviarMensagem(text);

      const botMessage = {
        id: Date.now() + 1,
        sender: "bot",
        text: response,
      };
      setMessages((old) => [...old, botMessage]);
    } catch {
      const errorMessage = {
        id: Date.now() + 1,
        sender: "bot",
        text: "Desculpe, tive um problema para me conectar. Tente novamente!",
      };
      setMessages((old) => [...old, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  }

  return (
    <>
      {!isOpen && <ChatButton onClick={openChat} />}
      {isOpen && (
        <ChatCard
          onClose={closeChat}
          messages={messages}
          onSendMessage={sendMessage}
          isClosing={isClosing}
          isTyping={isTyping}
        />
      )}
    </>
  );
}

export default ChatBot;