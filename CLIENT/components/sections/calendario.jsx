import { useState, useCallback, useEffect } from 'react';
// crea memoria del componente, per salvare i dati dell'utente e lo stato della pagina (login/registrazione)
import Calendar from 'react-calendar';
// Importa il  Calendario già pronto dalla libreria react-calendar
import 'react-calendar/dist/Calendar.css';
import './calendario.css';
import './insertModule/insertStyle.css';
import InsertIntervento from './insertModule/insertNuovoIntervento.jsx';
import BoxMeteo from './boxMeteo.jsx';

function getScadenzaTask(task) {
  if (!task.data_programmata) return 'task-regolare';

  const oggi = new Date();
  oggi.setHours(0, 0, 0, 0);

  const raw = String(task.data_programmata).slice(0, 10);
  const [anno, mese, giorno] = raw.split('-').map(Number);
  const dataTask =
    anno && mese && giorno
      ? new Date(anno, mese - 1, giorno)
      : new Date(task.data_programmata);

  if (Number.isNaN(dataTask.getTime())) return 'task-regolare';
  dataTask.setHours(0, 0, 0, 0);

  const diffGiorni = Math.round((dataTask - oggi) / (1000 * 60 * 60 * 24));

  if (diffGiorni < 0) return 'task-scaduto';
  if (diffGiorni <= 2) return 'task-in-scadenza';
  return 'task-regolare';
}

export default function Calendario({ utente, onLogout }) {
  const [dataSelezionata, setDataSelezionata] = useState(new Date());
  const [modalAperta, setModalAperta] = useState(false);
  const [interventi, setInterventi] = useState([]);
  const [errore, setErrore] = useState('');
  const [dettagliTask, setDettagliTask] = useState(null);

  const caricaInterventi = useCallback(async () => {
    setErrore('');
    const token = localStorage.getItem('token');

    try {
      const response = await fetch('http://localhost:3000/api/interventi', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        setErrore(data.errore || 'Errore nel caricamento degli interventi');
        return;
      }

      setInterventi(data);
    } catch (err) {
      console.error('Errore di rete:', err);
      setErrore('Impossibile contattare il server');
    }
  }, []);

  useEffect(() => {
    caricaInterventi();
  }, [caricaInterventi]);

  return (
    <div id="interventi">

      <BoxMeteo />

      <div className="cal-top-bar">
        <h2 className="titolo">📅 Calendario</h2>
        <button
          type="button"
          className="pianifica-bottone"
          onClick={() => setModalAperta(true)}
        >
          + Pianifica Intervento
        </button>

        <InsertIntervento
          //all inzio modalAperta=false, quindi isOpen è false
          isOpen={modalAperta}
          onClose={() => setModalAperta(false)}
          onSuccess={() => {
            caricaInterventi();
          }}
          utente={utente}
        />
      </div>

      {errore && <p className="errore">{errore}</p>}

      <div className="legenda">
        <span className="legenda-titolo">Legenda Scadenze:</span>

        <span className="legenda-elemento">
          <span className="cerchio legenda-scaduto" /> Scaduto (&lt; Oggi)
        </span>

        <span className="legenda-elemento">
          <span className="cerchio legenda-in-scadenza" /> In Scadenza (≤ 2 gg)
        </span>

        <span className="legenda-elemento">
          <span className="cerchio legenda-regolare" /> Regolare (&gt; 2 gg)
        </span>
      </div>

      <div className="cal-wrapper">
        <Calendar
          onChange={setDataSelezionata}
          value={dataSelezionata}
          locale="it-IT"
          tileContent={({ date, view }) => {
            if (view !== 'month') return null;

            const taskDelGiorno = interventi.filter((task) => {
              const stato = String(task.stato || '').trim().toLowerCase();
              if (stato === 'completato') return false;

              const d = new Date(task.data_programmata);
              return d.toDateString() === date.toDateString();
            });

            if (taskDelGiorno.length === 0) return null;

            return (
              <div className="cal-task-lista">
                {taskDelGiorno.map((task) => (
                  <div
                    key={task.id_task ?? task.id}
                    role="button"
                    tabIndex={0}
                    className={`cal-task-item ${getScadenzaTask(task)}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setDettagliTask(task);
                    }}
                  >
                    <span className="cal-task-titolo">{task.titolo}</span>
                    <span className="cal-task-info" aria-hidden="true">
                      ⓘ
                    </span>
                  </div>
                ))}
              </div>
            );
          }}
        />
      </div>

      {dettagliTask && (
        <div className="modal-backdrop" onClick={() => setDettagliTask(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Dettagli Intervento</h2>
              <button
                type="button"
                className="btn-close"
                onClick={() => setDettagliTask(null)}
              >
                <b>❌</b>
              </button>
            </div>

            <div className="cal-dettagli">
              {dettagliTask.titolo && (
                <p className="cal-dettaglio-titolo">
                  <strong>Titolo intervento</strong>
                  <span>{dettagliTask.titolo}</span>
                </p>
              )}

              {(dettagliTask.nome_zona || dettagliTask.id_zona) && (
                <p className="cal-dettaglio-titolo">
                  <strong>🌳 Zona</strong>
                  <span>{dettagliTask.nome_zona ?? dettagliTask.id_zona}</span>
                </p>
              )}

              {dettagliTask.categoria && (
                <p className="cal-dettaglio-titolo">
                  <strong>🏷️ Categoria</strong>
                  <span>{dettagliTask.categoria}</span>
                </p>
              )}

              {dettagliTask.data_programmata && (
                <p className="cal-dettaglio-titolo">
                  <strong>📅 Data programmata</strong>
                  <span>
                    {new Date(dettagliTask.data_programmata).toLocaleDateString(
                      'it-IT'
                    )}
                  </span>
                </p>
              )}

              {Number(dettagliTask.periodicita) > 0 && (
                <p className="cal-dettaglio-titolo">
                  <strong>🔁 Ripetizione</strong>
                  <span>{dettagliTask.periodicita} giorni</span>
                </p>
              )}

              {dettagliTask.attrezzi && (
                <p className="cal-dettaglio-titolo">
                  <strong>🛠️ Attrezzi</strong>
                  <span>{dettagliTask.attrezzi}</span>
                </p>
              )}

              {utente?.ruolo === 'Professionista' && dettagliTask.id_cliente && (
                <p className="cal-dettaglio-titolo">
                  <strong>Cliente</strong>
                  <span>{dettagliTask.id_cliente}</span>
                </p>
              )}

              {dettagliTask.descrizione && (
                <p className="cal-dettaglio-titolo">
                  <strong>📕 Descrizione</strong>
                  <span>{dettagliTask.descrizione}</span>
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}