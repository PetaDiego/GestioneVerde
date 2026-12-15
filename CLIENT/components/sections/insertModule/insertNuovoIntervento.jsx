import { useState, useEffect, useCallback} from 'react'; 
// crea memoria del componente, per salvare i dati dell'utente e lo stato della pagina (login/registrazione)
import './insertStyle.css'


export default function InsertIntervento({ isOpen, onClose, onSuccess, utente}) {

    const [titolo, setTitolo] = useState('');
    const [id_zona, setZonaId] = useState('');
    const [categoria, setCategoria] = useState('Taglio');
    const [data_programmata, setDataProgrammata] = useState('');
    const [periodicita, setPeriodicita] = useState(0);
    const [descrizione, setDescrizione] = useState('');
    const [id_cliente, setIdCliente] = useState('');

    //Caricamento dei clienti per visualizzazione utente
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

    //Va messo prima del reuturn, null nell' if(!isOpen) return null; ) altrimenti non funziona
    //Funzione per prelevare le zone e gli attrezzi da database e popolare i select
    const [zone, setZone] = useState([]);
    const [erroreZone, setErroreZone] = useState('');

    const caricaZone = useCallback(async (filtri = {}) => {
        setErroreZone('');
        const token = localStorage.getItem('token');
    
        const params = new URLSearchParams();
        if (filtri.id_zona) params.append('id_zona', filtri.id_zona);
        if (filtri.superfice) params.append('superfice', filtri.superfice);
        if (filtri.id_cliente) params.append('id_cliente', filtri.id_cliente);
    
        const queryString = params.toString();
        const url = `http://localhost:3000/api/zone${queryString ? `?${queryString}` : ''}`;
    
        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
    
            const data = await response.json();
    
            if (!response.ok) {
                setErroreZone(data.errore || 'Errore nel caricamento delle zone');
                return;
            }
    
            setZone(data);
        } catch (err) {
            console.error('Errore di rete:', err);
            setErroreZone('Impossibile contattare il server');
        }
    }, []);
    
    useEffect(() => {
        if (utente.ruolo === 'Professionista') {
            if (id_cliente) {
                caricaZone({ id_cliente });
            } else {
            // Se il professionista non ha selezionato un cliente, svuota le zone finché non sceglie
                setZone([]);
            }
        } else {
            // Utente non professionista: carica le proprie zone senza filtro cliente
            caricaZone();
        }
    }, [id_cliente, utente?.ruolo, caricaZone]);


    //Recupero degli attrezzi dal database per popolare il select degli attrezzi
    const [attrezzi, setAttrezzi] = useState([]);
    const [erroreAttrezzi, setErroreAttrezzi] = useState('');

    const caricaAttrezzi = useCallback(async (filtri = {}) => {
        setErroreAttrezzi('');
        const token = localStorage.getItem('token');
    
        const params = new URLSearchParams();
        if (filtri.stato) params.append('stato', filtri.stato);
        if (filtri.id_utente) params.append('id_utente', filtri.id_utente);
    
        const queryString = params.toString();
        const url = `http://localhost:3000/api/magazzino${queryString ? `?${queryString}` : ''}`;
    
        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
    
            const data = await response.json();
    
            if (!response.ok) {
                setErroreAttrezzi(data.errore || 'Errore nel caricamento degli attrezzi');
                return;
            }
    
            setAttrezzi(data);
        } catch (err) {
            console.error('Errore di rete:', err);
            setErroreAttrezzi('Impossibile contattare il server');
        }
    }, []);
    
    useEffect(() => {
        caricaAttrezzi();
    }, [caricaAttrezzi]);
    //console.log(attrezzi);

    const [attrezziSelezionati, setAttrezziSelezionati] = useState([]);

    function popolaAttrezziSelezionati(idAttrezzo) {
        const numId = Number(idAttrezzo);
        setAttrezziSelezionati((prev) =>{
            if(prev.includes(numId)){
                return prev.filter((id) => id !== numId);
            }
            else {
                return [...prev, numId];
            }
            
        });
    }
    //console.log('Attrezzi selezionati:', attrezziSelezionati);


    
    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();

        const token = localStorage.getItem('token');
        let idsAttrezzi=[];
        if(attrezziSelezionati.length===0){
            idsAttrezzi=[];
        }
        else{
            idsAttrezzi=attrezziSelezionati;
        }
        try {
            const response = await fetch('http://localhost:3000/api/interventi', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                titolo,
                descrizione,
                categoria,
                data_programmata,
                periodicita: Number(periodicita),
                stato: 'Da fare',
                giorni_maturazione: null,
                data_raccolta_prevista: null,
                id_zona: Number(id_zona),
                idsAttrezzi,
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

                    {utente.ruolo==="Professionista" && 
                        <label className="campo">
                            Cliente 
                            {clienti.length === 0 && <p className="sottotitolo">Non hai clienti registrati.</p>}
                            {erroreClienti && <p className="errore">{erroreClienti}</p>}
                            <select className="input" value={id_cliente} onChange={(e) => {setIdCliente(e.target.value), setZonaId('');}}>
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
                        Zona Verde Associata 
                        {zone.length === 0 && <p className="sottotitolo">Seleziona prima un cliente</p>}
                        {erroreZone && <p className="errore">{erroreZone}</p>}
                        <select className="input" value={id_zona} onChange={(e) => setZonaId(e.target.value)} required>
                            <option value="">-- Seleziona una delle tue zone --</option>
                            {zone.map((zona) => (
                                <option key={zona.id_zona} value={zona.id_zona}>
                                    {zona.nome_zona}
                                </option>
                            ))}
                        </select>
                    </label>

                    <div className="modal-row">
                        <label className="campo">
                        Categoria / Tipo Intervento
                       <input
                            className="input"
                            type="text"
                            list="categorie-suggerite"
                            value={categoria}
                            onChange={(e) => setCategoria(e.target.value)}
                            placeholder="Scegli o scrivi una categoria"
                        />
                        <datalist id="categorie-suggerite">
                            <option value="Taglio" />
                            <option value="Irrigazione" />
                            <option value="Potatura" />
                            <option value="Semina" />
                        </datalist>
                        </label>

                        <label className="campo">
                        Data Programmata *
                        <input className="input"
                            type="date"
                            value={data_programmata}
                            onChange={(e) => setDataProgrammata(e.target.value)}
                            required
                        />
                        </label>
                    </div>

                    <label className="campo">
                        Attrezzo Necessario (Opzionale)
                        {attrezzi.length === 0 && <p className="sottotitolo">Non hai attrezzi registrati. </p>}
                        {erroreAttrezzi && <p className="errore">{erroreAttrezzi}</p>}
                        <div className='checkbox-grid'>
                        {attrezzi.map((attrezzo) => {
                            const idNum = Number(attrezzo.id_attrezzo);
                            return (
                                <div className="container-checkbox" key={attrezzo.id_attrezzo} >
                                    <label className="checkbox-label">
                                        <input type="checkbox" className="checkbox" value={attrezzo.id_attrezzo} 
                                        checked={attrezziSelezionati.includes(idNum)}
                                        onChange={() => popolaAttrezziSelezionati(idNum)}
                                        />
                                        {attrezzo.nome_attrezzo}
                                    </label>
                                </div>
                            );
                            })
                        }
                        </div>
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