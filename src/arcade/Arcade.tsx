"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { profile, projects } from "@/data/content";
import { PixelStars } from "./PixelStars";
import { HallOfFameScene, LibraryScene, PowerUpsScene, TitleScene } from "./scenes";
import { GameScene, LoadingScene, SelectScene, pageCount, primaryLink } from "./cartridge";

/**
 * The arcade cabinet. A tiny state machine drives the screen:
 *
 *   boot ──▶ attract (loops title → library → hall of fame → power-ups)
 *              │  START / coin / tap
 *              ▼
 *            select ──ENTER──▶ loading ──▶ game (◀▶ pages, ENTER = Play)
 *              ▲  │                          │
 *              │  └─(idle 30s / ESC)▶ attract│
 *              └──────────── ESC ────────────┘
 */

type Phase = "boot" | "attract" | "select" | "loading" | "game";
const ATTRACT = ["title", "library", "fame", "power"] as const;
const SCENE_MS = 7000;
const IDLE_MS = 30000;
const BOOT_MS = 1400;
const LOAD_MS = 900;

export function Arcade() {
  const [phase, setPhase] = useState<Phase>("boot");
  const [scene, setScene] = useState(0);
  const [glitch, setGlitch] = useState(false);
  const [credits, setCredits] = useState(0);
  const [coinDrop, setCoinDrop] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [page, setPage] = useState(0);
  const [stick, setStick] = useState<"" | "up" | "down" | "left" | "right">("");
  const [pressed, setPressed] = useState<"" | "start" | "select">("");
  const idleRef = useRef<ReturnType<typeof setTimeout>>();
  const loadRef = useRef<ReturnType<typeof setTimeout>>();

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

  const toAttract = useCallback(() => {
    clearTimeout(idleRef.current);
    setPhase("attract");
    setScene(0);
    setCredits(0);
  }, []);

  // Only the select menu times out — never yank someone mid-read on a game page.
  const bumpIdle = useCallback(() => {
    clearTimeout(idleRef.current);
    idleRef.current = setTimeout(toAttract, IDLE_MS);
  }, [toAttract]);

  const flash = (b: "start" | "select") => {
    setPressed(b);
    setTimeout(() => setPressed(""), 140);
  };

  const tilt = (dir: "up" | "down" | "left" | "right") => {
    setStick(dir);
    setTimeout(() => setStick(""), 160);
  };

  const insertCoin = useCallback(() => {
    setCredits((c) => Math.min(c + 1, 9));
    setCoinDrop((n) => n + 1);
  }, []);

  const load = useCallback((i: number) => {
    clearTimeout(idleRef.current);
    setCursor(i);
    setPage(0);
    setPhase("loading");
    loadRef.current = setTimeout(() => setPhase("game"), LOAD_MS);
  }, []);

  const start = useCallback(() => {
    flash("start");
    if (phase === "attract") {
      // Free play: pressing START drops a coin for you.
      if (credits === 0) insertCoin();
      setGlitch(true);
      setTimeout(() => {
        setPhase("select");
        setCursor(0);
        setGlitch(false);
      }, 260);
      bumpIdle();
    } else if (phase === "select") {
      load(cursor);
    } else if (phase === "game") {
      const link = primaryLink(projects[cursor]);
      if (link) window.open(link.url, "_blank", "noopener,noreferrer");
    }
  }, [phase, credits, cursor, insertCoin, bumpIdle, load]);

  const move = useCallback(
    (dir: -1 | 1) => {
      tilt(dir < 0 ? "up" : "down");
      if (phase !== "select") return;
      setCursor((c) => (c + dir + projects.length) % projects.length);
      bumpIdle();
    },
    [phase, bumpIdle],
  );

  const turn = useCallback(
    (dir: -1 | 1) => {
      tilt(dir < 0 ? "left" : "right");
      if (phase !== "game") return;
      const n = pageCount(projects[cursor]);
      setPage((pg) => (pg + dir + n) % n);
    },
    [phase, cursor],
  );

  const back = useCallback(() => {
    flash("select");
    if (phase === "select") toAttract();
    else if (phase === "game" || phase === "loading") {
      clearTimeout(loadRef.current);
      setPhase("select");
      bumpIdle();
    }
  }, [phase, toAttract, bumpIdle]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Let normal keyboard use of buttons/links work.
      const tag = (e.target as HTMLElement)?.tagName;
      if ((tag === "BUTTON" || tag === "A") && (e.key === "Enter" || e.key === " ")) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key;
      if (k === "Enter" || k === " ") {
        e.preventDefault();
        start();
      } else if (k === "ArrowUp" || k === "w") {
        e.preventDefault();
        move(-1);
      } else if (k === "ArrowDown" || k === "s") {
        e.preventDefault();
        move(1);
      } else if (k === "ArrowLeft" || k === "a") {
        e.preventDefault();
        turn(-1);
      } else if (k === "ArrowRight" || k === "d") {
        e.preventDefault();
        turn(1);
      } else if (k === "Escape" || k === "Backspace") {
        back();
      } else if (k === "c" || k === "5") {
        // "5" is the classic MAME coin key.
        insertCoin();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [start, move, turn, back, insertCoin]);

  useEffect(
    () => () => {
      clearTimeout(idleRef.current);
      clearTimeout(loadRef.current);
    },
    [],
  );

  const current = ATTRACT[scene];
  const project = projects[cursor];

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
            onClick={() => phase === "attract" && start()}
          >
            <div className="crt-content">
              <PixelStars warp={(glitch && phase === "attract") || phase === "loading"} />
              {phase === "attract" && current === "title" && <TitleScene credits={credits} />}
              {phase === "attract" && current === "library" && <LibraryScene />}
              {phase === "attract" && current === "fame" && <HallOfFameScene />}
              {phase === "attract" && current === "power" && <PowerUpsScene />}
              {phase === "select" && <SelectScene cursor={cursor} onPick={load} />}
              {phase === "loading" && <LoadingScene p={project} />}
              {phase === "game" && <GameScene p={project} index={cursor} page={page} />}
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
          <div className="dpad">
            <button type="button" className="arrow up" aria-label="Up" onClick={() => move(-1)}>
              ▲
            </button>
            <button type="button" className="arrow left" aria-label="Left" onClick={() => turn(-1)}>
              ◀
            </button>
            <button type="button" className="arrow right" aria-label="Right" onClick={() => turn(1)}>
              ▶
            </button>
            <button type="button" className="arrow down" aria-label="Down" onClick={() => move(1)}>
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
              <span className="btn-label">{phase === "game" && primaryLink(project) ? "PLAY" : "START"}</span>
            </button>
            <button
              type="button"
              className={`arcade-btn btn-select${pressed === "select" ? " down" : ""}`}
              onClick={back}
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
