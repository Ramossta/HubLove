import { useEffect, useRef } from 'react';
import styles from './Frase.module.css';

const FONT = '"Cormorant Garamond", Georgia, "Times New Roman", serif';
const GW = 0.06; // janela de crescimento de cada traço
const PAL = ['#ffc8dc', '#ffd9e8', '#ffb3d0', '#ffe3ee', '#ff9fc4'];
const PAL_W = [0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 4];
const rnd = (a, b) => a + Math.random() * (b - a);

export default function Frase({
  phrase = '"Eu posso fazer você se sentir bem. Posso fazer mais do que isso. Posso fazer tudo por você. Você nem precisa admitir para si mesma que me ama, Bee. Deus sabe que eu te amo o suficiente por nós dois."',
  duration = 18000, // tempo da escrita, em ms
}) {
  const rootRef = useRef(null);
  const mainRef = useRef(null);
  const glowRef = useRef(null);
  const haloRef = useRef(null);
  const engineRef = useRef(null);
  const ptrRef = useRef({ x: -9999, y: -9999 }); // em px de CSS, relativo ao canvas

  useEffect(() => {
    const root = rootRef.current;
    const cv = mainRef.current;
    const ctx = cv.getContext('2d');
    const gl = glowRef.current;
    const gx = gl.getContext('2d');
    const halo = haloRef.current;
    const mask = document.createElement('canvas');
    const mx = mask.getContext('2d', { willReadFrequently: true });
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let dpr = 1, W = 0, H = 0, u = 1, R2 = 1;
    let state = { buckets: [], edge: [] };
    let specks = [];
    let t0 = 0, last = 0, lit = false;
    let litTimer = 0, resizeTimer = 0, raf = 0;
    let cancelled = false;

    const wrap = (words, max) => {
      const lines = [];
      let cur = '';
      words.forEach((w) => {
        const t = cur ? `${cur} ${w}` : w;
        if (cur && mx.measureText(t).width > max) {
          lines.push(cur);
          cur = w;
        } else cur = t;
      });
      if (cur) lines.push(cur);
      return lines;
    };

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.width = gl.width = mask.width = Math.round(root.clientWidth * dpr);
      H = cv.height = gl.height = mask.height = Math.round(root.clientHeight * dpr);
      if (!W || !H) return;

      let fs = Math.min(W * 0.085, H * 0.1, 150 * dpr);
      let lines, lh, font;
      for (;;) {
        font = `italic 500 ${fs}px ${FONT}`;
        mx.font = font;
        lines = wrap(phrase.split(' '), W * 0.82);
        lh = fs * 1.25;
        if (lines.length * lh <= H * 0.6 || fs < 18 * dpr) break;
        fs *= 0.92;
      }
      u = fs / 100;
      R2 = (fs * 0.9) ** 2;

      const n = lines.length;
      const cy = H * 0.48;
      let maxW = 0;
      lines.forEach((l) => {
        maxW = Math.max(maxW, mx.measureText(l).width);
      });
      const left = W / 2 - maxW / 2;
      const right = W / 2 + maxW / 2;
      const top = cy - (n * lh) / 2;

      const paint = (c, stroke) => {
        c.font = font;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        lines.forEach((l, i) => {
          const y = cy + (i - (n - 1) / 2) * lh;
          if (stroke) c.strokeText(l, W / 2, y);
          c.fillText(l, W / 2, y);
        });
      };

      /* máscara para amostrar os pixels do texto */
      mx.fillStyle = '#fff';
      paint(mx, false);
      const pad = fs * 0.3;
      const bx = Math.max(0, Math.floor(left - pad));
      const by = Math.max(0, Math.floor(top - pad));
      const bw = Math.min(W - bx, Math.ceil(maxW + pad * 2));
      const bh = Math.min(H - by, Math.ceil(n * lh + pad * 2));
      const d = mx.getImageData(bx, by, bw, bh).data;
      const solid = (x, y) => x >= 0 && y >= 0 && x < bw && y < bh && d[(y * bw + x) * 4 + 3] > 70;

      let hit = 0;
      for (let i = 0; i < 3000; i++) {
        if (solid((Math.random() * bw) | 0, (Math.random() * bh) | 0)) hit++;
      }
      const area = (hit / 3000) * bw * bh;
      const N = Math.max(3000, Math.min(20000, area / (2 * dpr * dpr)) | 0);
      const E = (N * 0.3) | 0;

      const rank = (px, py) => {
        const li = Math.min(n - 1, Math.max(0, Math.floor((py - top) / lh)));
        return (li + Math.min(1, Math.max(0, (px - left) / (right - left)))) / n;
      };

      const pts = [];
      const edge = [];
      let tries = 0;
      while (pts.length < N && tries < N * 10) {
        tries++;
        const x = (Math.random() * bw) | 0;
        const y = (Math.random() * bh) | 0;
        if (!solid(x, y)) continue;
        const px = x + bx;
        const py = y + by;
        pts.push({
          x: px,
          y: py,
          c: PAL_W[(Math.random() * PAL_W.length) | 0],
          a0: Math.sin((px * 0.021) / u) * 1.4 + Math.cos((py * 0.017) / u) * 1.4 + rnd(-0.5, 0.5),
          len: rnd(1.6, 3.6) * u,
          ph: rnd(0, 6.28),
          rank: rank(px, py),
        });
      }

      tries = 0;
      const R = Math.max(3, Math.round(fs * 0.03));
      while (edge.length < E && tries < E * 40) {
        tries++;
        const x = (Math.random() * bw) | 0;
        const y = (Math.random() * bh) | 0;
        if (!solid(x, y)) continue;
        let vx = 0;
        let vy = 0;
        for (let a = 0; a < 8; a++) {
          const dx = Math.round(Math.cos(a * 0.785) * R);
          const dy = Math.round(Math.sin(a * 0.785) * R);
          if (!solid(x + dx, y + dy)) {
            vx += dx;
            vy += dy;
          }
        }
        if (!vx && !vy) continue;
        const qx = x + bx;
        const qy = y + by;
        edge.push({
          x: qx,
          y: qy,
          a0: Math.atan2(vy, vx),
          len: rnd(2.5, 6.5) * u,
          ph: rnd(0, 6.28),
          rank: rank(qx, qy),
        });
      }

      const byRank = (p, q) => p.rank - q.rank;
      pts.sort(byRank);
      edge.sort(byRank);
      const buckets = PAL.map((style) => ({ style, list: [] }));
      pts.forEach((p) => buckets[p.c].list.push(p));
      state = { buckets, edge };

      /* brilho: texto azul claro, desfocado por CSS (desenhado uma única vez) */
      gx.clearRect(0, 0, W, H);
      gx.fillStyle = gx.strokeStyle = '#8edbff';
      gx.lineJoin = 'round';
      gx.lineWidth = fs * 0.05;
      paint(gx, true);
      gl.style.filter = `blur(${Math.max(8, (fs / dpr) * 0.14)}px)`;

      /* halo largo atrás do texto */
      const hw = (maxW * 1.4) / dpr;
      const hh = Math.max(n * lh * 2.4, fs * 3) / dpr;
      halo.style.width = `${hw}px`;
      halo.style.height = `${hh}px`;
      halo.style.left = `${W / 2 / dpr - hw / 2}px`;
      halo.style.top = `${cy / dpr - hh / 2}px`;

      /* partículas de poeira */
      specks = [];
      const count = Math.min(90, 30 + ((W * H) / (dpr * dpr) / 18000 | 0));
      for (let i = 0; i < count; i++) {
        specks.push({
          x: rnd(0, W),
          y: rnd(0, H),
          r: rnd(0.6, 1.8) * dpr,
          vy: rnd(0.008, 0.03) * dpr,
          ph: rnd(0, 6.28),
        });
      }
    };

    const frame = (now) => {
      if (cancelled) return;
      const dt = Math.min(50, now - (last || now));
      last = now;
      if (!t0) t0 = now;
      const p = reduce ? 1 : Math.min(1, (now - t0) / duration);
      const vis = p * (1 + GW);
      const sp = reduce ? 0 : 1;

      if (p >= 1 && !lit) {
        lit = true;
        litTimer = window.setTimeout(() => root.classList.add(styles.lit), reduce ? 0 : 600);
      }

      if (W && H) {
        if (reduce) {
          ctx.clearRect(0, 0, W, H);
        } else {
          ctx.globalCompositeOperation = 'destination-out';
          ctx.fillStyle = 'rgba(0,0,0,.28)';
          ctx.fillRect(0, 0, W, H);
          ctx.globalCompositeOperation = 'source-over';
        }

        const ptrX = ptrRef.current.x * dpr;
        const ptrY = ptrRef.current.y * dpr;

        for (let i = 0; i < specks.length; i++) {
          const q = specks[i];
          q.y -= q.vy * dt;
          if (q.y < -4) q.y = H + 4;
          ctx.fillStyle = `rgba(255,205,228,${0.12 + 0.16 * Math.sin(now * 0.0012 + q.ph) * sp})`;
          ctx.fillRect(q.x, q.y, q.r, q.r);
        }

        ctx.lineWidth = Math.max(dpr * 1.1, 1.2 * u);
        ctx.lineCap = 'round';
        for (let i = 0; i < state.buckets.length; i++) {
          const b = state.buckets[i];
          ctx.strokeStyle = b.style;
          ctx.beginPath();
          for (let j = 0; j < b.list.length; j++) {
            const q = b.list[j];
            if (q.rank > vis) break;
            const g = Math.min(1, (vis - q.rank) / GW);
            let ang = q.a0 + Math.sin(now * 0.0016 + q.ph) * 0.55 * sp;
            const dx = q.x - ptrX;
            const dy = q.y - ptrY;
            const d2 = dx * dx + dy * dy;
            let e = q.len * g;
            if (d2 < R2) {
              const k = 1 - d2 / R2;
              ang += k * 2.6;
              e *= 1 + k * 0.8;
            }
            ctx.moveTo(q.x, q.y);
            ctx.lineTo(q.x + Math.cos(ang) * e, q.y + Math.sin(ang) * e);
          }
          ctx.stroke();
        }

        ctx.strokeStyle = 'rgba(255,228,240,.55)';
        ctx.lineWidth = Math.max(dpr * 0.8, 0.8 * u);
        ctx.beginPath();
        for (let j = 0; j < state.edge.length; j++) {
          const q = state.edge[j];
          if (q.rank > vis) break;
          const g = Math.min(1, (vis - q.rank) / GW);
          let ang = q.a0 + Math.sin(now * 0.003 + q.ph) * 0.5 * sp;
          let e = q.len * (0.65 + 0.35 * Math.sin(now * 0.004 + q.ph * 2) * sp + 0.35) * g;
          const dx = q.x - ptrX;
          const dy = q.y - ptrY;
          const d2 = dx * dx + dy * dy;
          if (d2 < R2) {
            const k = 1 - d2 / R2;
            ang += k * 2.2;
            e *= 1 + k * 0.6;
          }
          ctx.moveTo(q.x, q.y);
          ctx.lineTo(q.x + Math.cos(ang) * e, q.y + Math.sin(ang) * e);
        }
        ctx.stroke();
      }

      raf = requestAnimationFrame(frame);
    };

    engineRef.current = {
      replay() {
        clearTimeout(litTimer);
        lit = false;
        t0 = 0;
        root.classList.remove(styles.lit);
        ctx.clearRect(0, 0, W, H);
      },
    };

    let observer;
    const start = () => {
      if (cancelled) return;
      build();
      raf = requestAnimationFrame(frame);
      let first = true;
      observer = new ResizeObserver(() => {
        if (first) {
          first = false;
          return;
        }
        clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(build, 200);
      });
      observer.observe(root);
    };

    const fontReady = document.fonts?.load
      ? document.fonts.load(`italic 500 40px ${FONT}`, 'ãçé')
      : Promise.resolve();
    Promise.race([fontReady, new Promise((r) => setTimeout(r, 1800))])
      .catch(() => {})
      .then(start);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(litTimer);
      clearTimeout(resizeTimer);
      observer?.disconnect();
      root.classList.remove(styles.lit);
      engineRef.current = null;
    };
  }, [phrase, duration]);

  const setPtr = (ev) => {
    const r = mainRef.current.getBoundingClientRect();
    ptrRef.current.x = ev.clientX - r.left;
    ptrRef.current.y = ev.clientY - r.top;
  };

  const resetPtr = () => {
    ptrRef.current.x = -9999;
    ptrRef.current.y = -9999;
  };

  return (
    <div ref={rootRef} className={styles.root}>
      <h1 className={styles.sr}>{phrase}</h1>
      <div ref={haloRef} className={styles.halo} />
      <canvas ref={glowRef} className={`${styles.layer} ${styles.glow}`} aria-hidden="true" />
      <canvas
        ref={mainRef}
        className={`${styles.layer} ${styles.main}`}
        aria-hidden="true"
        onPointerMove={setPtr}
        onPointerDown={setPtr}
        onPointerLeave={resetPtr}
      />
      <button type="button" className={styles.replay} onClick={() => engineRef.current?.replay()}>
        ↻ rever
      </button>
    </div>
  );
}