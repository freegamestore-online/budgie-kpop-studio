import { type C2, heart, lin, puff } from "./kit.ts";

/** Kiwi, the budgie who manages your company: round, pastel and always in headphones. */
export function budgie(x: C2, cx: number, cy: number, r: number, t: number, sad = false) {
  x.save();
  x.translate(cx, cy + Math.sin(t * 2.2) * r * 0.02);
  x.scale(r / 100, r / 100);
  puff(x, 0, 124, 74, 10, "#5a3a78", 0.28);
  const path = (d: string, fill: string | CanvasGradient) => {
    x.fillStyle = fill;
    x.fill(new Path2D(d));
  };
  const oval = (px: number, py: number, rx: number, ry: number, fill: string | CanvasGradient, a = 0) => {
    x.fillStyle = fill;
    x.beginPath();
    x.ellipse(px, py, rx, ry, a, 0, 7);
    x.fill();
  };
  // Tail and feet
  path("M34 84 C64 92 84 112 92 134 C70 134 40 126 20 108Z", lin(x, 30, 84, 88, 134, [[0, "#8fcdf0"], [1, "#b7a3ec"]]));
  for (const k of [-24, 24]) for (const d of [-9, 0, 9]) oval(k + d, 118 - Math.abs(d) * 0.2, 6, 9, "#ffb48f");
  // Body like an egg, mint below and butter yellow above
  const egg = "M0 -100 C50 -100 78 -64 82 -16 C94 44 70 116 0 116 C-70 116 -94 44 -82 -16 C-78 -64 -50 -100 0 -100Z";
  path(egg, lin(x, 0, 0, 0, 116, [[0, "#a9ecd4"], [1, "#7fd3cf"]]));
  x.save();
  x.clip(new Path2D(egg));
  path("M-110 -110 H110 V12 C98 30 78 30 66 14 C54 32 34 32 22 16 C10 32 -10 32 -22 16 C-34 32 -54 32 -66 14 C-78 30 -98 30 -110 12Z", lin(x, 0, -100, 0, 24, [[0, "#fff3a8"], [1, "#ffe07c"]]));
  puff(x, -26, -78, 40, 24, "#ffffff", 0.75);
  puff(x, 0, 74, 52, 40, "#e2fff4", 0.75);
  puff(x, 78, 60, 36, 70, "#5fb0bd", 0.35);
  x.restore();
  // Feather tuft
  for (const [a, w] of [[-0.42, 8], [0.42, 8], [0, 9.5]] as const) {
    x.save();
    x.translate(0, -96);
    x.rotate(a);
    oval(0, -13, w, 19, "#ffe88f");
    x.restore();
  }
  // Little wings
  const flap = Math.sin(t * 2.2) * 0.08;
  for (const k of [-1, 1]) {
    x.save();
    x.scale(k, 1);
    x.translate(78, 14);
    x.rotate(-0.28 + flap);
    path("M0 -8 C24 4 26 46 4 66 C-18 54 -20 10 0 -8Z", lin(x, 0, 0, 0, 66, [[0, "#86d9cf"], [1, "#74b8e2"]]));
    x.strokeStyle = "rgba(255,255,255,0.8)";
    x.lineWidth = 3;
    x.lineCap = "round";
    for (const i of [0, 1]) {
      x.beginPath();
      x.arc(3, 20 + i * 17, 8 - i, 0.3, 2.6);
      x.stroke();
    }
    x.restore();
  }
  // Heart on the tummy
  x.fillStyle = "#ff9cc6";
  heart(x, 0, 64, 17);
  oval(-6, 57, 4, 3, "rgba(255,255,255,0.8)", -0.5);
  // Face: big shiny eyes, pink cheeks, a tiny beak
  const shut = t % 3.6 > 3.46;
  for (const k of [-1, 1]) {
    puff(x, k * 56, -20, 17, 12, "#ff8fb8", 0.95);
    if (shut) {
      x.strokeStyle = "#4b2e52";
      x.lineWidth = 5;
      x.lineCap = "round";
      x.beginPath();
      x.arc(k * 35, -46, 13, 0.3, 2.84);
      x.stroke();
    } else {
      oval(k * 35, -43, 16.5, 20, "#43264d");
      oval(k * 35, -34, 11, 9.5, "#8a5fae");
      oval(k * 35 - 5.5, -51, 6.6, 7.6, "#ffffff");
      oval(k * 35 + 6, -35, 3.2, 3.6, "#ffffff");
    }
    if (sad) {
      x.strokeStyle = "#b08a4a";
      x.lineWidth = 4.5;
      x.lineCap = "round";
      x.beginPath();
      x.moveTo(k * 24, -74);
      x.lineTo(k * 44, -68);
      x.stroke();
    }
  }
  if (sad) path("M50 -20 C58 -8 58 0 50 0 C42 0 42 -8 50 -20Z", "#9fd8ff");
  path("M-11 -28 C-8 -37 8 -37 11 -28 C10 -16 4 -10 0 -8 C-4 -10 -10 -16 -11 -28Z", lin(x, 0, -36, 0, -8, [[0, "#ffc59a"], [1, "#ff9d7a"]]));
  // Producer's headphones, with hearts
  x.strokeStyle = "#ff9cc6";
  x.lineWidth = 11;
  x.lineCap = "round";
  x.beginPath();
  x.ellipse(0, -34, 86, 76, 0, Math.PI * 1.04, Math.PI * 1.96);
  x.stroke();
  x.strokeStyle = "rgba(255,255,255,0.65)";
  x.lineWidth = 3;
  x.beginPath();
  x.ellipse(0, -35, 87, 78, 0, Math.PI * 1.15, Math.PI * 1.45);
  x.stroke();
  for (const k of [-1, 1]) {
    oval(k * 84, -30, 17, 25, lin(x, 0, -56, 0, -4, [[0, "#ffc1dd"], [1, "#f57fb2"]]));
    x.fillStyle = "#ffffff";
    heart(x, k * 87, -30, 8);
  }
  x.restore();
}
