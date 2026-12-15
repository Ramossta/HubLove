// Ilustrações para a prop "arte" do Card.
// Uso: <Card arte={<ArteCartao />} ... />

const PETALA =
  "M0 0C-30 -18 -52 -70 -40 -112C-34 -142 -14 -164 0 -178C14 -164 34 -142 40 -112C52 -70 30 -18 0 0Z";

// pilha de cartões com um coração
export function ArteCartao() {
  return (
    <svg viewBox="0 0 240 140" preserveAspectRatio="xMidYMid slice" focusable="false">
      <g transform="translate(120 70)">
        <rect x="-52" y="-38" width="104" height="76" rx="10" fill="#fbdde6" transform="translate(-12 4) rotate(-10)" />
        <rect x="-52" y="-38" width="104" height="76" rx="10" fill="#fdeaf0" transform="translate(10 2) rotate(7)" />
        <rect x="-52" y="-38" width="104" height="76" rx="10" fill="#fff7f9" stroke="rgba(67,36,58,.14)" />
        <path d="M0 22C-30 2 -20 -22 0 -8C20 -22 30 2 0 22Z" fill="#d93a7b" />
      </g>
    </svg>
  );
}

// botão de rosa sobre a haste (sem faixa inferior --ground)
export function ArteRosa() {
  return (
    <svg viewBox="0 0 240 140" preserveAspectRatio="xMidYMax slice" focusable="false">
      <circle cx="120" cy="64" r="58" style={{ fill: "var(--glow, #ffb3c6)" }} opacity=".35" />
      <line x1="120" y1="122" x2="120" y2="72" stroke="#3f7a58" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(120 74)" stroke="rgba(72,0,24,.4)" strokeWidth="2.5" strokeLinejoin="round">
        <path d={PETALA} fill="#b3204e" transform="rotate(-22) scale(.2 .24)" />
        <path d={PETALA} fill="#b3204e" transform="rotate(22) scale(.2 .24)" />
        <path d={PETALA} fill="#d9466f" transform="scale(.22 .28)" />
      </g>
    </svg>
  );
}

// Lírio estilizado sem faixa inferior (--ground), alinhado ao visual do Card no tema escuro
export function ArteLirio() {
  return (
    <svg viewBox="0 0 240 140" preserveAspectRatio="xMidYMax slice" focusable="false">
      <circle
        cx="120"
        cy="64"
        r="58"
        style={{ fill: "var(--glow, #ffd6e0)" }}
        opacity=".35"
      />

      {/* Haste e folha estreita */}
      <path
        d="M120 122 Q118 96 120 74"
        fill="none"
        stroke="#3f7a58"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M119 102 Q96 94 84 102 Q98 108 119 106 Z"
        fill="#4d8b67"
      />

      {/* Flor de lírio: tépalas externas (atrás) e internas (à frente) */}
      <g transform="translate(120 70)" stroke="rgba(72,0,24,.32)" strokeWidth="2" strokeLinejoin="round">
        {/* Tépalas traseiras */}
        <path d={PETALA} fill="#f48fb1" transform="rotate(-58) scale(.18 .25)" />
        <path d={PETALA} fill="#f48fb1" transform="rotate(58) scale(.18 .25)" />
        <path d={PETALA} fill="#ec6f9b" transform="rotate(180) scale(.14 .16)" />

        {/* Tépalas frontais */}
        <path d={PETALA} fill="#ffb3c9" transform="rotate(-28) scale(.19 .27)" />
        <path d={PETALA} fill="#ffb3c9" transform="rotate(28) scale(.19 .27)" />
        <path d={PETALA} fill="#ffd6e3" transform="scale(.2 .29)" />
      </g>

      {/* Estames e anteras */}
      <g transform="translate(120 70)" stroke="#c88a2b" strokeWidth="1.6" strokeLinecap="round" fill="none">
        <path d="M0 0 Q-14 -20 -22 -34" />
        <path d="M0 0 Q14 -20 22 -34" />
        <path d="M0 0 Q0 -22 2 -38" />
        <ellipse cx="-23" cy="-35" rx="4" ry="2" transform="rotate(-35 -23 -35)" fill="#8d4925" stroke="none" />
        <ellipse cx="23" cy="-35" rx="4" ry="2" transform="rotate(35 23 -35)" fill="#8d4925" stroke="none" />
        <ellipse cx="2" cy="-39" rx="4" ry="2" transform="rotate(10 2 -39)" fill="#8d4925" stroke="none" />
      </g>
    </svg>
  );
}

// Livro em miniatura sem faixa inferior (--ground), inspirado na paleta e nos motivos da capa
export function ArteLivro() {
  return (
    <svg viewBox="0 0 240 140" preserveAspectRatio="xMidYMax slice" focusable="false">
      <circle
        cx="120"
        cy="68"
        r="58"
        style={{ fill: "var(--glow, #f3c6e8)" }}
        opacity=".35"
      />

      {/* Sombra suave sob o livro */}
      <ellipse cx="122" cy="116" rx="44" ry="7" fill="rgba(0, 0, 0, .28)" />

      {/* Livro em miniatura inclinado */}
      <g transform="translate(120 70) rotate(-7)">
        {/* Espessura das páginas */}
        <rect x="-32" y="-44" width="68" height="86" rx="6" fill="#fff8fb" />
        <rect x="-35" y="-45" width="66" height="86" rx="6" fill="#d79ec9" />

        {/* Capa frontal */}
        <rect
          x="-36"
          y="-46"
          width="66"
          height="86"
          rx="6"
          fill="#e7b4dc"
          stroke="rgba(67,36,58,.18)"
          strokeWidth="1.5"
        />

        {/* Lombada esquerda */}
        <path
          d="M-36 -40 Q-36 -46 -30 -46 L-27 -46 L-27 40 L-30 40 Q-36 40 -36 34 Z"
          fill="#cf91c0"
        />

        {/* Faixas representando título e autor */}
        <rect x="-20" y="-34" width="34" height="4" rx="2" fill="#1f1a2e" opacity=".75" />
        <rect x="-20" y="-25" width="38" height="6" rx="3" fill="#1273b8" />
        <rect x="-14" y="-16" width="28" height="5" rx="2.5" fill="#1273b8" opacity=".85" />

        {/* Ícone de átomo no centro */}
        <g transform="translate(0 7)" stroke="#1273b8" strokeWidth="1.4" fill="none">
          <ellipse rx="14" ry="5.5" transform="rotate(-25)" />
          <ellipse rx="14" ry="5.5" transform="rotate(35)" />
          <circle cx="0" cy="0" r="2.3" fill="#1273b8" stroke="none" />
        </g>

        {/* Pequeno foguete no canto inferior direito */}
        <g transform="translate(17 24) rotate(28)">
          <path d="M0 -8 C4 -3 4 3 0 7 C-4 3 -4 -3 0 -8 Z" fill="#1273b8" />
          <path d="M-3 3 L-6 7 L-2 6 Z" fill="#1273b8" />
          <path d="M3 3 L6 7 L2 6 Z" fill="#1273b8" />
          <circle cx="0" cy="-1" r="1.5" fill="#e7b4dc" />
        </g>
      </g>
    </svg>
  );
}