import { useState } from 'react';
import './magazzino.css';
import InsertAttrezzo from './insertModule/insertNuovoAttrezzo.jsx';

export default function Magazzino({ utente, onLogout }) {
  const [modalAperta, setModalAperta] = useState(false);

  return (
    <div id="interventi">
      <div className="contenitore">
        <div className="testo">
          <h2 className="titolo">🔧 Magazzino Attrezzi</h2>
          <p className="sottotitolo">
            Gestisci gli strumenti di lavoro e commuta con 1 clic lo stato operativo tra &apos;Disponibile&apos; e &apos;In Manutenzione&apos;.
          </p>
        </div>

        <button type="button" className="bottone-nuovo-attrezzo" onClick={() => setModalAperta(true)}>
          + Nuovo Attrezzo
        </button>
      </div>

      <InsertAttrezzo
        isOpen={modalAperta}
        onClose={() => setModalAperta(false)}
        onSuccess={() => {
          // qui potrai ricaricare la lista attrezzi
        }}
      />
    </div>
  );
}