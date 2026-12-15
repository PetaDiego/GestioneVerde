import { useState, useEffect, useCallback } from 'react';
import './zone.css';
import InsertZona from './insertModule/insertNuovaZona.jsx';
import InsertIntervento from './insertModule/insertNuovoIntervento.jsx';

export default function SezioneZone({ utente, onLogout }) {
  const [modalApertaZona, setModalApertaZona] = useState(false);
  const [modalApertaIntervento, setModalApertaIntervento] = useState(false);
  const [zone, setZone]=useState([]);
  const [errore, setErrore] = useState('');

  const caricaZone = useCallback(async (filtri = {}) => {
    setErrore('');
    const token = localStorage.getItem('token');
  
    const params = new URLSearchParams();
    
    if (filtri.id_zona) params.append('id_zona', filtri.id_zona);
    if (filtri.superficie_mq) params.append('superficie_mq', filtri.data);
    if (filtri.id_cliente) params.append('id_cliente', filtri.id_cliente);
    
    const queryString = params.toString();
    const url = `http://localhost:3000/api/zone${queryString ? `?${queryString}` : ''}`;
  
    try {
      const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`
        }
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        setErrore(data.errore || 'Errore nel caricamento delle zone');
        return;
      }

      setZone(data);

      } catch (err) {
        console.error('Errore di rete:', err);
        setErrore('Impossibile contattare il server');
      }
    }, 
  []);

  const eliminaZona = async (id) => {
    setErrore('');
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`http://localhost:3000/api/zone/${id}/delete`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setErrore(data.errore || 'Errore durante l’eliminazione della zona');
        return;
      }

      caricaZone();
    } catch (err) {
      console.error('Errore di rete:', err);
      setErrore('Impossibile contattare il server');
    }
  }

  useEffect(() => {
    caricaZone();
  }, [caricaZone]);




  return (
    <div id="zone">
      <div className="contenitore">
        <div className="testo">
          <h2 className="titolo">📍 Zone</h2>
          <p className="sottotitolo">Gestisci le tue zone verdi</p>
        </div>

        <button type="button" className="bottone-nuova-zona" onClick={() => setModalApertaZona(true)}>
          + Nuova Zona
        </button>
      </div>

      {errore && <p className="errore">{errore}</p>}
      
      {/* Mostra la griglia */}
      <div className="zone-griglia">
        {zone.map((zona) => {
          const id = zona.id_zona;
          const nome = zona.nome_zona;
          const descrizione = zona.descrizione;
          const tipo_vegetazione = zona.tipo_vegetazione;
          const superficie_mq = zona.superficie_mq;
          const esposizione_solare=zona.esposizione_solare;
          const id_cliente=zona.id_cliente;

          return (
            <article key={id} className="zona-riquadro">
              <div className="zona-riquadro-top">
                <h3 className="zona-nome">{nome}</h3>
                {/* Badge colorato in base allo stato dell'attrezzo */}
                <span className='superficie'>
                  {superficie_mq ? superficie_mq+' mq':''}
                </span>
              </div>
        
              {/* Riga categoria dell'attrezzo */}
              <div className="zona-tipo-vegetazione">
                <span>⛳️</span>
                <span>Tipo vegetazione: {tipo_vegetazione}</span>
              </div>

              <div className="zona-tipo-vegetazione">
                <span>☀️</span>
                <span>Esposizione solare: {esposizione_solare}</span>
              </div>

              {id_cliente && 
                <div className="zona-tipo-vegetazione">
                  <span>🚶‍♂️</span>
                  <span>Cliente: {id_cliente}</span>
                </div>
              }
        
              {/* Box note mostrato solo se sono state inserite delle note */}
              <div className="zona-descrizione-box">
                <div className="zona-descrizione-titolo">descrizione:</div>
                <p className="zona-descrizione-testo">{descrizione}</p>
              </div>
        
              {/* Pulsanti in basso per cambiare stato ed eliminare la card */}
              <div className="zona-azioni">
                <button
                  type="button"
                  className="aggiungi-task"
                  onClick={() => {
                    caricaZone()
                    setModalApertaIntervento(true)}}
                >
                  <b>+ Aggiungi una task</b>
                </button>
                <button
                  type="button"
                  className="zona-elimina-bottone"
                  title="Elimina attrezzo"
                  aria-label="Elimina attrezzo"
                  onClick={() => eliminaZona(id)}
                >
                  🗑️
                </button>
              </div>
            </article>
          );
        })}
      </div>
          

      <InsertZona
        isOpen={modalApertaZona}
        onClose={() => setModalApertaZona(false)}
        utente={utente}
        onSuccess={() => {
          caricaZone();
        }}
      />

      <InsertIntervento
        isOpen={modalApertaIntervento}
        onClose={() => setModalApertaIntervento(false)}
        onSuccess={() => {
          caricaZone();
        }}
        utente={utente}
      />


    </div>
  );
}