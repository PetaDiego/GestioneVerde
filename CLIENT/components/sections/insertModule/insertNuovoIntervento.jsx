import { useState } from 'react'; 
// crea memoria del componente, per salvare i dati dell'utente e lo stato della pagina (login/registrazione)
import './insertIntervento.css'


export default function InsertIntervento({ isOpen, onClose, onSuccess }) {

    const [titolo, setTitolo] = useState('');
    const [zonaId, setZonaId] = useState('');
    const [categoria, setCategoria] = useState('Taglio');
    const [dataProgrammata, setDataProgrammata] = useState('');
    const [attrezzoId, setAttrezzoId] = useState('');
    const [periodicita, setPeriodicita] = useState(0);
    const [descrizione, setDescrizione] = useState('');

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Qui invierai i dati al backend (es. fetch POST /api/interventi con Bearer token)
        if (onSuccess) {
            onSuccess({
                titolo,
                zonaId,
                categoria,
                dataProgrammata,
                attrezzoId,
                periodicita: Number(periodicita),
                descrizione
            });
        }

        onClose();
    };


    return (

        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3 className="h3">Programma Nuovo Intervento</h3>
                    <button type="button" className="btn-close" onClick={onClose}>
                        <b>❌</b> 
                    </button>
                </div>

                <form className="modal-form" onSubmit={handleSubmit}>
                    <label className="campo">
                        Titolo Intervento *
                        <input className="input"
                        type="text"
                        placeholder="es. Taglio prato a 4 cm, Trattamento afidi"
                        value={titolo}
                        onChange={(e) => setTitolo(e.target.value)}
                        required
                        />
                    </label>

                    <label className="campo">
                        Zona Verde Associata *
                        <select className="input" value={zonaId} onChange={(e) => setZonaId(e.target.value)} required>
                            <option value="">-- Seleziona una delle tue zone --</option>
                        </select>
                    </label>

                    <div className="modal-row">
                        <label className="campo">
                        Categoria / Tipo Intervento
                        <select className="input" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                            <option value="Taglio">✂️ Taglio</option>
                            <option value="Irrigazione">💧 Irrigazione</option>
                            <option value="Potatura">🌿 Potatura</option>
                            <option value="Semina">🌾 Semina</option>
                        </select>
                        </label>

                        <label className="campo">
                        Data Programmata *
                        <input className="input"
                            type="date"
                            value={dataProgrammata}
                            onChange={(e) => setDataProgrammata(e.target.value)}
                            required
                        />
                        </label>
                    </div>

                    <label className="campo">
                        Attrezzo Necessario (Opzionale)
                        <select className="input" value={attrezzoId} onChange={(e) => setAttrezzoId(e.target.value)}>
                        <option value="">-- Nessun attrezzo (manuale) --</option>
                        </select>
                    </label>

                    <label className="campo">
                        Periodicità Riprogrammazione (Giorni)
                        <input className="input"
                        type="number"
                        min="0"
                        value={periodicita}
                        onChange={(e) => setPeriodicita(e.target.value)}
                        />
                        <small>
                        Se &gt; 0, cliccando &quot;Fatto Oggi&quot; la scadenza verrà posticipata automaticamente di N giorni rimanendo attiva.
                        </small>
                    </label>

                    <label className="campo">
                        Descrizione o Note Operative
                        <textarea
                        rows="3"
                        placeholder="Dettagli sulle lavorazioni, concimi, altezza taglio, parti da trattare..."
                        value={descrizione}
                        onChange={(e) => setDescrizione(e.target.value)}
                        />
                    </label>

                    <div className="modal-actions">
                        <button className="cancel-button" type="button" onClick={onClose}>
                            Annulla
                        </button>
                        <button className="send-button" type="submit">Salva Intervento</button>
                    </div>
                </form>
            </div>
        </div>

    );
}