import { useState } from 'react';
import './insertStyle.css';

export default function InsertCliente({ isOpen, onClose, utente, onSuccess }) {

  const [nome_cliente, setNome] = useState('');
  const [cognome_cliente, setCognome] = useState('');
  const [mail_cliente, setMail] = useState('');
  const [telefono_cliente, setTelefono] = useState('');
  const [via, setVia] = useState('');
  const [civico, setCivico] = useState('');
  const [citta, setCitta] = useState('');
  const [cap, setCap] = useState('');
  const [id_utente, setIdUtente] = useState (utente.id_utente);


  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('token');


    try {
      const response = await fetch('http://localhost:3000/api/cliente', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nome_cliente,
          cognome_cliente,
          mail_cliente,
          telefono_cliente,
          via,
          civico,
          citta,
          cap,
          id_utente
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error(data.errore || 'Errore durante il salvataggio');
        return;
      }

      if (onSuccess) {
        onSuccess(data);
      }

      setNome('');
      setCognome('');
      setMail('');
      setTelefono('');
      setVia('');
      setCivico('');
      setCitta('');
      setCap('');
      onClose();
    } catch (err) {
      console.error('Errore di rete:', err);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="h3">Crea Nuovo Cliente</h3>
          <button type="button" className="btn-close" onClick={onClose}>
            <b>❌</b>
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <label className="campo">
            Nome cliente *
            <input
              className="input"
              type="text"
              placeholder="es. Mario"
              value={nome_cliente}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </label>

          <label className="campo">
            Cognome cliente *
            <input
              className="input"
              type="text"
              placeholder="es. Rossi"
              value={cognome_cliente}
              onChange={(e) => setCognome(e.target.value)}
              required
            />
          </label>

          <label className="campo">
            Mail cliente *
            <input
              className="input"
              type="email"
              placeholder="📧 Email"
              value={mail_cliente}
              onChange={(e) => setMail(e.target.value)}
              required
            />
          </label>

          <div className="modal-row">
            <label className="campo">
              Telefono
              <input
                className="input"
                type="text"
                placeholder="es. +39 3201889876"
                value={telefono_cliente}
                onChange={(e) => setTelefono(e.target.value)}
              />
            </label>

            <label className="campo">
              Via *
              <input
                className="input"
                type="text"
                placeholder="es. Via San Riccardo"
                value={via}
                onChange={(e) => setVia(e.target.value)}
                required
              />
            </label>

            <div className='civico-cap-row'>
              <label className="campo">
                Civico *
                <input
                  className="input-small"
                  type="text"
                  placeholder="es. 4"
                  value={civico}
                  onChange={(e) => setCivico(e.target.value)}
                  required
                />
              </label>
              <label className="campo">
                Cap *
                <input
                  className="input-small"
                  type="text"
                  placeholder="es. 42222"
                  value={cap}
                  onChange={(e) => setCap(e.target.value)}
                  required
                />
              </label>
            </div>

            <label className="campo">
              Città *
              <input
                className="input"
                type="text"
                placeholder="es. Katmandu"
                value={citta}
                onChange={(e) => setCitta(e.target.value)}
                required
              />
            </label>
          </div>


          <div className="modal-actions">
            <button className="cancel-button" type="button" onClick={onClose}>
              Annulla
            </button>
            <button className="send-button" type="submit">
              Salva cliente
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}