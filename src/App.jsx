import {Routes, Route, BrowserRouter} from 'react-router-dom';
import Inicial from './Pages/Inicial';
import Cartao from './Pages/cartao';
import RosaAbrindo from './Pages/RosaAbrindo';
import Lilies from './Pages/Lilies';
import Frase from './Pages/Frase';
import BotaoVoltar from './components/BotaoVoltar';


export default function App() {
  return (
    <BrowserRouter basename="/HubLove">
      <Routes>
        <Route path="/" element={<Inicial />} />
        <Route path="/cartao" element={<Cartao />} />
        <Route path="/rosa-abrindo" element={<RosaAbrindo />} />
        <Route path="/lilies" element={<Lilies />} />
        <Route path="/frase" element={<Frase />} />
      </Routes>
      <BotaoVoltar />
    </BrowserRouter>
  );
}