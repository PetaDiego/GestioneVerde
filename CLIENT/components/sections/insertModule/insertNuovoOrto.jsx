import { useState, useEffect } from 'react';
import './insertIntervento.css';

export default function InsertOrto({ isOpen, onClose, onSuccess }) {
  const [varieta, setVarieta] = useState('');
  const [idZona, setIdZona] = useState('');
  const [zone, setZone] = useState([]);
  const [dataSemina, setDataSemina] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [cicloMaturazione, setCicloMaturazione] = useState(60);
  const [noteCulturali, setNoteCulturali] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    const caricaZone = async () => {
      const token = localStorage.getItem('token');
      try {
        const response = await fetch('http://localhost:3000/api/zone', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setZone(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Errore nel caricamento delle zone:', err);
      }
    };

    caricaZone();
  }, [isOpen]);

  // Calcola la data stimata di raccolta (YYYY-MM-DD)
  const calcolaDataRaccolta = () => {
    if (!dataSemina) return '';
    const data = new Date(`${dataSemina}T00:00:00`);
    if (Number.isNaN(data.getTime())) return '';
    data.setDate(data.getDate() + (Number(cicloMaturazione) || 0));
    const anno = data.getFullYear();
    const mese = String(data.getMonth() + 1).padStart(2, '0');
    const giorno = String(data.getDate()).padStart(2, '0');
    return `${anno}-${mese}-${giorno}`;
  };

  const dataStimataRaccolta = calcolaDataRaccolta();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem('token');

    try {
      const response = await fetch('http://localhost:3000/api/orti', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          varieta,
          id_zona: Number(idZona),
          data_semina: dataSemina,
          giorni_maturazione: cicloMaturazione === '' ? null : Number(cicloMaturazione),
          data_raccolta_prevista: dataStimataRaccolta || null,
          note: noteCulturali,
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

      setVarieta('');
      setIdZona('');
      setDataSemina(new Date().toISOString().split('T')[0]);
      setCicloMaturazione(60);
      setNoteCulturali('');
      onClose();
    } catch (err) {
      console.error('Errore di rete:', err);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="h3">🌾 Nuova Coltura / Semina Orto</h3>
          <button type="button" className="btn-close" onClick={onClose}>
            <b>✕</b>
          </button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          <label className="campo">
            Varietà Vegetale / Ortaggio *
            <input
              className="input"
              type="text"
              placeholder="es. Pomodori, Zucchine, Insalata"
              value={varieta}
              onChange={(e) => setVarieta(e.target.value)}
              required
            />
          </label>

          <label className="campo">
            Zona / Bancale Orto *
            <select
              className="input"
              value={idZona}
              onChange={(e) => setIdZona(e.target.value)}
              required
            >
              <option value="">-- Seleziona Zona --</option>
              {zone.map((zona) => (
                <option key={zona.id} value={zona.id}>
                  {zona.nome}
                </option>
              ))}
            </select>
          </label>

          <div className="modal-row">
            <label className="campo">
              Data Semina / Trapianto *
              <input
                className="input"
                type="date"
                value={dataSemina}
                onChange={(e) => setDataSemina(e.target.value)}
                required
              />
            </label>

            <label className="campo">
              Ciclo Maturazione (Giorni)
              <input
                className="input"
                type="number"
                min="0"
                value={cicloMaturazione}
                onChange={(e) => setCicloMaturazione(e.target.value)}
              />
            </label>
          </div>

          {dataStimataRaccolta && (
            <div
              style={{
                backgroundColor: '#ebf9ee',
                color: '#166534',
                padding: '12px 14px',
                borderRadius: '10px',
                fontWeight: 600,
                fontSize: '14px',
              }}
            >
              🎯 Data Stimata di Raccolta: {dataStimataRaccolta}
            </div>
          )}

          <label className="campo">
            Note Culturali
            <textarea
              rows="3"
              placeholder="Distanza tra le file, concimazione biologica, pacciamatura..."
              value={noteCulturali}
              onChange={(e) => setNoteCulturali(e.target.value)}
            />
          </label>

          <div className="modal-actions">
            <button className="cancel-button" type="button" onClick={onClose}>
              Annulla
            </button>
            <button className="send-button" type="submit">
              Registra Coltura
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}