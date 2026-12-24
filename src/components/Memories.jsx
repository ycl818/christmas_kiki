import React, { useEffect, useState, useRef } from "react";
import { memories } from "../memories.js";
import "./Memories.css";

function MemoryPhoto({ memory }) {
  const [failed, setFailed] = useState(false);

  if (!memory.photoUrl || failed) {
    return <span className="memory-placeholder">✧</span>;
  }

  return (
    <img
      src={memory.photoUrl}
      alt={memory.title}
      onError={() => setFailed(true)}
    />
  );
}

// 單篇回憶
function MemoryPage({ memory, onNext, actionLabel, reviewing }) {
  const [revealed, setRevealed] = useState(false);
  const [count, setCount] = useState(0);

  const letters = Array.from(memory.story || "");
  const complete = revealed && count >= letters.length;

  useEffect(() => {
    if (!revealed || complete) return;

    const delay = /[，。！？,.\n]/.test(letters[count]) ? 140 : 45;

    const timer = setTimeout(() => {
      setCount((c) => c + 1);
    }, delay);

    return () => clearTimeout(timer);
  }, [revealed, complete, count, memory.story]);

  const reveal = () => {
    if (revealed) {
      setCount(letters.length);
      return;
    }

    setRevealed(true);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCount(letters.length);
    }
  };

  return (
    <div className="memory-page">
      <div className={"memory-frame" + (revealed ? " is-revealed" : "")}>
        <button
          type="button"
          className="memory-visual memory-photo-button"
          onClick={reveal}
          disabled={revealed}
          aria-label="點擊照片閱讀回憶"
        >
          <MemoryPhoto memory={memory} />
        </button>

        {revealed && (
          <div className="memory-text">
            <small>{memory.date}</small>
            <h3>{memory.title}</h3>

            <p>
              {letters.slice(0, count).join("")}

              {!complete && <span className="memory-cursor">▏</span>}
            </p>
          </div>
        )}
      </div>

      {!revealed ? (
        <p className="memory-hint">Tap the photo to reveal a memory ♡</p>
      ) : !complete ? (
        <button
          className="memory-skip"
          onClick={() => setCount(letters.length)}
        >
          SHOW FULL STORY
        </button>
      ) : (
        <p className="memory-hint">A little moment worth keeping.</p>
      )}

      <button
        className="memory-next"
        disabled={!reviewing && !complete}
        onClick={onNext}
      >
        {actionLabel}
      </button>
    </div>
  );
}

// 全部回憶的清單
function MemoryCollection({ onSelect }) {
  return (
    <div className="memory-collection">
      <div className="collection-heading">
        <h3>Our Memory Collection</h3>
        <p>每一個小小的瞬間，都值得收藏。</p>
      </div>

      <div className="collection-grid">
        {memories.map((memory, index) => (
          <button
            key={memory.id}
            className="collection-card"
            onClick={() => onSelect(index)}
            style={{
              "--delay": `${Math.min(index, 8) * 0.08}s`,
            }}
          >
            <div className="collection-photo">
              <MemoryPhoto memory={memory} />
            </div>

            <div className="collection-info">
              <span className="collection-title">{memory.title}</span>

              {memory.date && (
                <span className="collection-date">{memory.date}</span>
              )}
            </div>
          </button>
        ))}
      </div>

      <div className="collection-ending">
        <h3>To be continued... ♡</h3>
        <p>還有好多回憶，等著我們一起收藏。</p>
      </div>
    </div>
  );
}

// Memories 主元件
export default function Memories({ onClose, playing, onToggleMusic }) {
  const [index, setIndex] = useState(0);

  // sequence：第一次依序觀看
  // collection：全部回憶清單
  // review：自由重看某一篇
  const [mode, setMode] = useState(memories.length ? "sequence" : "collection");

  const worldRef = useRef(null);
  const total = memories.length;
  const reviewing = mode === "review";

  useEffect(() => {
    if (worldRef.current) {
      worldRef.current.scrollTop = 0;
    }
  }, [mode, index]);

  const next = () => {
    if (reviewing || index === total - 1) {
      setMode("collection");
    } else {
      setIndex((current) => current + 1);
    }
  };

  const openMemory = (selectedIndex) => {
    setIndex(selectedIndex);
    setMode("review");
  };

  const actionLabel = reviewing
    ? "← BACK TO COLLECTION"
    : index === total - 1
      ? "OUR MEMORY COLLECTION ♡"
      : "NEXT →";

  return (
    <section
      className="memory-world"
      ref={worldRef}
      aria-label="Our Little Memories"
    >
      <div
        className={
          "memory-inner" + (mode === "collection" ? " collection-wide" : "")
        }
      >
        {/* 上方功能按鈕 */}
        <div className="memory-navigation">
          <button className="memory-back" onClick={onClose}>
            ← LETTER
          </button>

          <button
            className="memory-music"
            onClick={onToggleMusic}
            aria-pressed={playing}
          >
            ♫ MUSIC {playing ? "ON" : "OFF"}
          </button>

          <button
            className="memory-replay"
            onClick={() => window.location.reload()}
          >
            REPLAY
          </button>
        </div>

        {mode !== "collection" && (
          <>
            <small>LITTLE MOMENTS</small>
            <h2>Our Little Memories</h2>
          </>
        )}

        {mode === "collection" ? (
          <MemoryCollection onSelect={openMemory} />
        ) : (
          <>
            <div className="memory-steps">
              {memories.map((memory, i) => (
                <span
                  key={memory.id}
                  className={i <= index || reviewing ? "active" : ""}
                />
              ))}
            </div>

            <small>
              {String(index + 1).padStart(2, "0")}
              {" / "}
              {String(total).padStart(2, "0")}
            </small>

            <MemoryPage
              key={`${mode}-${index}`}
              memory={memories[index]}
              reviewing={reviewing}
              actionLabel={actionLabel}
              onNext={next}
            />
          </>
        )}
      </div>
    </section>
  );
}
