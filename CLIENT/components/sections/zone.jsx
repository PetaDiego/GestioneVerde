import { useState } from 'react';
import './zone.css';
import InsertAttrezzo from './insertModule/insertNuovaZona.jsx';

export default function Zone({ utente, onLogout }) {
  const [modalAperta, setModalAperta] = useState(false);

  return (
    <div id="interventi">
      <div className="contenitore">
        <div className="testo">
          <h2 className="titolo">📍 Zone</h2>
          <p className="sottotitolo">Gestisci le tue zone verdi</p>
        </div>

        <button type="button" className="bottone-nuova-zona" onClick={() => setModalAperta(true)}>
          + Nuova Zona
        </button>
      </div>

      <InsertAttrezzo
        isOpen={modalAperta}
        onClose={() => setModalAperta(false)}
        onSuccess={() => {
          // qui potrai ricaricare la lista zone
        }}
      />
    </div>
  );
}