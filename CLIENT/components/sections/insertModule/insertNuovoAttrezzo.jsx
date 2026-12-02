import { useState } from 'react'; 
// crea memoria del componente, per salvare i dati dell'utente e lo stato della pagina (login/registrazione)
import './insertIntervento.css'


export default function InsertAttrezzo({ isOpen, onClose, onSuccess }) {

    const [titolo, setTitolo] = useState('');
    const [categoria, setCategoria] = useState('Taglio');
    const [stato, setStato] = useState('Disponibile');
    const [descrizione, setDescrizione] = useState('');

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem('token');

        try {
            const response = await fetch('http://localhost:3000/api/atrezzi', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                titolo,
                categoria,
                stato,
                descrizione,
            })
            });

            const data = await response.json();

            if (!response.ok) {
            console.error(data.errore || 'Errore durante il salvataggio');
            return;
            }

            if (onSuccess) {
            onSuccess(data);
            }

            onClose();
        } catch (err) {
            console.error('Errore di rete:', err);
        }

    };


    return (

        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3 className="h3">Carica Nuovo Attrezzo</h3>
                    <button type="button" className="btn-close" onClick={onClose}>
                        <b>❌</b> 
                    </button>
                </div>

                <form className="modal-form" onSubmit={handleSubmit}>
                    <label className="campo">
                        Nome Attrezzo *
                        <input className="input"
                        type="text"
                        placeholder="es. Tagliaerba Honda, Decespugliatore Stihl"
                        value={titolo}
                        onChange={(e) => setTitolo(e.target.value)}
                        required
                        />
                    </label>

                    <div className="modal-row">
                        <label className="campo">
                        Categoria
                        <select className="input" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
                            <option value="Taglio">✂️ Taglio</option>
                            <option value="Irrigazione">💧 Irrigazione</option>
                            <option value="Potatura">🌿 Potatura</option>
                            <option value="Semina">🌾 Semina</option>
                            
                        </select>
                        </label>

                        <label className="campo">
                            Stato Iniziale
                            <select className="input" value={stato} onChange={(e) => setStato(e.target.value)}>
                                <option value="Disponibile">✅ Disponibile</option>
                                <option value="In Manutenzione">🛠️ In Manutenzione</option>
                            </select>
                        </label>
                    </div>

                    <label className="campo">
                        Note
                        <textarea
                        rows="3"
                        placeholder="Data ultimo tagliando, affilatura lame, note di manutenzione..."
                        value={descrizione}
                        onChange={(e) => setDescrizione(e.target.value)}
                        />
                    </label>

                    <div className="modal-actions">
                        <button className="cancel-button" type="button" onClick={onClose}>
                            Annulla
                        </button>
                        <button className="send-button" type="submit">Salva Attrezzo</button>
                    </div>
                </form>
            </div>
        </div>

    );
}