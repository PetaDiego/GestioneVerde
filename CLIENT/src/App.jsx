import { useState, useEffect } from 'react';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import './App.css';

function App() {
  const [utente, setUtente] = useState(null);

  useEffect(() => {
    const tokenSalvato = localStorage.getItem('token');
    const utenteSalvato = localStorage.getItem('utente');
    if (tokenSalvato && utenteSalvato) {
      setUtente(JSON.parse(utenteSalvato));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('utente');
    setUtente(null);
  };

  if (utente) {
    return <Dashboard utente={utente} onLogout={handleLogout} />;
  }
  return <AuthPage onLoginSuccess={(user) => setUtente(user)} />;

}

export default App;
