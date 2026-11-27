import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import './navbarSection.css';


//I nomi dei componenti devono iniziare con la lettera maiuscola, altrimenti non vengono riconosciuti come componenti React.
function NavbarSection() {
  return (
    <>
      <Navbar className="navbarSection" bg="dark" data-bs-theme="dark">
        <Container>
          <Nav className="me-auto">
            <Nav.Link className="sezione">🚦 Interventi</Nav.Link>
            <Nav.Link className="sezione">📅 Calendario Lavori</Nav.Link>
            <Nav.Link className="sezione">📍 Zone</Nav.Link>
            <Nav.Link className="sezione">🔧 Magazzino attrezzi</Nav.Link>
            <Nav.Link className="sezione">🌽 Modulo Orto</Nav.Link>
          </Nav>
        </Container>
      </Navbar>
    </>
  );
}

export default NavbarSection;