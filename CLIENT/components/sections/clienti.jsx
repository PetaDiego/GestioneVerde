import { useState, useCallback, useEffect } from 'react';
import './clienti.css';
import InsertCliente from './insertModule/insertNuovoCliente.jsx';
import InsertIntervento from './insertModule/insertNuovoIntervento.jsx';

export default function SezioneCLienti({ utente, onLogout }) {
  const [modalAperta, setModalAperta] = useState(false);
  const [modalApertaIntervento, setModalApertaIntervento] = useState(false);

  const [clienti, setClienti]=useState([]);
  const [errore, setErrore] = useState('');
  
  const caricaClienti = useCallback(async (filtri = {}) => {
    setErrore('');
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
        setErrore(data.errore || 'Errore nel caricamento degli interventi');
        return;
      }

      setClienti(data);

      } catch (err) {
        console.error('Errore di rete:', err);
        setErrore('Impossibile contattare il server');
      }
    }, 
  []);

  const eliminaCliente = async (id) => {
    setErrore('');
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`http://localhost:3000/api/cliente/${id}/delete`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setErrore(data.errore || 'Errore durante l’eliminazione del cliente');
        return;
      }

      caricaClienti();
    } catch (err) {
      console.error('Errore di rete:', err);
      setErrore('Impossibile contattare il server');
    }
  }
  
  useEffect(() => {
    caricaClienti();  
  }, [caricaClienti]);

  return (
    <div id="clienti">
      <div className="contenitore">
        <div className="testo">
          <h2 className="titolo">🚶‍♂️ Gestione clienti</h2>
          <p className="sottotitolo">
            <b>Pagina dedicata alla gestione dei clienti.</b>
          </p>
        </div>

        <button
          type="button"
          className="bottone-nuovo-cliente"
          onClick={() => setModalAperta(true)}
        >
          + Nuovo Cliente
        </button>
      </div>

      <InsertCliente
        isOpen={modalAperta}
        onClose={() => setModalAperta(false)}
        utente={utente}
        onSuccess={() => {
          caricaClienti();
        }}
      />

      {errore && <p className="errore">{errore}</p>}
      {/* Mostra la griglia */}
      <div className="clienti-griglia">
        {clienti.map((cliente) => {
          const id_cliente = cliente.id_cliente;
          const nome_cliente= cliente.nome_cliente;
          const cognome_cliente = cliente.cognome_cliente;
          const mail_cliente = cliente.mail_cliente;
          const telefono_cliente = cliente.telefono_cliente;
          const via=cliente.via;
          const civico=cliente.civico;
          const citta=cliente.citta;
          const cap=cliente.cap;
          const id_utente=cliente.id_utente;

          return (
            <article key={id_cliente} className="cliente-riquadro">
              <div className="cliente-riquadro-top">
                <h3 className="cliente-nome">{nome_cliente} {cognome_cliente}</h3>
              </div>

              <div className="cliente-dati">
                <span>📧 Mail: {mail_cliente}</span>
              </div>

              <div className="cliente-dati">
                <span>☎️ Telefono: {telefono_cliente}</span>
              </div>

              <div className="cliente-dati">
                <span>📍 {citta} {via}, {civico}, {cap}</span>
              </div>
              
        
              {/* Pulsanti in basso per cambiare stato ed eliminare la card */}
              <div className="cliente-azioni">

                <button
                  type="button"
                  className="aggiungi-task"
                  onClick={() => {
                    caricaClienti()
                    setModalApertaIntervento(true)}}
                >
                  <b>+ Task</b>
                </button>

                <button
                  type="button"
                  className="cliente-elimina-bottone"
                  onClick={() => eliminaCliente(id_cliente)}
                >
                  Elimina
                </button>

              </div>
            </article>
          );
        })}
      </div>
       
      <InsertIntervento
        isOpen={modalApertaIntervento}
        onClose={() => setModalApertaIntervento(false)}
        onSuccess={() => {
          caricaClienti();
        }}
        utente={utente}
      />


      
    </div>
  );
}