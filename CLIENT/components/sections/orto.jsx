import { useState } from 'react';
import './orto.css';
import InsertOrto from './insertModule/insertNuovoOrto.jsx';

export default function Zone({ utente, onLogout }) {
  const [modalAperta, setModalAperta] = useState(false);

  return (
    <div id="interventi">
      <div className="contenitore">
        <div className="testo">
          <h2 className="titolo">🌽 Gestione Orto</h2>
          <p className="sottotitolo">Gestisci l'orto e le semine</p>
        </div>

        <button type="button" className="bottone-nuovo-orto" onClick={() => setModalAperta(true)}>
          + Nuova Coltura
        </button>
      </div>

      <InsertOrto
        isOpen={modalAperta}
        onClose={() => setModalAperta(false)}
        onSuccess={() => {
          // qui potrai ricaricare la lista orti
        }}
      />
    </div>
  );
}