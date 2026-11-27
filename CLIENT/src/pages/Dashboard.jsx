import { useState } from 'react'; 
// crea memoria del componente, per salvare i dati dell'utente e lo stato della pagina (login/registrazione)
import './Dashboard.css';
import Navbar from '../../components/navbar';
import NavbarSection from '../../components/navbarSection';

export default function Dashboard({ utente, onLogout }) {
  return (
    <div id="dashboard">
      <Navbar utente={utente} onLogout={onLogout} />
      <NavbarSection />

      <h1 style={{ color: 'blue' }}>Dashboard</h1>
      <p>Benvenuto, {utente.nome_utente}!</p>
    </div>
  );
}