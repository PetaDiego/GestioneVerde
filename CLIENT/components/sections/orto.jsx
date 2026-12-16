import { useState, useEffect, useCallback } from 'react';
import './interventi.css';
import './orto.css';
import InsertOrto from './insertModule/insertNuovoOrto.jsx';
import BoxMeteo from './boxMeteo.jsx';

export default function SezioneOrto({ utente, onLogout }) {
  const [modalApertaOrto, setModalApertaOrto] = useState(false);
  const [colture, setColture] = useState([]);
  const [errore, setErrore] = useState('');

  const caricaColture = useCallback(async () => {
    setErrore('');
    const token = localStorage.getItem('token');

    try {
      const response = await fetch('http://localhost:3000/api/orto', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setErrore(data.errore || 'Errore nel caricamento delle colture');
        return;
      }

      setColture(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Errore di rete:', err);
      setErrore('Impossibile contattare il server');
    }
  }, []);

  const segnaRaccolta = async (idTask) => {
    setErrore('');
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`http://localhost:3000/api/orto/${idTask}/raccolta`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setErrore(data.errore || 'Errore durante l’aggiornamento della coltura');
        return;
      }

      caricaColture();
    } catch (err) {
      console.error('Errore di rete:', err);
      setErrore('Impossibile contattare il server');
    }
  };

  const eliminaColtura = async (idTask) => {
    setErrore('');
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`http://localhost:3000/api/orto/${idTask}/elimina`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setErrore(data.errore || 'Errore durante l’eliminazione della coltura');
        return;
      }

      caricaColture();
    } catch (err) {
      console.error('Errore di rete:', err);
      setErrore('Impossibile contattare il server');
    }
  };

  useEffect(() => {
    caricaColture();
  }, [caricaColture]);

  const giorniAllaRaccolta = (dataRaccolta) => {
    if (!dataRaccolta)
      return 0;
    const oggi = new Date();
    oggi.setHours(0, 0, 0, 0);

    const raccolta = new Date(dataRaccolta);
    raccolta.setHours(0, 0, 0, 0);

    const diffMs = raccolta.getTime() - oggi.getTime();
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  };

  const coltureAttive = colture.filter((item) => item.stato !== 'Completato');

  const daRaccogliereSubito = coltureAttive.filter(
    (item) => giorniAllaRaccolta(item.data_raccolta_prevista) <= 0
  );

  const inMaturazione = coltureAttive.filter((item) => {
    const gg = giorniAllaRaccolta(item.data_raccolta_prevista);
    return gg > 0 && gg <= 7;
  });

  const inPienoSviluppo = coltureAttive.filter(
    (item) => giorniAllaRaccolta(item.data_raccolta_prevista) > 7
  );

  return (
    <div id="interventi">
      <BoxMeteo lat={-20.1609} lon={57.5012} />

      <div className="contenitore">
        <div className="testo">
          <h2 className="titolo">🌽 Modulo Orto (Colture e Raccolta)</h2>
          <p className="sottotitolo">Monitora il ciclo vitale degli ortaggi, data di semina e finestra ideale di maturazione per la raccolta</p>
        </div>

        <button type="button" className="bottone-nuovo-orto" onClick={() => setModalApertaOrto(true)}>
          + Nuova Coltura
        </button>
      </div>

      {errore && <p className="errore">{errore}</p>}

      <InsertOrto
        isOpen={modalApertaOrto}
        onClose={() => setModalApertaOrto(false)}
        onSuccess={() => {
          caricaColture();
        }}
      />

      <div className="cardContainer">
        {/* COLONNA 1: Da Raccogliere Subito */}
        <div className="card" id="scaduti">
          <div className="cardHeader">
            <h3 className="titoloCard">Da Raccogliere Subito:</h3>
          </div>

          {daRaccogliereSubito.length === 0 ? (
            <div className="nessunTaskContainer">
              <p className="nessunTask">🧺</p>
              <p className="nessunTask">Nessun ortaggio pronto da raccogliere</p>
              <button type="button" className="nessunTask-Button" onClick={() => setModalApertaOrto(true)}>
                <b>+ Nuova coltura</b>
              </button>
            </div>
          ) : (
            daRaccogliereSubito.map((item) => {
              const giorni = giorniAllaRaccolta(item.data_raccolta_prevista);
              return (
                <div className="cardBody" key={item.id_task}>
                  <div className="titleTaskContainer">
                    <h4 className="titoloTask"><strong>{item.titolo}</strong></h4>
                    <p className="categoriaTask">🌱 {item.categoria || 'Semina'}</p>
                  </div>

                  <p className="paraTask">🌳 Zona: <b>{item.nome_zona}</b></p>
                  <p className="paraTask">📅 Data semina: <b>{new Date(item.data_programmata).toLocaleDateString()}</b></p>
                  {item.giorni_maturazione && (
                    <p className="paraTask">⏳ Ciclo maturazione: <b>{item.giorni_maturazione} giorni</b></p>
                  )}
                  {item.data_raccolta_prevista && (
                    <p className="paraTask">🎯 Raccolta prevista: <b>{new Date(item.data_raccolta_prevista).toLocaleDateString()}</b></p>
                  )}
                  {utente?.ruolo === 'Professionista' && item.nome_cliente && (
                    <p className="paraTask">🧑‍💼 Cliente: <b>{item.nome_cliente} {item.cognome_cliente}</b></p>
                  )}
                  <p className="paraScadenza">
                    {giorni === 0 ? (
                      <>🌾 Pronta: <b>Oggi!</b></>
                    ) : (
                      <>⚠️ Pronta da: <b>{giorni * -1} giorni</b></>
                    )}
                  </p>
                  <hr className="hrTask" />
                  <button className="completeTask" type="button" onClick={() => segnaRaccolta(item.id_task)}>
                    <b>🧺 RACCOLTO</b>
                  </button>
                  <button className="deleteTask" type="button" onClick={() => eliminaColtura(item.id_task)}>
                    <b>❌ ELIMINA</b>
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* COLONNA 2: In Maturazione (1 - 7 giorni) */}
        <div className="card" id="scadenzaImminente">
          <div className="cardHeader">
            <h3 className="titoloCard">In Maturazione:</h3>
          </div>

          {inMaturazione.length === 0 ? (
            <div className="nessunTaskContainer">
              <p className="nessunTask">🌤️</p>
              <p className="nessunTask">Nessuna coltura in maturazione a breve</p>
              <button type="button" className="nessunTask-Button" onClick={() => setModalApertaOrto(true)}>
                <b>+ Nuova coltura</b>
              </button>
            </div>
          ) : (
            inMaturazione.map((item) => (
              <div className="cardBody" key={item.id_task}>
                <div className="titleTaskContainer">
                  <h4 className="titoloTask"><strong>{item.titolo}</strong></h4>
                  <p className="categoriaTask">🌱 {item.categoria || 'Semina'}</p>
                </div>

                <p className="paraTask">🌳 Zona: <b>{item.nome_zona}</b></p>
                <p className="paraTask">📅 Data semina: <b>{new Date(item.data_programmata).toLocaleDateString()}</b></p>
                {item.giorni_maturazione && (
                  <p className="paraTask">⏳ Ciclo maturazione: <b>{item.giorni_maturazione} giorni</b></p>
                )}
                {item.data_raccolta_prevista && (
                  <p className="paraTask">🎯 Raccolta prevista: <b>{new Date(item.data_raccolta_prevista).toLocaleDateString()}</b></p>
                )}
                {utente?.ruolo === 'Professionista' && item.nome_cliente && (
                  <p className="paraTask">🧑‍💼 Cliente: <b>{item.nome_cliente} {item.cognome_cliente}</b></p>
                )}
                <p className="paraScadenza" id="giorniScadenzaImminente">
                  Raccolta tra: <b>{giorniAllaRaccolta(item.data_raccolta_prevista)} giorni</b>
                </p>
                <hr className="hrTask" />
                <button className="completeTask" type="button" onClick={() => segnaRaccolta(item.id_task)}>
                  <b>🧺 RACCOLTO</b>
                </button>
                <button className="deleteTask" type="button" onClick={() => eliminaColtura(item.id_task)}>
                  <b>❌ ELIMINA</b>
                </button>
              </div>
            ))
          )}
        </div>

        {/* COLONNA 3: In Pieno Sviluppo (> 7 giorni) */}
        <div className="card" id="scadenzaLunga">
          <div className="cardHeader">
            <h3 className="titoloCard">In Pieno Sviluppo:</h3>
          </div>

          {inPienoSviluppo.length === 0 ? (
            <div className="nessunTaskContainer">
              <p className="nessunTask">🌿</p>
              <p className="nessunTask">Nessuna coltura in sviluppo</p>
              <button type="button" className="nessunTask-Button" onClick={() => setModalApertaOrto(true)}>
                <b>+ Nuova coltura</b>
              </button>
            </div>
          ) : (
            inPienoSviluppo.map((item) => (
              <div className="cardBody" key={item.id_task}>
                <div className="titleTaskContainer">
                  <h4 className="titoloTask"><strong>{item.titolo}</strong></h4>
                  <p className="categoriaTask">🌱 {item.categoria || 'Semina'}</p>
                </div>

                <p className="paraTask">🌳 Zona: <b>{item.nome_zona}</b></p>
                <p className="paraTask">📅 Data semina: <b>{new Date(item.data_programmata).toLocaleDateString()}</b></p>
                {item.giorni_maturazione && (
                  <p className="paraTask">⏳ Ciclo maturazione: <b>{item.giorni_maturazione} giorni</b></p>
                )}
                {item.data_raccolta_prevista && (
                  <p className="paraTask">🎯 Raccolta prevista: <b>{new Date(item.data_raccolta_prevista).toLocaleDateString()}</b></p>
                )}
                {utente?.ruolo === 'Professionista' && item.nome_cliente && (
                  <p className="paraTask">🧑‍💼 Cliente: <b>{item.nome_cliente} {item.cognome_cliente}</b></p>
                )}
                <p className="paraScadenza" id="giorniScadenzaLunga">
                  Raccolta tra: <b>{giorniAllaRaccolta(item.data_raccolta_prevista)} giorni</b>
                </p>
                <hr className="hrTask" />
                <button className="completeTask" type="button" onClick={() => segnaRaccolta(item.id_task)}>
                  <b>🧺 RACCOLTO</b>
                </button>
                <button className="deleteTask" type="button" onClick={() => eliminaColtura(item.id_task)}>
                  <b>❌ ELIMINA</b>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}