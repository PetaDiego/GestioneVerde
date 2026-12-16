import { useState, useEffect, useCallback  } from 'react'; 
// crea memoria del componente, per salvare i dati dell'utente e lo stato della pagina (login/registrazione)
import './interventi.css'
import InsertIntervento from './insertModule/insertNuovoIntervento.jsx'
import BoxMeteo from './boxMeteo.jsx';


export default function SezioneInterventi({ utente, onLogout }) {

    //Se utente non è autenticato rimando subito al auth page
    //const token = localStorage.getItem('token');
    //if (!token) {
        //window.dispatchEvent(new Event('auth:scaduto'));
        //return;
    //}

    //Variabili usate nei filtri
    const [tipoIntervento, setTipoIntervento]=useState('');
    const [id_zona, setId_zona]=useState('');

    const [modalAperta, setModalAperta] = useState(false);

    const [interventi, setInterventi] = useState([]);
    const [errore, setErrore] = useState('');

    const [id_cliente, setIdCliente] = useState('');

    const caricaInterventi = useCallback(async (filtri = {}) => {
        setErrore('');
        const token = localStorage.getItem('token');

        const params = new URLSearchParams();
        if (filtri.stato) params.append('stato', filtri.stato);
        if (filtri.id_zona) params.append('id_zona', filtri.id_zona);
        if (filtri.data) params.append('data', filtri.data);
        if (filtri.tipoIntervento) params.append('tipoIntervento', filtri.tipoIntervento);
        if (filtri.id_cliente) params.append('id_cliente', filtri.id_cliente);

        const queryString = params.toString();
        const url = `http://localhost:3000/api/interventi${queryString ? `?${queryString}` : ''}`;

        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                setErrore(data.errore || 'Errore nel caricamento degli interventi');
                return;
            }
            setInterventi(data);
        } catch (err) {
            console.error('Errore di rete:', err);
            setErrore('Impossibile contattare il server');
        }
    }, []);

    useEffect(() => {
        caricaInterventi();
    }, [caricaInterventi]);

    const [zone, setZone] = useState([]);
    const [erroreZone, setErroreZone] = useState('');

    const caricaZone = useCallback(async (filtri = {}) => {
        setErroreZone('');
        const token = localStorage.getItem('token');
    
        const params = new URLSearchParams();
        if (filtri.id_utente) params.append('id_utente', filtri.id_utente);
        if (filtri.id_zona) params.append('id_zona', filtri.id_zona);
        if (filtri.superfice) params.append('superfice', filtri.superfice);
    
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
        caricaZone();
    }, [caricaZone]);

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


    function completaTask(id_task) {
        
        const token = localStorage.getItem('token');

        fetch(`http://localhost:3000/api/interventi/${id_task}/completa`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.errore) {
                setErrore(data.errore);
            } else {
                // Ricarica gli interventi dopo aver completato un task
                caricaInterventi();
            }
        })
        .catch(err => {
            console.error('Errore di rete:', err);
            setErrore('Impossibile contattare il server');
        });
    }

    function GiorniScadenza(data_programmata) {
        const oggi = new Date();
        const dataIntervento = new Date(data_programmata);
        const differenza = dataIntervento - oggi;
        const giorni = Math.ceil(differenza / (1000 * 60 * 60 * 24));
        return giorni;
    }

    const scaduti = [];
    const scadenzaImminente = [];
    const scadenzaLunga = [];

    interventi.forEach((task)=> {
        //console.log(task.attrezzi);
        if(task.stato=='Completato') {
            return; // Ignora i task completati
        }
        const gg = GiorniScadenza(task.data_programmata);
        if (gg < 0) {
            scaduti.push(task);
        } else if (gg <= 2) {
            scadenzaImminente.push(task);
        } else {
            scadenzaLunga.push(task);
        }
    });
    //console.log('Scaduti:', scaduti);
    //console.log('Scadenza Imminente:', scadenzaImminente);
    //console.log('Scadenza Lunga:', scadenzaLunga);
    function eliminaTask(id_task) {
        const token = localStorage.getItem('token');

        fetch(`http://localhost:3000/api/interventi/${id_task}/elimina`, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            }
        })
        .then(response => response.json())
        .then(data => {
            if (data.errore) {
                setErrore(data.errore);
            } else {
                // Ricarica gli interventi dopo aver eliminato un task
                caricaInterventi();
            }
        })
        .catch(err => {
            console.error('Errore di rete:', err);
            setErrore('Impossibile contattare il server');
        });
    }

    // Serve per i filtri, appena una tra le 3 variabili cambia viene chiamato il carica interventi 
    // per applicare subito i filitr
    useEffect(() => {
        caricaInterventi({ id_zona, tipoIntervento, id_cliente });
    }, [id_zona, tipoIntervento, id_cliente, caricaInterventi]);

    return (
        <div id="interventi">

            <BoxMeteo />

            <div id="Contenitore-titolo-button">
                <div id="ContenitoreTitolo">
                    <h2 className='titolo'>🚦 Semaforo Interventi & Scadenze</h2>
                    <p className="sottotitolo">Pianifica le attività di cura del verde con priorità semaforica automatica.</p>
                </div>

                {/*quando premo il bottone modalAperta diventa true*/}
                <button type="button" className="taskButton" onClick={() => setModalAperta(true)}>
                    <b>+ Nuovo task</b>
                </button>

                
                <InsertIntervento
                    //all inzio modalAperta=false, quindi isOpen è false
                    isOpen={modalAperta}
                    onClose={() => setModalAperta(false)}
                    onSuccess={(data) => {
                        caricaInterventi(); // Ricarica gli interventi dopo l'inserimento
                    }}
                    utente={utente}
                />
            </div>

            {errore && <p className="errore">{errore}</p>}

            {/* Spazio dei filtri, per selezione filtri */}
            <div className='container-filtri'>

                {utente.ruolo==="Professionista" ?
                    <label className="filtro">
                        Cliente: 
                        {/*zone.length === 0 && <p className="errore">Non hai zone registrate. Crea una zona!</p>*/}
                        {erroreClienti && <p className="errore">{erroreClienti}</p>}
                        <select className="input-select" value={id_cliente} onChange={(e) => setIdCliente(e.target.value)} >
                            <option value="">-- Seleziona uno dei tuoi clienti --</option>
                            {clienti.map((cliente) => (
                                <option key={cliente.id_cliente} value={cliente.id_cliente}>
                                    {cliente.nome_cliente} {cliente.cognome_cliente}
                                </option>
                            ))}
                        </select>
                    </label>

                    :
                    <label className="filtro">
                        Zona: 
                        {/*zone.length === 0 && <p className="errore">Non hai zone registrate. Crea una zona!</p>*/}
                        {erroreZone && <p className="errore">{erroreZone}</p>}
                        <select className="input-select" value={id_zona} onChange={(e) => setId_zona(e.target.value)} >
                            <option value="">-- Seleziona una delle tue zone --</option>
                            {zone.map((zona) => (
                                <option key={zona.id_zona} value={zona.id_zona}>
                                    {zona.nome_zona}
                                </option>
                            ))}
                        </select>
                    </label>
                }
                

                <label className="filtro">
                    Tipologia intervento:
                    <input type='text' placeholder="Taglio / Potatura / ..." className="input-text" value={tipoIntervento} onChange={(e) => setTipoIntervento(e.target.value)}></input>
                </label>

            </div>



            <div className="cardContainer">
                <div className="card" id="scaduti">
                    <div className="cardHeader">   
                        <h3 className="titoloCard">Scaduti:</h3>
                    </div>
                    
                    {/*Controllo se ci sono task scaduti, se non ci sono stampo un messaggio*/}
                    {scaduti.length === 0 ? (
                        <div className="nessunTaskContainer">
                            <p className="nessunTask">🍾</p>
                            <p className="nessunTask">Nessun task scaduto</p>
                            <button type="button" className="nessunTask-Button" onClick={() => setModalAperta(true)}>
                                <b>+ Nuovo task</b>
                            </button>
                        </div>
                        
                    ) : (
                        scaduti.map((item) => (
                            <div className="cardBody" key={item.id_task}>
                                <div className="titleTaskContainer"> 
                                    <h4 className="titoloTask"><strong>{item.titolo}</strong></h4> 
                                    <p className="categoriaTask">🌲 {item.categoria}</p>
                                </div>
                                
                                <p className="paraTask">🌳 Zona: <b>{item.nome_zona}</b></p>
                                <p className="paraTask">📅 Data programmata: <b>{new Date(item.data_programmata).toLocaleDateString()}</b></p>
                                <p className="paraTask">🔁 Ripetizione: <b>{item.periodicita} giorni</b></p>
                                <p className="paraTask">📕 Descrizione: <b>{item.descrizione}</b></p>
                                <p className="paraTask">🛠️ Attrezzi: <b>{item.attrezzi}</b></p>
                                {utente.ruolo==="Professionista" && (
                                    <p className="paraTask">🧑‍💼 Cliente: <b>{item.nome_cliente} {item.cognome_cliente}</b></p>
                                ) }
                                <p className="paraScadenza">⚠️ Scaduto da: <b>{ GiorniScadenza(item.data_programmata) * -1 } giorni</b></p>
                                <hr className="hrTask"></hr>
                                <button className="completeTask" type="button" onClick={() => completaTask(item.id_task)}><b>✅ FATTO</b></button>
                                <button className="deleteTask" type="button" onClick={() => eliminaTask(item.id_task)}><b>❌ ELIMINA</b></button>
                            </div>
                        ))
                    )}
                </div>

                <div className="card" id="scadenzaImminente">
                    <h3 className="titoloCard">In scadenza: </h3>

                    {/*Controllo se ci sono task con scadenza imminente, se non ci sono stampo un messaggio*/}
                    {scadenzaImminente.length === 0 ? (
                        <div className="nessunTaskContainer">
                            <p className="nessunTask">👍</p>
                            <p className="nessunTask">Nessun task con scadenza a breve</p>
                            <button type="button" className="nessunTask-Button" onClick={() => setModalAperta(true)}>
                                <b>+ Nuovo task</b>
                            </button>
                        </div>
                    ) : (
                        scadenzaImminente.map((item) => (
                            <div className="cardBody" key={item.id_task}>
                                <div className="titleTaskContainer"> 
                                    <h4 className="titoloTask"><strong>{item.titolo}</strong></h4> 
                                    <p className="categoriaTask">🌲 {item.categoria}</p>
                                </div>
                                
                                <p className="paraTask">🌳 Zona: <b>{item.nome_zona}</b></p>
                                <p className="paraTask">📅 Data programmata: <b>{new Date(item.data_programmata).toLocaleDateString()}</b></p>
                                <p className="paraTask">📕 Descrizione: <b>{item.descrizione}</b></p>
                                <p className="paraTask">🔁 Ripetizione: <b>{item.periodicita} giorni</b></p>
                                <p className="paraTask">🛠️ Attrezzi: <b>{item.attrezzi}</b></p>
                                {utente.ruolo==="Professionista" && (
                                    <p className="paraTask">🧑‍💼 Cliente: <b>{item.nome_cliente} {item.cognome_cliente}</b></p>
                                ) }
                                <p className="paraScadenza" id="giorniScadenzaImminente">Scade tra: <b>{ GiorniScadenza(item.data_programmata) } giorni</b></p>
                                <hr className="hrTask"></hr>
                                <button className="completeTask" type="button" onClick={() => completaTask(item.id_task)}><b>✅ FATTO</b></button>
                                <button className="deleteTask" type="button" onClick={() => eliminaTask(item.id_task)}><b>❌ ELIMINA</b></button>
                            </div>
                        ))
                    )}
                </div>

                <div className="card" id="scadenzaLunga">
                    <h3 className="titoloCard">Interventi regolari: </h3>

                    {/*Controllo se ci sono task con scadenza lunga, se non ci sono stampo un messaggio*/}
                    {scadenzaLunga.length === 0 ? (
                        <div className="nessunTaskContainer">
                            <p className="nessunTask">🎉</p>
                            <p className="nessunTask">Nessun task con scadenza lunga</p>
                            <button type="button" className="nessunTask-Button" onClick={() => setModalAperta(true)}>
                                <b>+ Nuovo task</b>
                            </button>
                        </div>
                    ) : (
                        scadenzaLunga.map((item) => (
                            <div className="cardBody" key={item.id_task}>
                                <div className="titleTaskContainer"> 
                                    <h4 className="titoloTask"><strong>{item.titolo}</strong></h4> 
                                    <p className="categoriaTask">🌲 {item.categoria}</p>
                                </div>
                                
                                <p className="paraTask">🌳 Zona: <b>{item.nome_zona}</b></p>
                                <p className="paraTask">📅 Data programmata: <b>{new Date(item.data_programmata).toLocaleDateString()}</b></p>
                                <p className="paraTask">🔁 Ripetizione: <b>{item.periodicita} giorni</b></p>
                                <p className="paraTask">📕 Descrizione: <b>{item.descrizione}</b></p>
                                <p className="paraTask">🛠️ Attrezzi: <b>{item.attrezzi}</b></p>
                                {utente.ruolo==="Professionista" && (
                                    <p className="paraTask">🧑‍💼 Cliente: <b>{item.nome_cliente} {item.cognome_cliente}</b></p>
                                ) }
                                <p className="paraScadenza" id="giorniScadenzaLunga">Scade tra: <b>{ GiorniScadenza(item.data_programmata) } giorni</b></p>
                                <hr className="hrTask"></hr>
                                <button className="completeTask" type="button" onClick={() => completaTask(item.id_task)}><b>✅ FATTO</b></button>
                                <button className="deleteTask" type="button" onClick={() => eliminaTask(item.id_task)}><b>❌ ELIMINA</b></button>
                            </div>
                        ))    
                    )}
                </div>

            </div>

        </div>
    );
}