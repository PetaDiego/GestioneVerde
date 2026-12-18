import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import './navbarSection.css';
import BoxMeteo from './sections/boxMeteo';



//I nomi dei componenti devono iniziare con la lettera maiuscola, altrimenti non vengono riconosciuti come componenti React.
function NavbarSection({sezioneAttiva, utente, onSelezionaSezione}) {

  return (
    <>
      <Navbar className="navbarSection" bg="dark" data-bs-theme="dark">
        <Container>
          <Nav className="me-auto">

            <button type="button" className={`sezione ${sezioneAttiva === 'interventi' ? 'sezione--active' : ''}`}
            onClick={() => onSelezionaSezione('interventi')}>🚦 Interventi</button>

            <button type="button" className={`sezione ${sezioneAttiva === 'calendario' ? 'sezione--active' : ''}`}
            onClick={() => onSelezionaSezione('calendario')}>📅 Calendario Lavori</button>

            <button type="button" className={`sezione ${sezioneAttiva === 'zone' ? 'sezione--active' : ''}`}
            onClick={() => onSelezionaSezione('zone')}>📍 Zone</button>

            <button type="button" className={`sezione ${sezioneAttiva === 'magazzino' ? 'sezione--active' : ''}`}
            onClick={() => onSelezionaSezione('magazzino')}>🔧 Magazzino attrezzi</button>

            <button type="button" className={`sezione ${sezioneAttiva === 'orto' ? 'sezione--active' : ''}`}
            onClick={() => onSelezionaSezione('orto')}>🌽 Modulo Orto</button>

            {utente.ruolo==="Professionista" && 
              <button type="button" className={`sezione ${sezioneAttiva === 'clienti' ? 'sezione--active' : ''}`}
              onClick={() => onSelezionaSezione('clienti')}>🧑‍💼 Gestione Clienti</button>
            }

          </Nav>
        </Container>
      </Navbar>

      <BoxMeteo />
    </>
  );
}

export default NavbarSection;