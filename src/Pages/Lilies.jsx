import { useEffect, useRef } from 'react';
import styles from './Lilies.module.css';

const W = 720;
const H = 840;
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- 1. Desenha os lírios (imagem de origem) ---------- */
function petal(c, len, wid, tilt) {
  c.save();
  c.rotate(tilt);
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(wid * 0.7, -len * 0.2, wid * 1.15, -len * 0.72, 0, -len);
  c.bezierCurveTo(-wid * 1.15, -len * 0.72, -wid * 0.7, -len * 0.2, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, -len);
  g.addColorStop(0, '#d8d23a');
  g.addColorStop(0.22, '#e8386a');
  g.addColorStop(0.7, '#e0155a');
  g.addColorStop(1, '#b40a44');
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 2.5;
  c.strokeStyle = 'rgba(120,5,40,.55)';
  c.stroke();
  c.clip();
  c.strokeStyle = 'rgba(255,214,60,.85)';
  c.lineWidth = len * 0.07;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(0, -len * 0.04);
  c.lineTo(0, -len * 0.6);
  c.stroke();
  for (let i = 0; i < 16; i++) {
    c.fillStyle = 'rgba(120,6,40,.55)';
    c.beginPath();
    c.arc(rnd(-wid * 0.28, wid * 0.28), -rnd(len * 0.1, len * 0.55), rnd(2, 4.5), 0, 7);
    c.fill();
  }
  c.restore();
}

function flower(c, x, y, s, rot, squash) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(1, squash);
  for (let k = 0; k < 6; k++) {
    c.save();
    c.rotate((k * Math.PI) / 3 + (k % 2 ? 0.3 : 0) + rnd(-0.08, 0.08));
    const big = k % 2 === 0;
    petal(c, s * (big ? 1 : 0.9), s * (big ? 0.34 : 0.3), big ? rnd(-0.12, 0.12) : rnd(-0.2, 0.2));
    c.restore();
  }
  for (let j = 0; j < 6; j++) {
    const a = (j * Math.PI) / 3 + rnd(-0.3, 0.3);
    const l = s * rnd(0.42, 0.58);
    const ex = Math.cos(a) * l;
    const ey = Math.sin(a) * l;
    c.strokeStyle = '#b6c23c';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(ex * 0.4 + rnd(-8, 8), ey * 0.4, ex, ey);
    c.stroke();
    c.fillStyle = '#f08a1c';
    c.beginPath();
    c.ellipse(ex, ey, s * 0.045, s * 0.02, a, 0, 7);
    c.fill();
  }
  c.restore();
}

function drawLilies(c) {
  c.clearRect(0, 0, W, H);
  c.lineCap = 'round';
  c.strokeStyle = '#4c8a35';
  c.lineWidth = 11;
  [[250, 270], [450, 430], [230, 570], [520, 175]].forEach(([px, py]) => {
    c.beginPath();
    c.moveTo(360, H - 10);
    c.bezierCurveTo(360, H - 200, px + rnd(-20, 20), py + 260, px, py);
    c.stroke();
  });
  c.save();
  c.translate(520, 175);
  c.rotate(0.45);
  const bg = c.createLinearGradient(0, 40, 0, -60);
  bg.addColorStop(0, '#9db83a');
  bg.addColorStop(1, '#d9e65a');
  c.fillStyle = bg;
  c.beginPath();
  c.ellipse(0, -10, 26, 62, 0, 0, 7);
  c.fill();
  c.restore();
  flower(c, 230, 575, 165, 0.3, 0.85);
  flower(c, 250, 270, 175, -0.2, 0.9);
  flower(c, 445, 435, 215, 0.5, 0.88);
}

function drawImageFile(c, img) {
  c.clearRect(0, 0, W, H);
  const r = Math.min(W / img.width, H / img.height);
  const w = img.width * r;
  const h = img.height * r;
  c.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
}

/* ---------- 2. Amostra pixels: pontos coloridos + pelos de borda ---------- */
function solid(d, x, y) {
  if (x < 0 || y < 0 || x >= W || y >= H) return false;
  const i = (y * W + x) * 4;
  return d[i + 3] > 60 && d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1 > 26;
}

function sample(c) {
  const d = c.getImageData(0, 0, W, H).data;
  const map = {};
  const pts = [];
  const edge = [];
  let tries = 0;

  while (pts.length < 9000 && tries < 90000) {
    tries++;
    const x = (Math.random() * W) | 0;
    const y = (Math.random() * H) | 0;
    if (!solid(d, x, y)) continue;
    const i = (y * W + x) * 4;
    pts.push({
      x, y, r: d[i], g: d[i + 1], b: d[i + 2],
      a0: Math.sin(x * 0.021) * 1.4 + Math.cos(y * 0.017) * 1.4 + rnd(-0.5, 0.5),
      len: rnd(4, 9),
      ph: rnd(0, 6.28),
    });
  }

  tries = 0;
  while (edge.length < 3200 && tries < 260000) {
    tries++;
    const x = (Math.random() * W) | 0;
    const y = (Math.random() * H) | 0;
    if (!solid(d, x, y)) continue;
    let vx = 0;
    let vy = 0;
    const R = 5;
    for (let a = 0; a < 8; a++) {
      const dx = Math.round(Math.cos(a * 0.785) * R);
      const dy = Math.round(Math.sin(a * 0.785) * R);
      if (!solid(d, x + dx, y + dy)) {
        vx += dx;
        vy += dy;
      }
    }
    if (!vx && !vy) continue;
    edge.push({ x, y, a0: Math.atan2(vy, vx), len: rnd(8, 22), ph: rnd(0, 6.28) });
  }

  pts.sort((p, q) => q.y - p.y);
  edge.sort((p, q) => q.y - p.y);

  pts.forEach((p, idx) => {
    p.rank = idx / pts.length;
    const key = `${p.r >> 5}-${p.g >> 5}-${p.b >> 5}`;
    const b = map[key] || (map[key] = { r: 0, g: 0, b: 0, n: 0, list: [] });
    b.r += p.r;
    b.g += p.g;
    b.b += p.b;
    b.n++;
    b.list.push(p);
  });
  edge.forEach((p, idx) => {
    p.rank = idx / edge.length;
  });

  const buckets = Object.values(map).map((b) => ({
    ...b,
    style: `rgb(${(b.r / b.n) | 0},${(b.g / b.n) | 0},${(b.b / b.n) | 0})`,
  }));

  return { buckets, edge };
}

/* ---------- Componente ---------- */
export default function Lilies() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const ptrRef = useRef({ x: -999, y: -999 });

  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv.getContext('2d');
    const src = document.createElement('canvas');
    src.width = W;
    src.height = H;
    const sx = src.getContext('2d', { willReadFrequently: true });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const GROW = reduce ? 1 : 3200;

    let state = { buckets: [], edge: [] };
    let t0 = 0;
    let raf = 0;
    let cancelled = false;

    const clear = () => {
      t0 = 0;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
    };

    const frame = (now) => {
      if (cancelled) return;
      if (!t0) t0 = now;
      const vis = Math.min(1, (now - t0) / GROW);
      const ptr = ptrRef.current;
      const sp = reduce ? 0 : 1;
      const { buckets, edge } = state;

      ctx.fillStyle = `rgba(0,0,0,${reduce ? 1 : 0.32})`;
      ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';

      for (let i = 0; i < buckets.length; i++) {
        const b = buckets[i];
        ctx.strokeStyle = b.style;
        ctx.beginPath();
        for (let j = 0; j < b.list.length; j++) {
          const p = b.list[j];
          if (p.rank > vis) break;
          let ang = p.a0 + Math.sin(now * 0.0016 + p.ph) * 0.55 * sp;
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 9000) ang += (1 - d2 / 9000) * 2.6;
          const e = p.len * (1 + (d2 < 9000 ? 0.8 : 0));
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + Math.cos(ang) * e, p.y + Math.sin(ang) * e);
        }
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(255,250,245,.62)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let j = 0; j < edge.length; j++) {
        const p = edge[j];
        if (p.rank > vis) break;
        let ang = p.a0 + Math.sin(now * 0.003 + p.ph) * 0.5 * sp;
        let e = p.len * (0.65 + 0.35 * Math.sin(now * 0.004 + p.ph * 2) * sp + 0.35);
        const dx = p.x - ptr.x;
        const dy = p.y - ptr.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 9000) {
          ang += (1 - d2 / 9000) * 2.2;
          e *= 1.6;
        }
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + Math.cos(ang) * e, p.y + Math.sin(ang) * e);
      }
      ctx.stroke();

      raf = requestAnimationFrame(frame);
    };

    engineRef.current = {
      regenerate() {
        clear();
        drawLilies(sx);
        state = sample(sx);
      },
      loadImage(file) {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
          drawImageFile(sx, img);
          URL.revokeObjectURL(url);
          state = sample(sx);
          clear();
        };
        img.src = url;
      },
    };

    clear();
    drawLilies(sx);
    state = sample(sx);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      engineRef.current = null;
    };
  }, []);

  const setPtr = (ev) => {
    const r = canvasRef.current.getBoundingClientRect();
    ptrRef.current.x = ((ev.clientX - r.left) / r.width) * W;
    ptrRef.current.y = ((ev.clientY - r.top) / r.height) * H;
  };

  const resetPtr = () => {
    ptrRef.current.x = -999;
    ptrRef.current.y = -999;
  };

  const onFile = (ev) => {
    const file = ev.target.files?.[0];
    if (file) engineRef.current?.loadImage(file);
    ev.target.value = '';
  };

  return (
    <section className={styles.root}>
      <h1 className={styles.title}>"Lírios para o meu delirio"</h1>
      <p className={styles.hint}>Passe o dedo ou o mouse sobre as flores para bagunçar os fios.</p>

      <div className={styles.stage}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          width={W}
          height={H}
          aria-label="Buquê de lírios animado feito de pequenos traços"
          onPointerMove={setPtr}
          onPointerDown={setPtr}
          onPointerLeave={resetPtr}
        />
      </div>

      <div className={styles.row}>
        <button type="button" className={styles.button} onClick={() => engineRef.current?.regenerate()}>
          Florescer de novo
        </button>
        <label className={styles.button}>
          Usar minha imagem
          <input type="file" accept="image/*" className={styles.fileInput} onChange={onFile} />
        </label>
      </div>
<br />
      <small className={styles.note}>
        "Tudo feito com muito carinho para você mb"
      </small>
    </section>
  );
}