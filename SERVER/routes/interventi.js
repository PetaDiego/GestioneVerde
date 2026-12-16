const express = require('express');
const router = express.Router();
const db = require('../config/db');
const verificaToken = require('../middleware/auth'); // usa il tuo middleware JWT

// POST /api/interventi - per fare richieste di tipo POST: inserire un nuovo intervento nel database
router.post('/', verificaToken, async (req, res) => {
  const {
    titolo,
    descrizione,
    categoria,
    data_programmata,
    periodicita,
    stato,
    giorni_maturazione,
    data_raccolta_prevista,
    id_zona,
    id_attrezzo,
    idsAttrezzi= [],
  } = req.body;


  if (!titolo || !data_programmata || !id_zona) {
    return res.status(400).json({ errore: 'Titolo, data programmata e zona sono obbligatori' });
  }

  try {
    
    // Adatta i nomi delle colonne (es. Intervento, id_zona, ecc.) alle tue tabelle reali su MySQL
    const [risultato] = await db.query(
      `INSERT INTO Task 
        (titolo, descrizione, categoria, data_programmata, periodicita, stato, id_zona)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        titolo,
        descrizione,
        categoria,
        data_programmata,
        Number(periodicita) || 0,
        stato,
        id_zona
      ]
    );

    const nuovoIdTask = risultato.insertId;
    console.log('Nuovo ID Task:', nuovoIdTask);
    
    if(idsAttrezzi.length > 0){
      for(const attr of idsAttrezzi){ //Metto of così attr vale esattament come l'oggetto dell'array, con in invece vale l'indice
        let nAttr=Number(attr)
        console.log("Inserisco Attrezzo:  ", nAttr)
        await db.query(
          'INSERT INTO necessita (id_task, id_attrezzo) VALUES (?, ?)',
        [nuovoIdTask, nAttr]
      );
      }
    }

    res.status(201).json({
      messaggio: 'Intervento salvato con successo',
      id_intervento: risultato.insertId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errore: 'Errore durante il salvataggio dell’intervento' });
  }
});

// GET /api/interventi?stato=...&id_zona=...&data=... per fare richieste di tipo GET: leggere gli interventi dal database con filtri
router.get('/', verificaToken, async (req, res) => {
  const { stato, id_zona, data, tipoIntervento, id_cliente} = req.query;
  const idUtente = req.utente.id_utente;

  if (!idUtente) {
    return res.status(401).json({ errore: 'Utente non autenticato' });
  }

  const ruolo=req.utente.ruolo;

  let selectCliente=``;
  let joinCliente=``;

  if(ruolo==="Professionista"){
    selectCliente=`,
        z.id_cliente,
        c.nome_cliente,
        c.cognome_cliente,
        c.telefono_cliente,
        c.mail_cliente`;
    joinCliente='\n LEFT JOIN Cliente c ON z.id_cliente = c.id_cliente'
  }


  let sql = `
    SELECT 
      t.id_task,
      t.titolo,
      t.descrizione,
      t.categoria,
      t.data_programmata,
      t.periodicita,
      t.stato,
      t.giorni_maturazione,
      t.data_raccolta_prevista,
      t.id_zona,
      z.nome_zona ${selectCliente},
      GROUP_CONCAT(DISTINCT a.nome_attrezzo ORDER BY a.nome_attrezzo SEPARATOR ', ') AS attrezzi
    FROM Task t
    LEFT JOIN Zona z ON t.id_zona = z.id_zona ${joinCliente}
    LEFT JOIN Necessita n ON n.id_task=t.id_task
    LEFT JOIN Attrezzo a ON a.id_attrezzo=n.id_attrezzo
    WHERE z.id_utente=?
  `;
  const params = [Number(idUtente)];

  

  if (stato) {
    sql += ' AND t.stato = ?';
    params.push(stato);
  }

  if (id_zona) {
    sql += ' AND t.id_zona = ?';
    params.push(Number(id_zona));
  }

  if (data) {
    sql += ' AND t.data_programmata = ?';
    params.push(data);
  }
  if (tipoIntervento) {
    sql += ' AND t.categoria LIKE ?';
    params.push(`%${tipoIntervento.trim()}%`); //trim rimuove spazi finali e iniziali alla stringa
  }
  if(id_cliente){
    sql+= 'AND z.id_cliente = ?';
    params.push(id_cliente);
  }
  //console.log('Query ricevuta:', req.query);
  //console.log('SQL:', sql, 'Params:', params);

  sql += ' GROUP BY t.id_task ORDER BY t.data_programmata ASC, t.id_task DESC';

  try {
    const [righe] = await db.query(sql, params);
    res.json(righe);
  } catch (err) {
    console.error('Errore GET /api/interventi:', err.code, err.sqlMessage || err.message);
    res.status(500).json({ errore: 'Errore durante la lettura dal database' });
  }
});

// PUT /api/interventi/:id/completa per completare un intervento esistente
router.put('/:id/completa', verificaToken, async (req, res) => {
  const { id } = req.params;
  const idTask=Number(id); // Converti l'id in numero

  // L'id dell'utente arriva dal JWT decodificato dal middleware
  const idUtente = req.utente?.id_utente;

  if (!id) {
    return res.status(400).json({ errore: 'ID intervento non valido' });
  }
  
  try {
    const [righe] = await db.query(`
      SELECT 
        periodicita
        FROM task
        WHERE id_task=?
      `, [idTask]
    );

    if(righe.length===0){
      return res.status(404).json({ errore: 'Intervento non trovato' });
    }

    const task=righe[0];
    const periodicitaGiorni=Number(task.periodicita);

    
    if(periodicitaGiorni>0){
      //Aggiorno la scadenza e rimetto in da fare.
      await db.query(
        `UPDATE Task
         SET stato = 'Da fare',
            data_programmata = DATE_ADD(data_programmata, INTERVAL ? DAY)
         WHERE id_task = ?`,
        [periodicitaGiorni, idTask]
      );

      return res.json({
        messaggio: 'Intervento riprogrammato per la prossima scadenza',
        riprogrammato: true
      });
    }

    else{
      await db.query(
        `UPDATE Task
          SET stato = 'Completato'
          WHERE id_task = ?`,
          [idTask]      
      );
    }
    res.json({
      messaggio: 'Intervento segnato come completato',
      riprogrammato: false
    });
  }
  catch (err) {
    console.error('Errore PUT /api/interventi:', err.code, err.sqlMessage || err.message);
    res.status(500).json({ errore: 'Errore durante aggiornamento del task' });
  }
});

// DELETE /api/interventi/:id/elimina per eliminare un intervento esistente
router.delete('/:id/elimina', verificaToken, async (req, res) => {
  const { id } = req.params;
  const idTask=Number(id); // Converti l'id in numero

  // L'id dell'utente arriva dal JWT decodificato dal middleware
  const idUtente = req.utente?.id_utente;

  if (!id) {
    return res.status(400).json({ errore: 'ID task non valido' });
  }

  try {
    // Query di eliminazione dell'intervento dal database
    const [risultato] = await db.query(
      `DELETE FROM Task 
        WHERE id_task = ?`,
      [
        idTask
      ]
    );

    res.status(200).json({
      messaggio: 'Task eliminato con successo',
      id_task: idTask
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errore: 'Errore durante l’eliminazione del task. ' });
  }
});

module.exports = router;
