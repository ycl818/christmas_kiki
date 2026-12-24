import React, { useState, useEffect, useRef } from "react";
import { letterConfig, recipient } from "../config.js";
export default function Letter({ visible, onClose, onMemories }) {
  const [phase, setPhase] = useState("sealed"),
    [lines, setLines] = useState([]),
    [done, setDone] = useState(false),
    [photo, setPhoto] = useState("loading");
  const paper = useRef(null);
  const config = letterConfig;
  useEffect(() => {
    if (phase !== "breaking") return;
    const id = setTimeout(() => setPhase("open"), 680);
    return () => clearTimeout(id);
  }, [phase]);
  useEffect(() => {
    if (phase !== "open" || done) return;
    let active = true,
      id;
    const wait = (ms) =>
      new Promise((r) => {
        id = setTimeout(r, ms);
      });
    async function run() {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setLines(config.paragraphs);
        setDone(true);
        return;
      }
      await wait(650);
      let result = [];
      for (const line of config.paragraphs) {
        let current = "";
        for (const c of Array.from(line)) {
          if (!active) return;
          current += c;
          setLines([...result, current]);
          await wait(config.typingSpeed + (/[，。！？,.]/.test(c) ? 120 : 0));
        }
        result.push(current);
        await wait(config.paragraphPause);
      }
      if (active) setDone(true);
    }
    run();
    return () => {
      active = false;
      clearTimeout(id);
    };
  }, [phase, done, config]);
  useEffect(() => {
    if (paper.current) paper.current.scrollTop = paper.current.scrollHeight;
  }, [lines, done, photo]);
  return (
    <div id="envelope" hidden={!visible}>
      <div id="mail" className={"mail " + phase}>
        <div className="wrap">
          <div className="flap" />
          <button
            className="seal"
            aria-label="Open wax seal"
            onClick={() => setPhase("breaking")}
          >
            {recipient[0]}
          </button>
        </div>
        <small>
          TO {recipient.toUpperCase()} · WITH A LITTLE CHRISTMAS MAGIC
        </small>
        <article className="paper" ref={paper}>
          <div id="typedLetter">
            {lines.map((line, i) => {
              const Tag = i === 0 ? "h2" : "p";
              return (
                <Tag
                  key={i}
                  className={
                    (i === config.paragraphs.length - 1 ? "signature " : "") +
                    (!done && i === lines.length - 1 ? "typing" : "")
                  }
                >
                  {line}
                </Tag>
              );
            })}
          </div>
          {done && config.photoUrl.trim() && photo !== "error" && (
            <figure className="photo-frame" hidden={photo !== "ready"}>
              <img
                src={config.photoUrl}
                alt="A little memory for Kiki"
                referrerPolicy="no-referrer"
                onLoad={() => setPhoto("ready")}
                onError={() => setPhoto("error")}
              />
              <figcaption>{config.photoCaption}</figcaption>
            </figure>
          )}
          {!done ? (
            // <button
            //   id="skipTyping"
            //   onClick={() => {
            //     setLines(config.paragraphs);
            //     setDone(true);
            //   }}
            // >
            //   SHOW FULL LETTER
            // </button>
            <></>
          ) : (
            <button id="finish" onClick={onMemories}>
              Our Little Memories ♡
            </button>
          )}
        </article>
      </div>
    </div>
  );
}
