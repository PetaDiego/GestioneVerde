import { useState, useCallback, useEffect } from 'react'; 
// crea memoria del componente, per salvare i dati dell'utente e lo stato della pagina (login/registrazione)
import Calendar from 'react-calendar';
// Importa il  Calendario già pronto dalla libreria react-calendar
import 'react-calendar/dist/Calendar.css';
import './calendario.css';
import InsertIntervento from './insertModule/insertNuovoIntervento.jsx'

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
      <div className="cal-top-bar">
        <h2 className="titolo">📅 Calendario</h2>
        <button type="button" className="pianifica-bottone" onClick={() => setModalAperta(true)}>
          + Pianifica Intervento
        </button>

        <InsertIntervento
          //all inzio modalAperta=false, quindi isOpen è false
          isOpen={modalAperta}
          onClose={() => setModalAperta(false)}
          onSuccess={() => {
            caricaInterventi();
          }}
        />
      </div>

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

        <span className="legenda-elemento">
          <span className="cerchio legenda-completato" /> Completato
        </span>
      </div>

      <div className="cal-wrapper">
        <Calendar
          onChange={setDataSelezionata}
          value={dataSelezionata}
          locale="it-IT"
          tileContent={({ date, view }) => {
            if (view !== 'month') return null;

            const anno = date.getFullYear();
            const mese = String(date.getMonth() + 1).padStart(2, '0');
            const giorno = String(date.getDate()).padStart(2, '0');
            const giornoCal = `${anno}-${mese}-${giorno}`;

            const taskDelGiorno = interventi.filter((task) => {
              const stato = String(task.stato || '').trim().toLowerCase();
              if (stato === 'completato') return false;

              return String(task.data_programmata || '').slice(0, 10) === giornoCal;
            });

            if (taskDelGiorno.length === 0) return null;

            return (
              <div className="cal-task-lista">
                {taskDelGiorno.map((task) => (
                  <div
                    key={task.id_task ?? task.id}
                    className={`cal-task-item ${getScadenzaTask(task)}`}
                  >
                    {task.titolo}
                  </div>
                ))}
              </div>
            );
          }}  
        />
      </div>
    </div>
  );
}