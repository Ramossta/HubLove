import Card from "../components/Card.jsx";
import styles from "./Inicial.module.css";
import { ArteCartao, ArteRosa, ArteLirio, ArteLivro } from "../components/Artes";
import { Link } from "react-router-dom";

/* ---------- dados da ilustração (fora do componente: calculados uma vez) ---------- */

// pólen / vaga-lumes: posição, altura inicial, atraso e duração de cada um
const MOTES = [
  { x: "14%", b: "20%", d: "0s", t: "9s" },
  { x: "27%", b: "12%", d: "2.4s", t: "11s" },
  { x: "39%", b: "24%", d: "5s", t: "8s" },
  { x: "55%", b: "14%", d: "1.2s", t: "10s" },
  { x: "66%", b: "26%", d: "3.8s", t: "9s" },
  { x: "79%", b: "16%", d: "6.4s", t: "12s" },
  { x: "88%", b: "22%", d: "4.2s", t: "10s" },
];

// camadas de pétalas da flor aberta: [ângulo, inclinação]
const CAMADAS = [
  {
    fill: "hub-ga",
    escala: "",
    petalas: [[-90, 9.9], [90, -9.9], [-60, 6.6], [60, -6.6], [-30, 3.3], [30, -3.3], [0, 0]],
  },
  {
    fill: "hub-gb",
    escala: " scale(.92 .86)",
    petalas: [[-56, 6.2], [56, -6.2], [-28, 3.1], [28, -3.1], [0, 0]],
  },
  {
    fill: "hub-gc",
    escala: " scale(.86 .64)",
    petalas: [[-20, 2.2], [20, -2.2], [0, 0]],
  },
];

const ESTAMES = [-48, -32, -16, 0, 16, 32, 48];

/* ---------- componente ---------- */

export default function Inicial({
  titulo = "Para meu amor",
  mensagem = "Pequenas surpresas feitas para você. Escolha por onde começar.",
  rodape = "Feito com carinho, para você.",
  
}) {
  return (
    <div className={styles.page}>
      <header className={styles.hero}>
        <div className={styles.sky} aria-hidden="true" />

        <div className={styles.motes} aria-hidden="true">
          {MOTES.map((m, i) => (
            <i
              key={i}
              className={styles.mote}
              style={{ "--x": m.x, "--b": m.b, "--d": m.d, "--t": m.t }}
            />
          ))}
        </div>

        <div className={styles.intro}>
          <h1 className={styles.title}>{titulo}</h1>
          <p className={styles.orn} aria-hidden="true">♥</p>
          <p className={styles.lede}>{mensagem}</p>
        </div>

        <svg
          className={styles.pond}
          viewBox="70 140 460 380"
          role="img"
          aria-label="Uma flor-de-lótus rosa aberta sobre a água, com botões e vitórias-régias ao redor"
        >
          <defs>
            <radialGradient id="hub-halo">
              <stop offset="0" style={{ stopColor: "var(--glow)" }} stopOpacity=".9" />
              <stop offset="1" style={{ stopColor: "var(--glow)" }} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hub-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--water)" }} stopOpacity="0" />
              <stop offset="1" style={{ stopColor: "var(--water)" }} stopOpacity="1" />
            </linearGradient>
            <radialGradient id="hub-pod">
              <stop offset="0" stopColor="#eadb7a" />
              <stop offset="1" stopColor="#b8962b" />
            </radialGradient>
            <linearGradient id="hub-ga" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d93a7b" />
              <stop offset=".4" stopColor="#ee79a8" />
              <stop offset=".8" stopColor="#fbc9dc" />
              <stop offset="1" stopColor="#fff1cf" />
            </linearGradient>
            <linearGradient id="hub-gb" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ea6a9c" />
              <stop offset=".4" stopColor="#f6a3c4" />
              <stop offset=".8" stopColor="#fde0ec" />
              <stop offset="1" stopColor="#fff5dc" />
            </linearGradient>
            <linearGradient id="hub-gc" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f9a3c3" />
              <stop offset=".4" stopColor="#fcd0e0" />
              <stop offset=".8" stopColor="#fff1f6" />
              <stop offset="1" stopColor="#fff9e8" />
            </linearGradient>
            <path
              id="hub-p"
              d="M0 0C-30 -18 -52 -70 -40 -112C-34 -142 -14 -164 0 -178C14 -164 34 -142 40 -112C52 -70 30 -18 0 0Z"
            />
            <g id="hub-st">
              <line x1="0" y1="0" x2="0" y2="-44" />
              <ellipse cx="0" cy="-44" rx="2.2" ry="3.4" fill="#f2a93b" stroke="none" />
            </g>
            <g id="hub-bud">
              <line x1="0" y1="0" x2="0" y2="-54" stroke="#3f7a58" strokeWidth="2.2" strokeLinecap="round" />
              <g transform="translate(0 -54)" fill="url(#hub-ga)">
                <use href="#hub-p" transform="rotate(-14) scale(.2 .26)" />
                <use href="#hub-p" transform="rotate(14) scale(.2 .26)" />
                <use href="#hub-p" transform="scale(.22 .3)" />
              </g>
            </g>
          </defs>

          {/* água e reflexo */}
          <rect x="-3000" y="432" width="6600" height="90" style={{ fill: "var(--water)" }} />
          <use href="#hub-flower" transform="matrix(1 0 0 -.4 0 610.4)" opacity=".3" />
          <rect x="-3000" y="436" width="6600" height="86" fill="url(#hub-fade)" />
          <g>
            <ellipse className={styles.ripple} cx="300" cy="446" rx="150" ry="14" />
            <ellipse className={styles.ripple} cx="300" cy="446" rx="150" ry="14" />
            <ellipse className={styles.ripple} cx="300" cy="446" rx="150" ry="14" />
          </g>

          {/* vitórias-régias e botões */}
          <ellipse cx="108" cy="470" rx="72" ry="12" style={{ fill: "var(--pad)" }} />
          <ellipse cx="508" cy="463" rx="58" ry="10" style={{ fill: "var(--pad)" }} />
          <ellipse cx="300" cy="438" rx="118" ry="12" style={{ fill: "var(--pad)" }} />
          <use href="#hub-bud" transform="translate(112 468)" />
          <use href="#hub-bud" transform="translate(504 461) scale(.85)" />

          <circle cx="300" cy="350" r="190" fill="url(#hub-halo)" opacity=".55" />

          {/* flor aberta */}
          <g
            id="hub-flower"
            transform="translate(300 436)"
            stroke="rgba(176,24,96,.38)"
            strokeWidth=".8"
            strokeLinejoin="round"
          >
            {CAMADAS.map((camada) => (
              <g key={camada.fill} fill={`url(#${camada.fill})`}>
                {camada.petalas.map(([angulo, inclinacao]) => (
                  <use
                    key={angulo}
                    href="#hub-p"
                    transform={`rotate(${angulo}) skewX(${inclinacao})${camada.escala}`}
                  />
                ))}
              </g>
            ))}

            {/* miolo dourado */}
            <g transform="translate(0 -10)" stroke="#f3cd6a" strokeWidth="1.6" strokeLinecap="round">
              {ESTAMES.map((angulo) => (
                <use key={angulo} href="#hub-st" transform={`rotate(${angulo})`} />
              ))}
              <ellipse cx="0" cy="0" rx="16" ry="10" fill="url(#hub-pod)" stroke="none" />
            </g>
          </g>
        </svg>
      </header>

      <main className={styles.water}>
        {/* Espaço reservado para os caminhos. Sem children, aparece o marcador tracejado. */}
        <section className={styles.caminhos} id="caminhos" aria-label="Surpresas">
          <Card
           as={Link}
           to="/cartao"
           titulo="Motivos pelos quais eu te amo"
           descricao="Cartões com meus motivos."
           cta="Ler os motivos"
           arte={<ArteCartao />}
          />
          <Card
            as={Link}
            to="/rosa-abrindo"
            titulo="Rosa"
            descricao="Uma bela rosa abrindo."
            cta="Ver a rosa abrir"
            arte={<ArteRosa />}
          />
          <Card
            as={Link}
            to="/lilies"
            titulo="lírios"
            descricao="Um belo lírio abrindo."
            cta="Ver o lírio abrir"
            arte={<ArteLirio />} />
          <Card
            as={Link}
            to="/frase"
            titulo="A Razão do Amor"
            descricao="Uma frase especial."
            cta="Ver a frase"
            arte={<ArteLivro />}
          />
        </section>

        <p className={styles.foot}>{rodape}</p>
      </main>
    </div>
  );
}