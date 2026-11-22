"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { profile, projects } from "@/data/content";
import { PixelStars } from "./PixelStars";
import { HallOfFameScene, LibraryScene, PowerUpsScene, SelectScene, TitleScene } from "./scenes";

/**
 * The arcade cabinet. A tiny state machine drives the screen:
 *
 *   boot ──▶ attract (loops title → library → hall of fame → power-ups)
 *              │  START / coin / tap
 *              ▼
 *            select ──(idle 30s or ESC)──▶ attract
 */

type Phase = "boot" | "attract" | "select";
const ATTRACT = ["title", "library", "fame", "power"] as const;
const SCENE_MS = 7000;
const IDLE_MS = 30000;
const BOOT_MS = 1400;

export function Arcade() {
  const [phase, setPhase] = useState<Phase>("boot");
  const [scene, setScene] = useState(0);
  const [glitch, setGlitch] = useState(false);
  const [credits, setCredits] = useState(0);
  const [coinDrop, setCoinDrop] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [stick, setStick] = useState<"" | "up" | "down">("");
  const [pressed, setPressed] = useState<"" | "start" | "select">("");
  const idleRef = useRef<ReturnType<typeof setTimeout>>();

  // Power-on: skip the animation for reduced-motion users.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setPhase("attract"), reduce ? 0 : BOOT_MS);
    return () => clearTimeout(t);
  }, []);

  // Attract loop with a burst of static between scenes.
  useEffect(() => {
    if (phase !== "attract") return;
    const t = setInterval(() => {
      setGlitch(true);
      setTimeout(() => {
        setScene((s) => (s + 1) % ATTRACT.length);
        setGlitch(false);
      }, 180);
    }, SCENE_MS);
    return () => clearInterval(t);
  }, [phase]);

  const bumpIdle = useCallback(() => {
    clearTimeout(idleRef.current);
    idleRef.current = setTimeout(() => {
      setPhase("attract");
      setScene(0);
      setCredits(0);
      setPicked(null);
    }, IDLE_MS);
  }, []);

  const flash = (b: "start" | "select") => {
    setPressed(b);
    setTimeout(() => setPressed(""), 140);
  };

  const insertCoin = useCallback(() => {
    setCredits((c) => Math.min(c + 1, 9));
    setCoinDrop((n) => n + 1);
  }, []);

  const start = useCallback(() => {
    flash("start");
    if (phase === "boot") return;
    if (phase === "attract") {
      // Free play: pressing START drops a coin for you.
      if (credits === 0) insertCoin();
      setGlitch(true);
      setTimeout(() => {
        setPhase("select");
        setCursor(0);
        setPicked(null);
        setGlitch(false);
      }, 260);
      bumpIdle();
      return;
    }
    setPicked(cursor);
    bumpIdle();
  }, [phase, credits, cursor, insertCoin, bumpIdle]);

  const move = useCallback(
    (dir: -1 | 1) => {
      setStick(dir < 0 ? "up" : "down");
      setTimeout(() => setStick(""), 160);
      if (phase !== "select") return;
      setCursor((c) => (c + dir + projects.length) % projects.length);
      setPicked(null);
      bumpIdle();
    },
    [phase, bumpIdle],
  );

  const exit = useCallback(() => {
    flash("select");
    if (phase !== "select") return;
    clearTimeout(idleRef.current);
    setPhase("attract");
    setScene(0);
    setCredits(0);
  }, [phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Let normal keyboard use of buttons/links work.
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "BUTTON" || tag === "A") {
        if (e.key === "Enter" || e.key === " ") return;
      }
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        start();
      } else if (e.key === "ArrowUp" || e.key === "w") {
        e.preventDefault();
        move(-1);
      } else if (e.key === "ArrowDown" || e.key === "s") {
        e.preventDefault();
        move(1);
      } else if (e.key === "Escape" || e.key === "Backspace") {
        exit();
      } else if (e.key === "c" || e.key === "5") {
        // "5" is the classic MAME coin key.
        insertCoin();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [start, move, exit, insertCoin]);

  useEffect(() => () => clearTimeout(idleRef.current), []);

  const current = ATTRACT[scene];

  return (
    <main className="room">
      <div className="cabinet">
        <header className="marquee">
          <span className="marquee-text">{profile.name.toUpperCase()}</span>
          <span className="marquee-sub">FREE PLAY · 1 CREDIT</span>
        </header>

        <div className="bezel">
          <div
            className={`screen phase-${phase}${glitch ? " glitch" : ""}`}
            role="region"
            aria-label="Arcade screen"
            aria-live="polite"
            onClick={() => phase !== "select" && start()}
          >
            <div className="crt-content">
              <PixelStars warp={glitch && phase === "attract"} />
              {phase === "attract" && current === "title" && <TitleScene credits={credits} />}
              {phase === "attract" && current === "library" && <LibraryScene />}
              {phase === "attract" && current === "fame" && <HallOfFameScene />}
              {phase === "attract" && current === "power" && <PowerUpsScene />}
              {phase === "select" && <SelectScene cursor={cursor} picked={picked} />}
            </div>
            <div className="scanlines" aria-hidden />
            <div className="vignette" aria-hidden />
            <div className="glare" aria-hidden />
          </div>
        </div>

        <div className="panel">
          <div className={`stick ${stick}`} aria-hidden>
            <span className="stick-base" />
            <span className="stick-shaft" />
            <span className="stick-ball" />
          </div>
          <div className="stick-arrows">
            <button type="button" className="arrow" aria-label="Up" onClick={() => move(-1)}>
              ▲
            </button>
            <button type="button" className="arrow" aria-label="Down" onClick={() => move(1)}>
              ▼
            </button>
          </div>
          <div className="buttons">
            <button
              type="button"
              className={`arcade-btn btn-start${pressed === "start" ? " down" : ""}`}
              onClick={start}
            >
              <span className="btn-cap" />
              <span className="btn-label">START</span>
            </button>
            <button
              type="button"
              className={`arcade-btn btn-select${pressed === "select" ? " down" : ""}`}
              onClick={exit}
            >
              <span className="btn-cap" />
              <span className="btn-label">BACK</span>
            </button>
          </div>
        </div>

        <div className="coin-door">
          <button type="button" className="coin-slot" onClick={insertCoin} aria-label="Insert coin">
            <span className="slot-light" />
            <span className="slot-text">INSERT COIN</span>
            <span className="slot-price">25¢</span>
            {coinDrop > 0 && <span key={coinDrop} className="coin" aria-hidden />}
          </button>
        </div>
      </div>
    </main>
  );
}
