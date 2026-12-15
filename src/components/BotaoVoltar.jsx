import { useLocation, useNavigate } from 'react-router-dom';
import styles from './BotaoVoltar.module.css';

export default function BotaoVoltar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  if (pathname === '/') return null; // já está na Home, então não precisa do botão

  return (
    <button
      type="button"
      className={styles.fab}
      aria-label="Voltar para a Home"
      onClick={() => navigate('/')}
    >
      ⌂
    </button>
  );
}