import { useState } from 'react'; 
// crea memoria del componente, per salvare i dati dell'utente e lo stato della pagina (login/registrazione)
import './Dashboard.css';
import Navbar from '../../components/navbar';
import NavbarSection from '../../components/navbarSection';
import SezioneInterventi from '../../components/sections/interventi';
import SezioneCalendario from '../../components/sections/calendario';
import SezioneOrto from '../../components/sections/orto';
import SezioneZone from '../../components/sections/zone';
import SezioneMagazzino from '../../components/sections/magazzino';
import SezioneClienti from '../../components/sections/clienti';
import BoxMeteo from '../../components/sections/boxMeteo';

export default function Dashboard({ utente, onLogout }) {
  const [sezioneAttiva, setSezioneAttiva] = useState('interventi');

  return (
    <div id="dashboard">
      <Navbar utente={utente} onLogout={onLogout} />
      <NavbarSection sezioneAttiva={sezioneAttiva}
        utente={utente}
        onSelezionaSezione={setSezioneAttiva}
      />

      <main className="dashboard-content">
        {sezioneAttiva === 'interventi' && <SezioneInterventi utente={utente} /> }
        {sezioneAttiva === 'calendario' && <SezioneCalendario utente={utente} />} 
        {sezioneAttiva === 'orto' && <SezioneOrto utente={utente} />} 
        {sezioneAttiva === 'magazzino' && <SezioneMagazzino utente={utente} />} 
        {sezioneAttiva === 'zone' && <SezioneZone utente={utente} />} 
        {utente.ruolo==="Professionista" && sezioneAttiva === 'clienti' && <SezioneClienti utente={utente} />}
      </main>

    </div>
  );
}