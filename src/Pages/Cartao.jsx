import { useEffect, useRef, useState } from "react";
import styles from "./Cartao.module.css";

const NOME = "meu amor";
const MOTIVOS = [
  "Seu sorriso que me faz delirar toda vez que o vejo",
  "Você sempre me apoia e incentiva a seguir meus sonhos",
  "Do seu jeito de ser, que me faz te amar cada vez mais",
  "Você faz qualquer dia ruim virar um dia maravilhoso",
  "Do seu abraço, que é o meu lugar favorito",
  "Você me faz querer ser uma pessoa melhor todos os dias",
  "Da sua risada, principalmente dos seus olhinhos que eu amo",
  "Porque com você tudo fica mais facil, mais leve e mais divertido",
];
const FINAL = "E ainda tem muito mais.";
const FINAL_SUB = "Eu te amo, e vou continuar descobrindo motivos todos os dias.";

// junta classes ignorando valores vazios/undefined (evita "undefined" no className)
const cx = (...classes) => classes.filter(Boolean).join(" ");

export default function Cartao() {
  const [screen, setScreen] = useState("start"); // "start" | "deck" | "end"
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);

  const cardRef = useRef(null);
  const busyRef = useRef(false);
  const timerRef = useRef(null);

  // limpa o timer se o componente for desmontado
  useEffect(() => () => clearTimeout(timerRef.current), []);

  function start() {
    clearTimeout(timerRef.current);
    busyRef.current = false;
    setOut(false);
    setI(0);
    setScreen("deck");
  }

  function next() {
    if (busyRef.current) return;
    busyRef.current = true;
    setOut(true);

    timerRef.current = setTimeout(() => {
      const card = cardRef.current;

      if (i + 1 >= MOTIVOS.length) {
        setScreen("end");
      } else {
        setI(i + 1);
      }

      // tira a classe "out" sem animar de volta (mesmo truque do código original)
      if (card) card.style.transition = "none";
      setOut(false);
      requestAnimationFrame(() => {
        if (card) {
          void card.offsetWidth;
          card.style.transition = "";
        }
        busyRef.current = false;
      });
    }, 480);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      next();
    }
  }

  return (
    <div className={styles.page}>
      <section className={cx(styles.screen, styles.start, screen === "start" && styles.on)}>
        <div className={styles.heart}>♥</div>
        <h1 className={styles.hand}>
          Para <span>{NOME}</span>
        </h1>
        <p className={styles.sub}>São só alguns dos motivos pelos quais eu te amo.</p>
        <button onClick={start}>Abrir</button>
      </section>

      <section className={cx(styles.screen, styles.deck, screen === "deck" && styles.on)}>
        <div className={styles.stack}>
          <div className={cx(styles.under, styles.b)}></div>
          <div className={cx(styles.under, styles.a)}></div>
          <div
            ref={cardRef}
            className={cx(styles.card, out && styles.out)}
            tabIndex={0}
            role="button"
            aria-label="Mostrar o próximo motivo"
            onClick={next}
            onKeyDown={handleKeyDown}
          >
            <span className={styles.n}>
              {i + 1} de {MOTIVOS.length}
            </span>
            <div className={cx(styles.q, styles.hand)}>{MOTIVOS[i]}</div>
          </div>
        </div>
        <p className={styles.hint}>Toque no cartão para ver o próximo</p>
        <button className={styles.ghost} onClick={next}>
          Próximo motivo
        </button>
      </section>

      <section className={cx(styles.screen, styles.end, screen === "end" && styles.on)}>
        <div className={styles.heart}>♥</div>
        <h1 className={styles.hand}>{FINAL}</h1>
        <p className={styles.sub}>{FINAL_SUB}</p>
        <button onClick={start}>Ler de novo</button>
      </section>
    </div>
  );
}