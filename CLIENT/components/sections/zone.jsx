import { useState, useEffect, useCallback } from 'react';
import './zone.css';
import InsertZona from './insertModule/insertNuovaZona.jsx';
import InsertIntervento from './insertModule/insertNuovoIntervento.jsx';
import BoxMeteo from './boxMeteo.jsx';

export default function SezioneZone({ utente, onLogout }) {
  const [modalApertaZona, setModalApertaZona] = useState(false);
  const [modalApertaIntervento, setModalApertaIntervento] = useState(false);
  const [zone, setZone]=useState([]);
  const [errore, setErrore] = useState('');

  const [nomeZona, setNomeZona] = useState(''); //Nome zona nel filtro
  const [id_cliente, setIdCliente] = useState(''); //ID cliente nel filtro

  const caricaZone = useCallback(async (filtri = {}) => {
    setErrore('');
    const token = localStorage.getItem('token');
  
    const params = new URLSearchParams();
    
    if (filtri.id_zona) params.append('id_zona', filtri.id_zona);
    if (filtri.nomeZona) params.append('nomeZona', filtri.nomeZona);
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

  //Caricamento dei clienti per visualizzazione utente
  const [clienti, setClienti]=useState([]);
  const [erroreClienti, setErroreClienti] = useState('');

  const caricaClienti = useCallback(async (filtri = {}) => {
      const token = localStorage.getItem('token');
  
      const params = new URLSearchParams();
      if (filtri.id_cliente) params.append('id_cliente', filtri.id_cliente);
      if (filtri.nome_cliente) params.append('nome_cliente', filtri.nome_cliente);
      if (filtri.cognome_cliente) params.append('cognome_cliente', filtri.cognome_cliente);
      
      const queryString = params.toString();
      const url = `http://localhost:3000/api/cliente${queryString ? `?${queryString}` : ''}`;
  
      try {
      const response = await fetch(url, {
      method: 'GET',
      headers: {
          Authorization: `Bearer ${token}`
          }
      });
  
      const data = await response.json();
  
      if (!response.ok) {
          setErroreClienti(data.errore || 'Errore nel caricamento degli interventi');
          return;
      }

      setClienti(data);

      } catch (err) {
          console.error('Errore di rete:', err);
          setErroreClienti('Impossibile contattare il server');
      }
      }, 
  []);

  useEffect(() => {
      caricaClienti();
  }, [caricaClienti]);

  // Serve per i filtri, appena una tra le 3 variabili cambia viene chiamato il carica interventi 
  // per applicare subito i filitr
  useEffect(() => {
    caricaZone({ nomeZona, id_cliente });
  }, [nomeZona, id_cliente, caricaZone]);



  return (
    <div id="zone">

      <BoxMeteo />

      <div className="contenitore">
        <div className="testo">
          <h2 className="titolo">📍 Zone</h2>
          <p className="sottotitolo">Gestisci le tue zone verdi</p>
        </div>

        <button type="button" className="bottone-nuova-zona" onClick={() => setModalApertaZona(true)}>
          + Nuova Zona
        </button>
      </div>

      {/* Spazio dei filtri, per selezione filtri */}
      <div className='container-filtri'>

        {utente.ruolo==="Professionista" &&
          <label className="filtro">
              Cliente: 
              {/*zone.length === 0 && <p className="errore">Non hai zone registrate. Crea una zona!</p>*/}
              {erroreClienti && <p className="errore">{erroreClienti}</p>}
              <select className="input-select" value={id_cliente} onChange={(e) => setIdCliente(e.target.value)} >
                  <option value="">-- Seleziona uno dei tuoi clienti --</option>
                  {clienti.map((cliente) => (
                      <option key={cliente.id_cliente} value={cliente.id_cliente}>
                          {cliente.nome_cliente} {cliente.cognome_cliente}
                      </option>
                  ))}
              </select>
          </label>
        }
          
        <label className="filtro">
            Nome zona:
            <input type='text' placeholder="Prato frontale / ..." className="input-text" value={nomeZona} onChange={(e) => setNomeZona(e.target.value)}></input>
        </label>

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
          const nome_cliente=zona.nome_cliente;
          const cognome_cliente=zona.cognome_cliente;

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
              <div className="zona-data">
                <span>⛳️</span>
                <span>Tipo vegetazione: {tipo_vegetazione}</span>
              </div>

              <div className="zona-data">
                <span>☀️</span>
                <span>Esposizione solare: {esposizione_solare}</span>
              </div>

              {id_cliente &&
                <div className="zona-data">
                  <span>🧑‍💼</span>
                  <span>Cliente: {nome_cliente} {cognome_cliente}</span>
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