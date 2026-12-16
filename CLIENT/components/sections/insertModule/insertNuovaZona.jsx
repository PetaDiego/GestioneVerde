import { useState, useCallback, useEffect} from 'react';
import './insertStyle.css';

export default function InsertZona({ isOpen, onClose, utente, onSuccess }) {
  

  const [nome, setNome] = useState('');
  const [tipologiaVegetazione, setTipologiaVegetazione] = useState('');
  const [superficieMq, setSuperficieMq] = useState('');
  const [esposizioneSolare, setEsposizioneSolare] = useState('Pieno Sole');
  const [descrizione, setDescrizione] = useState('');
  const [id_cliente, setIdCliente] = useState('');
  const [id_utente, setIdUtente] = useState ('');

  //Caricamento dei clienti da mostrare all'utente
  const [clienti, setClienti]=useState([]);
  const [erroreClienti, setErroreClienti] = useState('');

  const caricaClienti = useCallback(async (filtri = {}) => {
      const token = localStorage.getItem('token');
  
      const params = new URLSearchParams();
      if (filtri.id_cliente) params.append('id_cliente', filtri.id_cliente);
      if (filtri.nome_cliente) params.append('nome_cliente', filtri.nome_cliente);
      if (filtri.cognome_cliente) params.append('cognome_cliente', filtri.cognome_cliente);
      
      const queryString = params.toString();
      const url = `http://localhost:3000/api/cliente${queryString ? `?${queryString}` : ''}`;
  
      try {
      const response = await fetch(url, {
      method: 'GET',
      headers: {
          Authorization: `Bearer ${token}`
          }
      });
  
      const data = await response.json();
  
      if (!response.ok) {
          setErroreClienti(data.errore || 'Errore nel caricamento degli interventi');
          return;
      }

      setClienti(data);

      } catch (err) {
          console.error('Errore di rete:', err);
          setErroreClienti('Impossibile contattare il server');
      }
      }, 
  []);

  useEffect(() => {
      caricaClienti();
  }, [caricaClienti]);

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
          descrizione,
          superficie_mq: superficieMq === '' ? null : Number(superficieMq),
          esposizione_solare: esposizioneSolare,
          id_utente,
          tipo_vegetazione: tipologiaVegetazione,
          id_cliente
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
      setDescrizione('');
      setIdCliente('');
      setIdUtente('');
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
            <b>❌</b>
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

          {utente.ruolo==="Professionista" && 
            <label className="campo">
                Cliente *
                {clienti.length === 0 && <p className="sottotitolo">Non hai clienti registrati.</p>}
                {erroreClienti && <p className="errore">{erroreClienti}</p>}
                <select className="input" value={id_cliente} onChange={(e) => {setIdCliente(e.target.value);}} required >
                    <option value="">-- Seleziona uno dei tuoi clienti --</option>
                    {clienti.map((cliente) => (
                        <option key={cliente.id_cliente} value={cliente.id_cliente}>
                            {cliente.nome_cliente} {cliente.cognome_cliente}
                        </option>
                    ))}
                </select>
            </label>
          }

          <label className="campo">
            Note Aggiuntive
            <textarea
              rows="3"
              placeholder="Punti d'acqua, tipologia terreno, pendenze..."
              value={descrizione}
              onChange={(e) => setDescrizione(e.target.value)}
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