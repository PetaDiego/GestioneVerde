import { useState } from 'react';
import './interventi.css';
import './orto.css';
import InsertOrto from './insertModule/insertNuovoOrto.jsx';
import BoxMeteo from './boxMeteo.jsx';

export default function sezioneOrto({ utente, onLogout }) {
  const [modalAperta, setModalAperta] = useState(false);
  return (
    
    <div id="interventi">

      <BoxMeteo lat={-20.1609} lon={57.5012} />



      <div className="contenitore">
        <div className="testo">
          <h2 className="titolo">🌽 Modulo Orto (Colture e Raccolta)</h2>
          <p className="sottotitolo">
            Monitora il ciclo vitale degli ortaggi, data di semina e finestra ideale di maturazione per la raccolta
          </p>
        </div>

        <button
          type="button"
          className="bottone-nuovo-orto"
          onClick={() => setModalAperta(true)}
        >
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

      <div className="cardContainer">
        <div className="card" id="scaduti">
          <div className="cardHeader">
            <h3 className="titoloCard">Da Raccogliere Subito:</h3>
          </div>
        </div>

        <div className="card" id="scadenzaImminente">
          <div className="cardHeader">
            <h3 className="titoloCard">In Maturazione:</h3>
          </div>
        </div>

        <div className="card" id="scadenzaLunga">
          <div className="cardHeader">
            <h3 className="titoloCard">In Pieno Sviluppo:</h3>
          </div>
        </div>
      </div>
    </div>
  );
}