"use client";

import { useEffect, useRef } from "react";

/**
 * Low-res pixel starfield for the CRT. Rendered at a tiny internal
 * resolution and upscaled with `image-rendering: pixelated`, so every star is
 * a chunky square pixel like real 80s hardware. `warp` speeds it up (used
 * when the player presses START).
 */
export function PixelStars({ warp = false }: { warp?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const warpRef = useRef(warp);
  warpRef.current = warp;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const W = 160;
    const H = 120;
    canvas.width = W;
    canvas.height = H;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const palette = ["#ffffff", "#7df9ff", "#ff5edb", "#ffe66d"];
    const stars = Array.from({ length: 70 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      z: Math.random(),
      c: palette[Math.floor(Math.random() * palette.length)],
    }));

    let raf = 0;
    let t = 0;
    function frame() {
      t++;
      ctx!.fillStyle = "#05030f";
      ctx!.fillRect(0, 0, W, H);
      const speed = reduce ? 0 : warpRef.current ? 3.5 : 0.25;
      for (const s of stars) {
        s.y += speed * (0.3 + s.z);
        if (s.y >= H) {
          s.y = 0;
          s.x = Math.random() * W;
        }
        // Twinkle: dim some stars on alternating frames.
        const on = s.z > 0.35 || (t + Math.floor(s.x)) % 40 > 6;
        if (!on) continue;
        ctx!.fillStyle = s.z > 0.7 ? s.c : "#6b6b9a";
        const len = warpRef.current && !reduce ? 1 + Math.floor(s.z * 4) : 1;
        ctx!.fillRect(Math.floor(s.x), Math.floor(s.y), 1, len);
      }
      raf = requestAnimationFrame(frame);
    }
    frame();
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} className="pixel-stars" aria-hidden />;
}
