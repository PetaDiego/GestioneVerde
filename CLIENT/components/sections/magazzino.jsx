import { useState, useEffect, useCallback } from 'react';
import './magazzino.css';
import InsertAttrezzo from './insertModule/insertNuovoAttrezzo.jsx';
import BoxMeteo from './boxMeteo.jsx';

export default function SezioneMagazzino({ utente, onLogout }) {
  const [modalAperta, setModalAperta] = useState(false);

  const [attrezzi, setAttrezzi] = useState([]);
  const [errore, setErrore] = useState('');

  const caricaAttrezzi = useCallback(async (filtri = {}) => {
    setErrore('');
    const token = localStorage.getItem('token');

    const params = new URLSearchParams();
    if (filtri.stato) params.append('stato', filtri.stato);
    if (filtri.id_utente) params.append('id_utente', filtri.id_utente);

    const queryString = params.toString();
    const url = `http://localhost:3000/api/magazzino${queryString ? `?${queryString}` : ''}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setErrore(data.errore || 'Errore nel caricamento degli attrezzi');
        return;
      }

      setAttrezzi(data);
    } catch (err) {
      console.error('Errore di rete:', err);
      setErrore('Impossibile contattare il server');
    }
  }, []);

  useEffect(() => {
    caricaAttrezzi();
  }, [caricaAttrezzi]);

  // Commuta lo stato dell'attrezzo tra 'Disponibile' e 'In Manutenzione'
  const modificaStato = async (id) => {
    setErrore('');
    const token = localStorage.getItem('token');

    const attrezzoCorrente = attrezzi.find(
      (item) => (item.id_attrezzo ?? item.id) === id
    );
    if (!attrezzoCorrente) return;

    const prossimoStato = attrezzoCorrente.stato === 'Disponibile' ? 'In Manutenzione' : 'Disponibile';

    try {
      const response = await fetch(`http://localhost:3000/api/magazzino/${id}/stato`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ stato: prossimoStato }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setErrore(
          data.errore || 'Errore durante l’aggiornamento dello stato dell’attrezzo'
        );
        return;
      }

      caricaAttrezzi();
    } catch (err) {
      console.error('Errore di rete:', err);
      setErrore('Impossibile contattare il server');
    }
  };

  // Rimuove l'attrezzo dalla lista tramite l'id
  const eliminaAttrezzo = async (id) => {
    setErrore('');
    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`http://localhost:3000/api/magazzino/${id}/delete`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setErrore(data.errore || 'Errore durante l’eliminazione dell’attrezzo');
        return;
      }

      caricaAttrezzi();
    } catch (err) {
      console.error('Errore di rete:', err);
      setErrore('Impossibile contattare il server');
    }
  };

  return (
    <div id="magazzino">

      <BoxMeteo />

      <div className="contenitore">
        <div className="testo">
          <h2 className="titolo">🔧 Magazzino Attrezzi</h2>
          <p className="sottotitolo">
            Gestisci gli strumenti di lavoro e commuta con 1 clic lo stato operativo tra &apos;Disponibile&apos; e &apos;In Manutenzione&apos;.
          </p>
        </div>

        <button
          type="button"
          className="bottone-nuovo-attrezzo"
          onClick={() => setModalAperta(true)}
        >
          + Nuovo Attrezzo
        </button>
      </div>

      {errore && <p className="errore">{errore}</p>}

      {/* Mostra la griglia */}
      <div className="attrezzi-griglia">
        {attrezzi.map((attrezzo) => {
          const id = attrezzo.id_attrezzo ?? attrezzo.id;
          const nome = attrezzo.nome_attrezzo ?? attrezzo.nome;
          const isDisponibile = attrezzo.stato === 'Disponibile';

          return (
            <article key={id} className="attrezzo-riquadro">
              <div className="attrezzo-riquadro-top">
                <h3 className="attrezzo-nome">{nome}</h3>
                {/* Badge colorato in base allo stato dell'attrezzo */}
                <span
                  className={`attrezzo-stato ${
                    isDisponibile ? 'stato-disponibile' : 'stato-manutenzione'
                  }`}
                >
                  {isDisponibile ? '✅ Disponibile' : '🛠️ In Manutenzione'}
                </span>
              </div>

              {/* Riga categoria dell'attrezzo */}
              {attrezzo.categoria && (
                <div className="attrezzo-categoria">
                  <span>🏷️</span>
                  <span>Categoria: {attrezzo.categoria}</span>
                </div>
              )}

              {/* Box note mostrato solo se sono state inserite delle note */}
              {attrezzo.note && (
                <div className="attrezzo-note-box">
                  <div className="attrezzo-note-titolo">Note:</div>
                  <p className="attrezzo-note-testo">{attrezzo.note}</p>
                </div>
              )}

              {/* Pulsanti in basso per cambiare stato ed eliminare la card */}
              <div className="attrezzo-azioni">
                <button
                  type="button"
                  className={`attrezzo-stato-bottone ${
                    isDisponibile ? 'bottone-segna-manutenzione' : 'bottone-segna-disponibile'
                  }`}
                  onClick={() => modificaStato(id)}
                >
                  {isDisponibile
                    ? '🛠️ Segna In Manutenzione'
                    : '✅ Segna Disponibile'}
                </button>

                <button
                  type="button"
                  className="attrezzo-elimina-bottone"
                  onClick={() => eliminaAttrezzo(id)}
                  title="Elimina attrezzo"
                  aria-label="Elimina attrezzo"
                >
                  🗑️
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Collega il salvataggio della modale alla funzione che ricarica la lista */}
      <InsertAttrezzo
        isOpen={modalAperta}
        onClose={() => setModalAperta(false)}
        onSuccess={() => {
          caricaAttrezzi();
        }}
      />
    </div>
  );
}