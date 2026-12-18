"use client";
import { useEffect, useRef } from "react";
export default function Globe() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!,
      c = el.getContext("2d")!;
    let frame = 0,
      x = 0,
      y = 0,
      t = 0;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const { sin, cos, PI } = Math;
    const dots: {
      r: number;
      v: number;
      b: number;
      h: number;
      bright: boolean;
    }[] = [];
    for (let i = -35; i <= 35; i++) {
      const a = (i * PI) / 72,
        n = Math.round(144 * cos(a));
      for (let j = 0; j < n; j++) {
        const b = (j * 2 * PI) / n,
          h = Math.random();
        const field =
          sin(6 * b + 4 * a + sin(a * 8)) +
          cos(9 * a - 3 * b) +
          sin(13 * b + 5 * a);
        dots.push({
          r: 207 * cos(a),
          v: 207 * sin(a),
          b,
          h,
          bright: field + h * 3 > 2.65,
        });
      }
    }
    el.onpointermove = (e) => {
      x = e.offsetX / el.clientWidth - 0.5;
      y = e.offsetY / el.clientHeight - 0.5;
    };
    function draw(ms: number) {
      if (ms - t < 32 && ms) {
        frame = requestAnimationFrame(draw);
        return;
      }
      t = ms;
      const angle = t * 0.000065 + x * 0.3;
      c.setTransform(2, 0, 0, 2, 600, 600);
      c.clearRect(-300, -300, 600, 600);
      c.rotate(-0.29 + y * 0.18);
      for (const d of dots) {
        const z = (cos(d.b + angle) * d.r) / 207;
        if (z < 0) continue;
        const w = 1 + z * 3.4;
        c.fillStyle = d.bright
          ? d.h > 0.84
            ? "#d6ff87"
            : d.h > 0.48
              ? "#a3e635"
              : "#65b427"
          : "#478341";
        c.globalAlpha =
          (d.bright ? 0.98 : 0.16 + d.h * 0.44) * (0.55 + z * 0.45);
        c.fillRect(
          sin(d.b + angle) * d.r,
          d.v,
          w,
          Math.max(1, (4.8 * d.r) / 207),
        );
      }
      c.globalAlpha = 1;
      for (let i = 0; i < 3; i++) {
        c.save();
        c.rotate([-0.22, 1.22, 0.66][i]);
        const ry = [88, 123, 195][i];
        c.beginPath();
        c.ellipse(0, 0, 283 - i * 13, ry, 0, 0, PI * 2);
        c.strokeStyle = "#a3e63560";
        c.stroke();
        for (let j = 0; j < 4; j++) {
          const u = i * 2 + j * 1.61 + (j ? t * 0.000018 : t * 0.00042);
          c.beginPath();
          c.arc((283 - i * 13) * cos(u), ry * sin(u), j ? 3 : 5, 0, 7);
          c.shadowBlur = 18;
          c.shadowColor = "#baff24";
          c.fillStyle = "#dbff8e";
          c.fill();
          c.fill();
        }
        c.restore();
      }
      if (!still) frame = requestAnimationFrame(draw);
    }
    draw(0);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <canvas aria-hidden ref={ref} width="1200" height="1200" />;
}
