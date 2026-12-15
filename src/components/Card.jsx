import styles from "./Card.module.css";

const PETALA =
  "M0 0C-30 -18 -52 -70 -40 -112C-34 -142 -14 -164 0 -178C14 -164 34 -142 40 -112C52 -70 30 -18 0 0Z";

// Ilustração padrão (botão de lótus sobre uma vitória-régia).
// Aparece só quando o card não recebe a prop "arte".
function ArtePadrao() {
  return (
    <svg viewBox="0 0 240 140" preserveAspectRatio="xMidYMax slice" focusable="false">
      <circle cx="120" cy="66" r="62" style={{ fill: "var(--glow, #ffc4da)" }} opacity=".35" />
      <rect x="-200" y="98" width="640" height="60" style={{ fill: "var(--water, #a9cfcf)" }} />
      <ellipse cx="34" cy="122" rx="30" ry="5" style={{ fill: "var(--pad, #5a9470)" }} opacity=".8" />
      <ellipse cx="208" cy="118" rx="26" ry="4.5" style={{ fill: "var(--pad, #5a9470)" }} opacity=".8" />
      <ellipse cx="120" cy="106" rx="64" ry="9" style={{ fill: "var(--pad, #5a9470)" }} />
      <line x1="120" y1="106" x2="120" y2="58" stroke="#3f7a58" strokeWidth="2.4" strokeLinecap="round" />
      <g transform="translate(120 58)" stroke="rgba(176,24,96,.38)" strokeWidth="3" strokeLinejoin="round">
        <path d={PETALA} fill="#ee79a8" transform="rotate(-18) scale(.2 .22)" />
        <path d={PETALA} fill="#ee79a8" transform="rotate(18) scale(.2 .22)" />
        <path d={PETALA} fill="#f9a3c3" transform="scale(.22 .25)" />
      </g>
    </svg>
  );
}

/**
 * Card de um caminho do Hub.
 *
 * Props:
 *  - titulo, descricao, cta: textos do card
 *  - arte: ilustração do topo (opcional): <ArteCartao />, <img src={...} alt="" />, etc.
 *  - as: componente do link. Padrão "a". Com React Router: as={Link} to="/rota"
 *  - o resto (href, to, onClick...) vai direto para o link
 */
export default function Card({
  as: Tag = "a",
  titulo,
  descricao,
  cta = "Abrir",
  arte,
  ...resto
}) {
  return (
    <Tag className={styles.card} {...resto}>
      <div className={styles.arte} aria-hidden="true">
        {arte ?? <ArtePadrao />}
      </div>

      <div className={styles.texto}>
        <h2 className={styles.titulo}>{titulo}</h2>
        <p className={styles.descricao}>{descricao}</p>
        <span className={styles.cta}>{cta}</span>
      </div>
    </Tag>
  );
}