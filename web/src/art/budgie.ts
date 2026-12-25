import { type C2, light, lin, puff } from "./kit.ts";

/** Kiwi, the budgie who manages your company. */
export function budgie(x: C2, cx: number, cy: number, r: number, t: number, sad = false) {
  x.save();
  x.translate(cx, cy + Math.sin(t * 2.2) * r * 0.015);
  x.scale(r / 100, r / 100);
  puff(x, 0, 132, 70, 10, "#1a1226", 0.35);
  const path = (d: string, fill: string | CanvasGradient) => {
    x.fillStyle = fill;
    x.fill(new Path2D(d));
  };
  // Tail, feet, body
  path("M-14 70 L-34 150 L-14 142 L-2 156 L10 140 L24 148 L18 70Z", "#2b5fae");
  x.strokeStyle = "#8f8894";
  x.lineWidth = 7;
  x.lineCap = "round";
  for (const k of [-22, 22]) for (const d of [-10, 0, 10]) {
    x.beginPath();
    x.moveTo(k, 112);
    x.lineTo(k + d, 130);
    x.stroke();
  }
  path("M0 -100 C58 -100 66 -52 62 -18 C76 32 62 118 0 118 C-62 118 -76 32 -62 -18 C-66 -52 -58 -100 0 -100Z", lin(x, 0, -100, 0, 118, [[0, "#ffe169"], [0.36, "#f6e05c"], [0.46, "#7fd06a"], [1, "#3f9f58"]]));
  puff(x, -18, 30, 34, 50, "#c9f2a8", 0.55);
  puff(x, -22, -66, 26, 20, "#fffbe0", 0.7);
  // Wings with scalloped feathers
  const flap = Math.sin(t * 2.2) * 0.05;
  for (const k of [-1, 1]) {
    x.save();
    x.scale(k, 1);
    x.translate(54, -8);
    x.rotate(-0.1 + flap);
    path("M0 0 C34 14 32 74 4 108 C-14 84 -20 28 0 0Z", lin(x, 0, 0, 0, 108, [[0, "#5cb765"], [1, "#24613f"]]));
    x.strokeStyle = "rgba(255,240,150,0.75)";
    x.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      x.beginPath();
      x.arc(4, 22 + i * 19, 12 - i, 0.2, 2.7);
      x.stroke();
    }
    x.restore();
  }
  // Head stripes, cheeks and throat spots
  x.strokeStyle = "rgba(60,60,50,0.55)";
  x.lineWidth = 3;
  for (const k of [-1, 1]) for (let i = 0; i < 4; i++) {
    x.beginPath();
    x.moveTo(k * (46 + i * 3), -74 + i * 11);
    x.quadraticCurveTo(k * (36 + i * 3), -78 + i * 11, k * (30 + i * 4), -84 + i * 11);
    x.stroke();
  }
  for (const k of [-1, 1]) puff(x, k * 36, -30, 13, 10, "#5a7be0", 1);
  x.fillStyle = "#2a2430";
  for (const k of [-24, -9, 9, 24]) {
    x.beginPath();
    x.arc(k, -9 + Math.abs(k) * -0.12, 4, 0, 7);
    x.fill();
  }
  // Eyes
  const shut = t % 3.6 > 3.48;
  for (const k of [-1, 1]) {
    x.fillStyle = "#1d1822";
    x.beginPath();
    x.ellipse(k * 26, -54, 10, shut ? 1.5 : 12, 0, 0, 7);
    x.fill();
    if (!shut) {
      x.fillStyle = "#ffffff";
      x.beginPath();
      x.arc(k * 26 - 3, -59, 4, 0, 7);
      x.fill();
    }
    if (sad) {
      x.strokeStyle = "#7a6a30";
      x.lineWidth = 4;
      x.beginPath();
      x.moveTo(k * 16, -74);
      x.lineTo(k * 34, -68);
      x.stroke();
    }
  }
  puff(x, 0, -46, 12, 6, "#6f93dc", 1);
  path("M-11 -44 C-8 -52 8 -52 11 -44 C10 -30 4 -22 0 -20 C-4 -22 -10 -30 -11 -44Z", lin(x, 0, -50, 0, -20, [[0, "#ffc66a"], [1, "#d9862a"]]));
  // Producer's headphones
  x.strokeStyle = "#2a2d3c";
  x.lineWidth = 9;
  x.beginPath();
  x.arc(0, -56, 58, Math.PI * 1.06, Math.PI * 1.94);
  x.stroke();
  for (const k of [-1, 1]) {
    x.fillStyle = lin(x, 0, -76, 0, -34, [[0, light("#e8505b", 0.25)], [1, "#a82f45"]]);
    x.beginPath();
    x.roundRect(k * 60 - 11, -76, 22, 40, 10);
    x.fill();
  }
  x.restore();
}
