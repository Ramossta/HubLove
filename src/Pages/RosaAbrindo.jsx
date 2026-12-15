import { useLayoutEffect, useRef, useState } from "react";
import styles from "./RosaAbrindo.module.css";

// Troque o título e o texto abaixo pelos seus
const TITULO = "Você é a minha flor favorita";
const MENSAGEM = "Cada segundo ao seu lado seu torna mágico.";
const DECLARACAO = "Eu te amo meu amor🫶🏼";

const DUR_PADRAO = 12000; // duração da abertura em ms: maior = mais devagar

/* ---------- geometria (viewBox 0 0 360 440) ---------- */

const RAD = Math.PI / 180;
const CX = 180; // centro da flor
const CY = 176;
const BX = 180; // receptáculo: onde a flor encontra a haste
const BY = 236;
const BOTAO = BY - CY; // quanto a flor "desce" quando está fechada, formando o botão

// anéis de pétalas, de fora para dentro
// n: quantidade | R: raio aberta | RF: raio fechada (botão) | al: meia abertura, em graus
// off: giro inicial | delay: quando o anel começa a abrir (0 a 1) | onda: ondulação da borda
const ANEIS = [
  {
    n: 5, R: 160, RF: 115, al: 40, off: 0, delay: 0.0, onda: 0.07,
    cores: ["#7a0d2e", "#b3204e", "#d9466f", "#f49ab4"],
  },
  {
    n: 5, R: 138, RF: 99, al: 40, off: 36, delay: 0.1, onda: 0.06,
    cores: ["#6e0a29", "#a81c48", "#d13f69", "#f08fae"],
  },
  {
    n: 5, R: 112, RF: 81, al: 42, off: 14, delay: 0.2, onda: 0.055,
    cores: ["#64082a", "#9a1845", "#c63a63", "#ea7ea0"],
  },
  {
    n: 4, R: 84, RF: 60, al: 46, off: 40, delay: 0.3, onda: 0.05,
    cores: ["#5a0624", "#8c1440", "#b83259", "#e0708f"],
  },
  {
    n: 3, R: 56, RF: 40, al: 50, off: 20, delay: 0.4, onda: 0.04,
    cores: ["#4e0520", "#7d1039", "#a82d52", "#d45f7f"],
  },
];

/* ---------- funções pequenas ---------- */

const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ease = (x) => x * x * x * (x * (x * 6 - 15) + 10);

// número pseudo-aleatório fixo: a rosa sai igual em toda renderização
const aleatorio = (n) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

// diferença entre dois ângulos, sempre entre -180 e 180 graus
const diferencaAngular = (graus) => ((((graus % 360) + 540) % 360) - 180);

/* ---------- pétalas, sépalas e partículas (calculadas uma vez) ---------- */

const PETALAS = [];
ANEIS.forEach((anel, r) => {
  const passo = 360 / anel.n;
  for (let k = 0; k < anel.n; k++) {
    const desloc = diferencaAngular(anel.off + k * passo + 90);
    const sorte = aleatorio(r * 10 + k + 1);
    const escala = 0.94 + 0.12 * sorte;
    PETALAS.push({
      anel: r,
      thO: -90 + desloc, // direção quando a rosa está aberta
      thC: -90 + desloc * 0.08, // direção no botão: quase para cima
      R: anel.R * escala,
      RF: anel.RF * escala,
      al: anel.al * (0.9 + 0.2 * (1 - sorte)),
      alC: anel.al * 0.25, // no botão, cada pétala é bem estreita
      onda: anel.onda,
      ini: anel.delay + k * 0.035, // abrem em sequência, como uma espiral
      dur: 0.45,
      ph: r * 1.7 + k * 0.9,
    });
  }
});

// sépalas verdes: fecham o botão e depois se curvam para trás
const SEPALAS = [-1, -0.5, 0, 0.5, 1].map((s) => ({
  fechada: -90 + s * 24,
  aberta: 90 + s * 70,
}));

const PETALA_CAINDO = "M0 0C5 -3 6 -9 0 -12C-6 -9 -5 -3 0 0Z";
const PARTICULAS = Array.from({ length: 9 }, (_, i) => ({
  cor: ["#f08aa9", "#e0527f", "#f7b5c8"][i % 3],
  x: (((i * 53) % 97) / 97) * 240 - 120,
  vel: 0.00006 + ((i * 29) % 11) * 0.000006,
  o: ((i * 37) % 100) / 100,
  w: 0.8 + (i % 4) * 0.35,
  giro: 0.04 + (i % 5) * 0.02,
  tam: 0.8 + (i % 3) * 0.25,
}));

/* ---------- funções que geram o desenho (SVG) ---------- */

// contorno suave e fechado (Catmull-Rom convertido em curvas Bézier)
function caminhoSuave(pts) {
  const n = pts.length;
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + "Z";
}

// pétala em leque: parte de (ox, oy) e tem a borda superior ondulada, como a de uma rosa
function petalaPath(ox, oy, th, al, R, onda, fase) {
  const pts = [[ox, oy]];
  const passos = 10;
  for (let i = 0; i <= passos; i++) {
    const u = i / passos;
    const a = (th - al + 2 * al * u) * RAD;
    const r = R * (1 + onda * Math.sin(u * Math.PI * 4 + fase));
    pts.push([ox + r * Math.cos(a), oy + r * Math.sin(a)]);
  }
  return caminhoSuave(pts);
}

// nervura da pétala: uma curva do centro até quase a borda
function veioPath(ox, oy, th, R) {
  const a = th * RAD;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const mx = ox + ca * R * 0.5 - sa * 3;
  const my = oy + sa * R * 0.5 + ca * 3;
  const tx = ox + ca * R * 0.84;
  const ty = oy + sa * R * 0.84;
  return `M${ox.toFixed(1)} ${oy.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`;
}

// sépala: folha pontuda que sai da base (bx, by) na direção "ang"
function sepalaPath(bx, by, ang, comp, larg) {
  const a = ang * RAD;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const tx = bx + ca * comp;
  const ty = by + sa * comp;
  const mx = bx + ca * comp * 0.5;
  const my = by + sa * comp * 0.5;
  const px = -sa * larg;
  const py = ca * larg;
  return `M${bx} ${by}Q${(mx + px).toFixed(1)} ${(my + py).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}Q${(mx - px).toFixed(1)} ${(my - py).toFixed(1)} ${bx} ${by}Z`;
}

// folha serrilhada, desenhada uma vez
function folha(x0, y0, x1, y1, largura, dentes) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const comp = Math.hypot(dx, dy);
  const ux = dx / comp;
  const uy = dy / comp;
  const nx = -uy;
  const ny = ux;
  const lado = (sinal) => {
    const pts = [];
    for (let i = 0; i <= dentes * 2; i++) {
      const s = i / (dentes * 2);
      const meia = (Math.sin(Math.PI * Math.pow(s, 0.85)) * largura) / 2;
      const d = meia * (i % 2 === 0 ? 1 : 0.6) * sinal;
      pts.push([x0 + ux * comp * s + nx * d, y0 + uy * comp * s + ny * d]);
    }
    return pts;
  };
  const pts = [...lado(1), ...lado(-1).reverse()];
  return "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z";
}

// espiral do miolo, desenhada uma vez
function espiral(voltas, raioIni, raioFim, inverter) {
  const pts = [];
  const n = 60;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const a = (inverter ? -1 : 1) * u * voltas * 2 * Math.PI;
    const r = raioIni + (raioFim - raioIni) * u;
    pts.push(`${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`);
  }
  return "M" + pts.join("L");
}

// espinho pequeno na haste, apontando para fora
function espinho(x, y, lado) {
  return `M${x} ${y - 3}Q${x + lado * 5} ${y - 4} ${x + lado * 10} ${y - 7}Q${x + lado * 4} ${y + 1} ${x} ${y + 3}Z`;
}

const ESPIRAL_CLARA = espiral(2.3, 2, 25, false);
const ESPIRAL_ESCURA = espiral(2.1, 4, 21, true);
const CAULE = "M180 236C178 290 184 350 180 432";
const CAULE_LUZ = "M177.5 240C175.5 292 181.5 350 177.5 428";
const ESPINHOS = [espinho(179, 304, -1), espinho(181, 388, 1)];
const FOLHAS = [
  { d: folha(180, 342, 90, 288, 46, 5), nervura: "M180 342L96 296" },
  { d: folha(180, 374, 272, 318, 42, 5), nervura: "M180 374L266 322" },
];

/* ---------- componente ---------- */

export default function RosaAbrindo() {
  const [aberta, setAberta] = useState(false);

  const petalasRef = useRef([]);
  const veiosRef = useRef([]);
  const sepalasRef = useRef([]);
  const nucleoRef = useRef(null);
  const brilhoRef = useRef(null);
  const particulasRef = useRef([]);
  const sliderRef = useRef(null);
  const engineRef = useRef(null);

  // useLayoutEffect: a rosa já nasce desenhada, sem piscar no primeiro frame
  useLayoutEffect(() => {
    const calm =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const DUR = calm ? 1200 : DUR_PADRAO;

    const petais = petalasRef.current;
    const veios = veiosRef.current;
    const sepalas = sepalasRef.current;
    const nucleo = nucleoRef.current;
    const brilho = brilhoRef.current;
    const particulas = particulasRef.current;
    const slider = sliderRef.current;

    let t = 0;
    let target = 0;
    let running = false;
    let last = 0;
    let raf = 0;
    let timer = 0;

    function update(now) {
      const sw = calm ? 0 : 1;
      let j;

      // pétalas: cada uma sai do botão, gira e se abre até a posição final
      for (j = 0; j < PETALAS.length; j++) {
        const p = PETALAS[j];
        const e = ease(clamp((t - p.ini) / p.dur));
        const ox = CX;
        const oy = CY + BOTAO * (1 - e);
        const th =
          p.thC + (p.thO - p.thC) * e + Math.sin(now / 1800 + p.ph) * 1.2 * e * sw;
        const al = p.alC + (p.al - p.alC) * e;
        const R = p.RF + (p.R - p.RF) * e;
        const onda = p.onda * (0.5 + 0.5 * e);
        const fase = p.ph + (now / 2600) * sw;
        petais[j].setAttribute("d", petalaPath(ox, oy, th, al, R, onda, fase));
        veios[j].setAttribute("d", veioPath(ox, oy, th, R));
      }

      // sépalas: envolvem o botão e depois se curvam para trás
      const sp = ease(clamp((t - 0.05) / 0.6));
      for (j = 0; j < SEPALAS.length; j++) {
        const s = SEPALAS[j];
        const ang = s.fechada + (s.aberta - s.fechada) * sp;
        const comp = 140 - 22 * sp;
        sepalas[j].setAttribute("d", sepalaPath(BX, BY, ang, comp, 20));
      }

      // miolo em espiral: cresce conforme a rosa abre
      const en = ease(clamp((t - 0.35) / 0.65));
      nucleo.setAttribute(
        "transform",
        `translate(${CX} ${(CY + BOTAO * (1 - en)).toFixed(1)}) scale(${(0.35 + 0.65 * en).toFixed(3)})`
      );
      nucleo.setAttribute("opacity", (0.25 + 0.75 * en).toFixed(2));

      // brilho atrás da flor
      const ge = ease(clamp(t));
      const pulso = 1 + 0.04 * Math.sin(now / 1300) * ge * sw;
      brilho.setAttribute("r", ((150 + 35 * ge) * pulso).toFixed(0));
      brilho.setAttribute("opacity", (0.1 + 0.45 * ge).toFixed(2));

      // pétalas caindo depois que a rosa abre
      const po = calm ? 0 : ease(clamp((t - 0.85) / 0.15));
      for (j = 0; j < PARTICULAS.length; j++) {
        const q = PARTICULAS[j];
        const u = (now * q.vel + q.o) % 1;
        const x = CX + q.x + Math.sin((now / 900) * q.w + q.o * 9) * 20 * u;
        const y = 190 + u * 210;
        const r = (now * q.giro + q.o * 360) % 360;
        particulas[j].setAttribute(
          "transform",
          `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)}) scale(${q.tam})`
        );
        particulas[j].setAttribute(
          "opacity",
          (po * Math.sin(Math.PI * u) * 0.85).toFixed(2)
        );
      }
    }

    function label() {
      setAberta(target >= 0.5);
    }

    function frame(now) {
      const dt = Math.min(Math.max(now - last, 0), 64);
      last = now;
      if (t !== target) {
        const dir = target > t ? 1 : -1;
        t += (dir * dt) / DUR;
        if (dir > 0 ? t >= target : t <= target) t = target;
      }
      update(now);
      slider.value = Math.round(t * 1000);
      if (t === target && (calm || t === 0)) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(frame);
    }

    function kick() {
      if (!running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    function go(v) {
      target = v;
      label();
      kick();
    }

    engineRef.current = {
      toggle: () => go(target >= 0.5 ? 0 : 1),
      setFromSlider: (v) => {
        t = target = v;
        label();
        kick();
      },
    };

    if (calm) t = target = 1;
    update(performance.now());
    slider.value = Math.round(t * 1000);
    label();
    if (!calm) timer = setTimeout(() => go(1), 900);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      engineRef.current = null;
    };
  }, []);

  const alternar = () => engineRef.current?.toggle();

  const aoTeclar = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      alternar();
    }
  };

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <header className={styles.header}>
          <h1 className={styles.title}>{TITULO}</h1>
          <p className={styles.msg}>
            {MENSAGEM}
            <span className={styles.love}>{DECLARACAO}</span>
          </p>
        </header>

        <div className={styles.stage}>
          <svg
            className={styles.scene}
            viewBox="0 0 360 440"
            role="img"
            tabIndex={0}
            aria-label="Uma rosa vermelha se abrindo devagar"
            onClick={alternar}
            onKeyDown={aoTeclar}
          >
            <defs>
              <radialGradient id="rosa-halo">
                <stop offset="0" style={{ stopColor: "var(--glow)" }} stopOpacity=".9" />
                <stop offset="1" style={{ stopColor: "var(--glow)" }} stopOpacity="0" />
              </radialGradient>

              {/* cada anel tem seu degradê: escuro no centro, claro na borda */}
              {ANEIS.map((anel, i) => (
                <radialGradient
                  key={i}
                  id={`rosa-anel${i}`}
                  gradientUnits="userSpaceOnUse"
                  cx={CX}
                  cy={CY}
                  r={anel.R}
                >
                  <stop offset="0" stopColor={anel.cores[0]} />
                  <stop offset=".55" stopColor={anel.cores[1]} />
                  <stop offset=".85" stopColor={anel.cores[2]} />
                  <stop offset="1" stopColor={anel.cores[3]} />
                </radialGradient>
              ))}

              <radialGradient id="rosa-nucleo">
                <stop offset="0" stopColor="#2e0310" />
                <stop offset=".6" stopColor="#6e0e2c" />
                <stop offset="1" stopColor="#a52a55" />
              </radialGradient>

              <linearGradient id="rosa-sepala" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#86b996" />
                <stop offset="1" stopColor="#2f5e43" />
              </linearGradient>

              <linearGradient id="rosa-folha" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#8cc09c" />
                <stop offset="1" stopColor="#3f7a58" />
              </linearGradient>
            </defs>

            {/* brilho atrás da flor */}
            <circle ref={brilhoRef} cx={CX} cy={CY} r="150" fill="url(#rosa-halo)" opacity="0" />

            {/* haste, espinhos e folhas */}
            <path d={CAULE} fill="none" stroke="#3f7a58" strokeWidth="8" strokeLinecap="round" />
            <path d={CAULE_LUZ} fill="none" stroke="#86b996" strokeWidth="2" strokeLinecap="round" opacity=".5" />
            {ESPINHOS.map((d, i) => (
              <path key={i} d={d} fill="#2f5e43" />
            ))}
            {FOLHAS.map((f, i) => (
              <g key={i}>
                <path d={f.d} fill="url(#rosa-folha)" stroke="#2c5a40" strokeWidth=".8" strokeLinejoin="round" />
                <path d={f.nervura} fill="none" stroke="#2c5a40" strokeWidth="1" strokeLinecap="round" opacity=".5" />
              </g>
            ))}

            {/* chão: fica largo o bastante para encostar no rodapé */}
            <rect x="-400" y="424" width="1160" height="16" style={{ fill: "var(--ground)" }} />
            <ellipse cx={CX} cy="424" rx="26" ry="5" fill="rgba(30,60,40,.22)" />

            {/* sépalas: ficam atrás das pétalas */}
            {SEPALAS.map((_, i) => (
              <path
                key={i}
                ref={(el) => {
                  sepalasRef.current[i] = el;
                }}
                fill="url(#rosa-sepala)"
                stroke="#2c5a40"
                strokeWidth=".8"
                strokeLinejoin="round"
              />
            ))}

            {/* pétalas, do lado de fora para dentro */}
            {PETALAS.map((p, j) => (
              <g key={j}>
                <path
                  ref={(el) => {
                    petalasRef.current[j] = el;
                  }}
                  fill={`url(#rosa-anel${p.anel})`}
                  stroke="rgba(72,0,24,.45)"
                  strokeWidth="1"
                  strokeLinejoin="round"
                />
                <path
                  ref={(el) => {
                    veiosRef.current[j] = el;
                  }}
                  fill="none"
                  stroke="rgba(72,0,24,.22)"
                  strokeWidth=".8"
                  strokeLinecap="round"
                />
              </g>
            ))}

            {/* miolo em espiral */}
            <g ref={nucleoRef}>
              <circle r="30" fill="url(#rosa-nucleo)" />
              <path d={ESPIRAL_CLARA} fill="none" stroke="rgba(255,190,205,.6)" strokeWidth="1.6" strokeLinecap="round" />
              <path d={ESPIRAL_ESCURA} fill="none" stroke="rgba(40,0,16,.5)" strokeWidth="1.4" strokeLinecap="round" />
              <ellipse cx="-9" cy="-11" rx="7" ry="3.5" fill="#fff" opacity=".2" transform="rotate(-28 -9 -11)" />
            </g>

            {/* pétalas caindo */}
            {PARTICULAS.map((q, i) => (
              <path
                key={i}
                ref={(el) => {
                  particulasRef.current[i] = el;
                }}
                d={PETALA_CAINDO}
                fill={q.cor}
                opacity="0"
              />
            ))}
          </svg>
        </div>
      </main>

      <footer className={styles.footer}>
        <div className={styles.controls}>
          <button className={styles.toggle} type="button" onClick={alternar}>
            {aberta ? "Fechar a rosa" : "Abrir a rosa"}
          </button>
          <input
            ref={sliderRef}
            className={styles.slider}
            type="range"
            min="0"
            max="1000"
            defaultValue="0"
            aria-label="Quanto a rosa está aberta"
            onChange={(e) => engineRef.current?.setFromSlider(Number(e.target.value) / 1000)}
          />
        </div>
      </footer>
    </div>
  );
}