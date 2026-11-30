import { useState } from 'react'; 
// crea memoria del componente, per salvare i dati dell'utente e lo stato della pagina (login/registrazione)
import './interventi.css'
import InsertIntervento from './insertModule/insertNuovoIntervento.jsx'

export default function SezioneInterventi({ utente, onLogout }) {

  const [modalAperta, setModalAperta] = useState(false);

  return (
    <div id="interventi">

        <div id="Contenitore-titolo-button">
            <div id="ContenitoreTitolo">
                <h2 className='titolo'>🚦 Semaforo Interventi & Scadenze</h2>
                <p className="sottotitolo">Pianifica le attività di cura del verde con priorità semaforica automatica.</p>
            </div>

            {/*quando premo il bottone modalAperta diventa true*/}
            <button type="button" className="taskButton" onClick={() => setModalAperta(true)}>
                <b>+ Aggiungi un nuovo task</b>
            </button>

            <InsertIntervento
                //all inzio modalAperta=false, quindi isOpen è false
                isOpen={modalAperta}
                onClose={() => setModalAperta(false)}
            />
        </div>
        
        <div calssnName="cards">
            <div className="card1"></div>

            <div className="card2"></div>

            <div className="card3"></div>

        </div>

    </div>
  );
}