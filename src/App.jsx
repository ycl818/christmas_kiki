import React, { useEffect, useRef, useState } from "react";
import { recipient, notes, gifts } from "./config.js";
import { createChristmasScene } from "./three/createChristmasScene.js";
import { createMusic } from "./three/music.js";
import AmbientSnow from "./components/AmbientSnow.jsx";
import Letter from "./components/Letter.jsx";

// NEW
import Memories from "./components/Memories.jsx";

export default function App() {
  const host = useRef(null),
    header = useRef(null),
    footer = useRef(null),
    dialog = useRef(null),
    scene = useRef(null),
    music = useRef(null),
    paused = useRef(false);

  const [ready, setReady] = useState(false),
    [error, setError] = useState(""),
    [entered, setEntered] = useState(false),
    [playing, setPlaying] = useState(false),
    [progress, setProgress] = useState({ balls: 0, gifts: 0 }),
    [message, setMessage] = useState(null),
    [final, setFinal] = useState(false),
    [finalReady, setFinalReady] = useState(false),
    [mail, setMail] = useState(false);

  // NEW
  const [showMemories, setShowMemories] = useState(false);

  useEffect(() => {
    music.current = createMusic(setPlaying);

    try {
      scene.current = createChristmasScene({
        host: host.current,
        header: header.current,
        footer: footer.current,
        onProgress: setProgress,
        onMessage: (m) => {
          paused.current = true;
          setMessage(m);
        },
        onFinalStart: () => setFinal(true),
        onFinalReady: () => setFinalReady(true),
        isPaused: () => paused.current,
      });

      setReady(true);
    } catch (e) {
      console.error(e);
      setError(e.message || "WebGL initialization failed");
    }

    return () => {
      scene.current?.dispose();
      music.current?.dispose();
    };
  }, []);

  useEffect(() => {
    if (message && !dialog.current.open) {
      dialog.current.showModal();
    }
  }, [message]);

  useEffect(() => {
    scene.current?.resize();
  }, [ready, final]);

  const close = () => {
    paused.current = false;
    setMessage(null);
  };

  const enter = () => {
    setEntered(true);
    scene.current?.enter();

    if (!playing) {
      music.current?.toggle();
    }
  };

  // NEW: 從信件進入回憶篇章
  const openMemories = () => {
    setMail(false);
    setShowMemories(true);
  };

  // NEW: 從回憶篇章返回信件
  const closeMemories = () => {
    setShowMemories(false);
    setMail(true);
  };

  return (
    <>
      <div id="sceneHost" ref={host} />

      <header ref={header}>
        <small>DECEMBER · 2026</small>
        <h1>A Little Christmas</h1>
        <p>A tiny universe, made just for {recipient}.</p>
      </header>

      <button
        id="music"
        onClick={() => music.current?.toggle()}
        aria-label="Toggle music"
      >
        ♫ MUSIC {playing ? "ON" : "OFF"}
      </button>

      <button id="reset" onClick={() => location.reload()}>
        REPLAY
      </button>

      <footer ref={footer}>
        <small id="count">
          {final
            ? "A LITTLE CHRISTMAS MIRACLE"
            : `彩球 ${progress.balls}/${notes.length}  ·  禮物 ${progress.gifts}/${gifts.length}`}
        </small>

        {!final && (
          <>
            <div id="progress">
              <div
                id="bar"
                style={{
                  width: `${
                    (100 * (progress.balls + progress.gifts)) /
                    (notes.length + gifts.length)
                  }%`,
                }}
              />
            </div>

            <div id="discoveryLegend">
              <span>
                <i className="legend-dot" />
                未探索
              </span>

              <span>
                <b className="legend-check">✓</b>
                已探索
              </span>
            </div>

            <p>左右滑動旋轉 · 點擊彩球與禮物 · 最後點亮星星</p>
          </>
        )}
      </footer>

      <AmbientSnow />

      <dialog ref={dialog} id="letter" onClose={close}>
        <div id="symbol">{message?.symbol}</div>
        <small id="chapter">{message?.chapter}</small>
        <h2 id="heading">{message?.heading}</h2>
        <p id="message">{message?.message}</p>

        <button id="close" onClick={() => dialog.current.close()}>
          KEEP EXPLORING
        </button>
      </dialog>

      <div id="intro" hidden={!ready || entered}>
        <small>DECEMBER 25 · 2026</small>
        <h2>For {recipient}</h2>

        <p>
          在這個冬天，為妳留了一點星光。
          <br />A little Christmas magic, just for you.
        </p>

        <button id="enter" onClick={enter}>
          ENTER YOUR LITTLE UNIVERSE
        </button>
      </div>

      {/* NEW: 閱讀信件或回憶時隱藏原本結尾 */}
      <div id="finale" hidden={!finalReady || mail || showMemories}>
        <small>MERRY CHRISTMAS</small>

        <p>宇宙很大，很開心今年遇見了妳。</p>

        <button id="openmail" onClick={() => setMail(true)}>
          OPEN YOUR LETTER ♡
        </button>
      </div>

      {/* NEW: 信件 */}
      <Letter
        visible={mail}
        onClose={() => setMail(false)}
        onMemories={openMemories}
      />

      {/* NEW: 五張回憶照片 */}
      {showMemories && (
        <Memories
          visible={showMemories}
          onClose={closeMemories}
          playing={playing}
          onToggleMusic={() => music.current?.toggle()}
        />
      )}

      <div id="loading" hidden={ready}>
        {error ? (
          <>
            <span>
              無法載入 3D 聖誕世界。
              <br />
              請使用支援 WebGL 2 的瀏覽器。
            </span>

            <small>{error}</small>

            <button onClick={() => location.reload()}>重新載入</button>
          </>
        ) : (
          <>
            Preparing a little Christmas magic…
            <br />
            正在準備妳的聖誕宇宙
          </>
        )}
      </div>
    </>
  );
}
