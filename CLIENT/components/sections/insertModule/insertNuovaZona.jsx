import { useState } from 'react';
import './insertIntervento.css';

export default function InsertZona({ isOpen, onClose, onSuccess }) {
  const [nome, setNome] = useState('');
  const [tipologiaVegetazione, setTipologiaVegetazione] = useState('');
  const [superficieMq, setSuperficieMq] = useState('');
  const [esposizioneSolare, setEsposizioneSolare] = useState('Pieno Sole');
  const [noteAggiuntive, setNoteAggiuntive] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('token');

    try {
      const response = await fetch('http://localhost:3000/api/zone', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          nome,
          tipologia_vegetazione: tipologiaVegetazione,
          superficie_mq: superficieMq === '' ? null : Number(superficieMq),
          esposizione_solare: esposizioneSolare,
          note: noteAggiuntive,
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
      setTipologiaVegetazione('');
      setSuperficieMq('');
      setEsposizioneSolare('Pieno Sole');
      setNoteAggiuntive('');
      onClose();
    } catch (err) {
      console.error('Errore di rete:', err);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="h3">Crea Nuova Zona Verde</h3>
          <button type="button" className="btn-close" onClick={onClose}>
            <b>✕</b>
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <label className="campo">
            Nome della Zona *
            <input
              className="input"
              type="text"
              placeholder="es. Tappeto Erboso Centrale, Siepi Perimetrali, Orto"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </label>

          <label className="campo">
            Tipologia Vegetazione *
            <input
              className="input"
              type="text"
              placeholder="es. Prato rustico, Bosso, Rose, Pomodori e aromatiche"
              value={tipologiaVegetazione}
              onChange={(e) => setTipologiaVegetazione(e.target.value)}
              required
            />
          </label>

          <div className="modal-row">
            <label className="campo">
              Superficie (mq)
              <input
                className="input"
                type="number"
                min="0"
                placeholder="es. 250"
                value={superficieMq}
                onChange={(e) => setSuperficieMq(e.target.value)}
              />
            </label>

            <label className="campo">
              Esposizione Solare
              <select
                className="input"
                value={esposizioneSolare}
                onChange={(e) => setEsposizioneSolare(e.target.value)}
              >
                <option value="Pieno Sole">☀️ Pieno Sole</option>
                <option value="Mezz'ombra">⛅ Mezz&apos;ombra</option>
                <option value="Ombra">🌳 Ombra</option>
              </select>
            </label>
          </div>

          <label className="campo">
            Note Aggiuntive
            <textarea
              rows="3"
              placeholder="Punti d'acqua, tipologia terreno, pendenze..."
              value={noteAggiuntive}
              onChange={(e) => setNoteAggiuntive(e.target.value)}
            />
          </label>

          <div className="modal-actions">
            <button className="cancel-button" type="button" onClick={onClose}>
              Annulla
            </button>
            <button className="send-button" type="submit">
              Salva Zona
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}