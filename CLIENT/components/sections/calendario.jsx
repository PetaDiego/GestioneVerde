import { useState } from 'react'; 
// crea memoria del componente, per salvare i dati dell'utente e lo stato della pagina (login/registrazione)
import Calendar from 'react-calendar';
// Importa il  Calendario già pronto dalla libreria react-calendar
import 'react-calendar/dist/Calendar.css';
import './calendario.css';
import InsertIntervento from './insertModule/insertNuovoIntervento.jsx'


export default function Calendario({ utente, onLogout }) {
  const [dataSelezionata, setDataSelezionata] = useState(new Date());
  const [modalAperta, setModalAperta] = useState(false);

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
        />
      </div>
    </div>
  );
}