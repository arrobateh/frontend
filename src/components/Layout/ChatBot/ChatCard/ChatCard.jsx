import { useCallback, useEffect, useRef, useState } from "react";
import { FiMaximize2, FiMinimize2 } from "react-icons/fi";
import styles from "./ChatCard.module.css";
import ChatMessages from "../ChatMessages/ChatMessages";
import ChatInput from "../ChatInput/ChatInput";
import claudinho from "../../../../assets/claudinho.png";

// Tamanhos padrão e limites
const DEFAULT_W = 380;
const DEFAULT_H = 560;
const MIN_W = 300;
const MIN_H = 400;
const MAX_W = 900;
const MAX_H = 900;
const STORAGE_KEY = "loghub_chat_size";

// Lê tamanho salvo no localStorage
function getSavedSize() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { w: DEFAULT_W, h: DEFAULT_H };
    const { w, h } = JSON.parse(raw);
    return {
      w: Math.min(Math.max(w, MIN_W), MAX_W),
      h: Math.min(Math.max(h, MIN_H), MAX_H),
    };
  } catch {
    return { w: DEFAULT_W, h: DEFAULT_H };
  }
}

function saveSize(w, h) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ w, h }));
  } catch {
    // sem-op
  }
}

function ChatCard({ onClose, messages, onSendMessage, isClosing, isTyping }) {
  const saved = getSavedSize();
  const [size, setSize] = useState({ w: saved.w, h: saved.h });
  const [isMaximized, setIsMaximized] = useState(false);

  // Ref para acompanhar o resize sem re-render a cada px
  const resizeRef = useRef(null);
  const cardRef = useRef(null);

  // Detecta telas pequenas — nelas o resize fica desativado
  const [isSmallScreen, setIsSmallScreen] = useState(
    () => window.innerWidth <= 440
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 440px)");
    const handler = (e) => setIsSmallScreen(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // ── Resize via arrasto ────────────────────────────────
  const startResize = useCallback(
    (e, edges) => {
      if (isSmallScreen || isMaximized) return;
      e.preventDefault();

      const startX = e.clientX;
      const startY = e.clientY;
      const startW = size.w;
      const startH = size.h;

      resizeRef.current = { startX, startY, startW, startH, edges };

      function onMove(ev) {
        const { startX, startY, startW, startH, edges } = resizeRef.current;
        let newW = startW;
        let newH = startH;

        if (edges.left)  newW = Math.min(Math.max(startW + (startX - ev.clientX), MIN_W), MAX_W);
        if (edges.right) newW = Math.min(Math.max(startW + (ev.clientX - startX), MIN_W), MAX_W);
        if (edges.top)   newH = Math.min(Math.max(startH + (startY - ev.clientY), MIN_H), MAX_H);

        setSize({ w: newW, h: newH });
      }

      function onUp() {
        const { w, h } = resizeRef.current
          ? { ...resizeRef.current }
          : size;
        // Salva o tamanho final
        setSize((prev) => {
          saveSize(prev.w, prev.h);
          return prev;
        });
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
        resizeRef.current = null;
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      }

      // Cursor global enquanto arrasta
      const cursorMap = {
        "top":        "n-resize",
        "left":       "w-resize",
        "right":      "e-resize",
        "top-left":   "nw-resize",
        "top-right":  "ne-resize",
      };
      const key = [edges.top && "top", edges.left && "left", edges.right && "right"]
        .filter(Boolean).join("-");
      document.body.style.cursor = cursorMap[key] || "nwse-resize";
      document.body.style.userSelect = "none";

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    },
    [isSmallScreen, isMaximized, size]
  );

  // ── Maximizar / restaurar ─────────────────────────────
  function toggleMaximize() {
    setIsMaximized((prev) => !prev);
  }

  // Estilos inline de tamanho (ignorados em tela pequena e maximizado)
  const sizeStyle =
    !isSmallScreen && !isMaximized
      ? { width: size.w, height: size.h }
      : {};

  const cardClass = [
    styles.chatCard,
    isClosing    ? styles.closing    : "",
    isMaximized  ? styles.maximized  : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={cardRef}
      className={cardClass}
      style={sizeStyle}
      role="dialog"
      aria-label="Assistente Claudinho"
      aria-modal="true"
    >
      {!isSmallScreen && !isMaximized && (
        <>
          <div
            className={`${styles.handle} ${styles.handleTop}`}
            onMouseDown={(e) => startResize(e, { top: true })}
            aria-hidden="true"
          />
          <div
            className={`${styles.handle} ${styles.handleLeft}`}
            onMouseDown={(e) => startResize(e, { left: true })}
            aria-hidden="true"
          />
          <div
            className={`${styles.handle} ${styles.handleRight}`}
            onMouseDown={(e) => startResize(e, { right: true })}
            aria-hidden="true"
          />
          <div
            className={`${styles.handle} ${styles.handleTopLeft}`}
            onMouseDown={(e) => startResize(e, { top: true, left: true })}
            aria-hidden="true"
          />
          <div
            className={`${styles.handle} ${styles.handleTopRight}`}
            onMouseDown={(e) => startResize(e, { top: true, right: true })}
            aria-hidden="true"
          />
        </>
      )}

      <header className={styles.header}>
        <div className={styles.headerInfo}>
          <div className={styles.avatar}>
            <img
              src={claudinho}
              alt="Foto do Claudinho, assistente virtual"
              className={styles.avatarImage}
            />
          </div>

          <div className={styles.titleContainer}>
            <h2 className={styles.title}>Claudinho</h2>
            <span className={styles.subtitle}>Assistente LogHub</span>
          </div>
        </div>

        <div className={styles.headerActions}>
          {!isSmallScreen && (
            <button
              className={styles.iconButton}
              onClick={toggleMaximize}
              aria-label={isMaximized ? "Restaurar tamanho" : "Maximizar"}
              title={isMaximized ? "Restaurar tamanho" : "Maximizar"}
            >
              {isMaximized
                ? <FiMinimize2 aria-hidden="true" />
                : <FiMaximize2 aria-hidden="true" />
              }
            </button>
          )}

          <button
            className={styles.iconButton}
            onClick={onClose}
            aria-label="Fechar assistente"
            title="Fechar"
          >
            ✕
          </button>
        </div>
      </header>

      <main className={styles.messages}>
        <ChatMessages messages={messages} isTyping={isTyping} />
      </main>

      <footer className={styles.footer}>
        <ChatInput onSendMessage={onSendMessage} />
      </footer>
    </div>
  );
}

export default ChatCard;