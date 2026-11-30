// Per usare i componenti nella cartella CLIENT fare: npm install react-bootstrap bootstrap

import Container from 'react-bootstrap/Container';
import Navbar from 'react-bootstrap/Navbar';
import './navbar.css'

function navbar({ utente, onLogout }) {
  return (
    <Navbar className="bg-body-tertiary">
      <Container>
        <Navbar.Brand className="navbar-name" href="#home">🌱 Gestione <span id="verde">Verde</span></Navbar.Brand>
        
        <div className="dati-sinistra">

          <button className="role-button"><b>👨🏻‍🌾 {utente.ruolo}</b></button>
          <p className="navbar-user"><b>👤 {utente.nome_utente}</b></p>
          <button className="logout-button" onClick={onLogout}><b>🚪 Logout</b></button>

        </div>
      </Container>
    </Navbar>
  );
}

export default navbar;