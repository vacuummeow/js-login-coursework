import { useEffect, useRef } from "react";

const letters =
  "0123456789ZXYVFH<>:+=*アイウエオカキクケコサシスセソタチツテトナニホミリムワン";
const randomLetter = () => Math.floor(Math.random() * letters.length);

// Ячейка 48 × 72. Сверху обычные символы, снизу — яркие для начала потока.
function makeAlphabet() {
  const sheet = document.createElement("canvas");
  sheet.width = letters.length * 48;
  sheet.height = 144;

  const ctx = sheet.getContext("2d")!;
  ctx.font = "bold 56px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "#00ff44";
  ctx.shadowBlur = 9;
  ctx.scale(0.44, 1);

  for (let i = 0; i < letters.length; i++) {
    const x = (i * 48 + 24) / 0.44;
    const letter = letters.charAt(i);
    ctx.fillStyle = "#35ff50";
    ctx.fillText(letter, x, 36);
    ctx.fillStyle = "#caffdf";
    ctx.fillText(letter, x, 108);
  }
  return sheet;
}

type Column = {
  trail: number[];
  spacing: number;
  speed: number;
  offset: number;
  brightness: number;
};

function makeColumn(): Column {
  const length = 6 + Math.floor(Math.random() * 20);
  const trail = Array.from({ length }, randomLetter);
  const spacing = length + 8 + Math.floor(Math.random() * 28);
  return {
    trail,
    spacing,
    speed: 3 + Math.random() * 7,
    offset: Math.random() * spacing,
    brightness: 0.65 + Math.random() * 0.35,
  };
}

export default function MatrixRain() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas?.clientWidth) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const alphabet = makeAlphabet();
    const columns: Column[] = [];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let step = 0;
    let frame = 0;
    let last = 0;

    const drawColumn = (column: Column, x: number) => {
      const { trail, spacing, offset, brightness } = column;
      const row = step * 1.85;
      const end = height / row + trail.length;
      const w = step * 1.5;
      const h = step * 2.7;

      for (let head = offset; head < end; head += spacing) {
        for (const [i, letter] of trail.entries()) {
          const y = (head - i) * row;
          if (y < -row || y > height + row) continue;

          const fade = (trail.length - i) / (trail.length * 0.45);
          ctx.globalAlpha = brightness * Math.min(1, fade);
          const sx = letter * 48;
          const sy = i === 0 ? 72 : 0;
          ctx.drawImage(alphabet, sx, sy, 48, 72, x, y - 1.3 * step, w, h);
        }
      }
    };

    const draw = (seconds: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const [index, column] of columns.entries()) {
        const { trail, speed, spacing } = column;
        column.offset = (column.offset + speed * seconds) % spacing;
        if (Math.random() < seconds * 6) {
          const i = Math.floor(Math.random() * trail.length);
          trail[i] = randomLetter();
        }
        drawColumn(column, (index - 0.25) * step);
      }
    };

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      step = width < 600 ? 12 : 17;
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.scale(ratio, ratio);

      const count = Math.ceil(width / step);
      while (columns.length < count) columns.push(makeColumn());
      columns.length = count;
      draw(0);
    };

    function animate(now: number) {
      const elapsed = now - last;
      if (elapsed >= 32) {
        draw(Math.min(elapsed, 100) / 1000);
        last = now;
      }
      frame = requestAnimationFrame(animate);
    }

    function updateMotion() {
      cancelAnimationFrame(frame);
      if (!reducedMotion.matches) frame = requestAnimationFrame(animate);
    }

    resize();
    updateMotion();
    reducedMotion.addEventListener("change", updateMotion);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      reducedMotion.removeEventListener("change", updateMotion);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="login-background max-background"
      aria-hidden="true"
    />
  );
}
