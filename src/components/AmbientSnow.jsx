import React, { useEffect, useRef } from "react";
export default function AmbientSnow() {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current,
      ctx = c.getContext("2d");
    if (!ctx) return;
    let w,
      h,
      flakes = [],
      raf;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function resize() {
      w = innerWidth;
      h = innerHeight;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = Array.from(
        { length: Math.min(115, Math.max(55, Math.round((w * h) / 10500))) },
        () => ({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.5 + Math.random() * 1.5,
          v: 12 + Math.random() * 30,
          a: 0.15 + Math.random() * 0.5,
          p: Math.random() * 6.28,
        }),
      );
    }
    resize();
    addEventListener("resize", resize);
    let last = performance.now();
    function draw(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        if (!reduced) {
          f.y += f.v * dt;
          f.x += Math.sin(now * 0.0006 + f.p) * 9 * dt;
          if (f.y > h + 5) {
            f.y = -5;
            f.x = Math.random() * w;
          }
          if (f.x > w + 5) f.x = -5;
          if (f.x < -5) f.x = w + 5;
        }
        ctx.globalAlpha = f.a;
        ctx.fillStyle = "#f2f6ff";
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    }
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
    };
  }, []);
  return <canvas id="ambientSnow" ref={ref} aria-hidden="true" />;
}
