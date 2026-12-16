const express = require('express');
const router = express.Router();
const db = require('../config/db');
const verificaToken = require('../middleware/auth'); // usa il tuo middleware JWT

// POST /api/orto - per fare richieste di tipo POST: inserire una nuova coltura nel database
router.post('/', verificaToken, async (req, res) => {
  const {
    titolo,
    data_programmata,
    giorni_maturazione,
    id_zona,
  } = req.body;

  if (!titolo || !data_programmata || !giorni_maturazione || !id_zona) {
    return res.status(400).json({
      errore: 'Nome ortaggio, zona, data di semina e giorni di maturazione sono obbligatori',
    });
  }

  const giorniNum = Number(giorni_maturazione);
  const [anno, mese, giorno] = String(data_programmata).slice(0, 10).split('-').map(Number);
  const d = new Date(Date.UTC(anno, mese - 1, giorno + giorniNum));
  const dataRaccoltaCalcolata = d.toISOString().slice(0, 10);

  try {
    const [risultato] = await db.query(
      `INSERT INTO Task
        (titolo, categoria, data_programmata, periodicita, stato, giorni_maturazione, data_raccolta_prevista, id_zona)
       VALUES (?, 'Semina', ?, 0, 'Da fare', ?, ?, ?)`,
      [
        titolo,
        String(data_programmata).slice(0, 10),
        giorniNum,
        dataRaccoltaCalcolata,
        Number(id_zona),
      ]
    );

    res.status(201).json({
      messaggio: 'Coltura salvata con successo',
      id_task: risultato.insertId,
      data_raccolta_prevista: dataRaccoltaCalcolata,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errore: 'Errore durante il salvataggio della coltura' });
  }
});

// GET /api/orto?stato=...&id_zona=...&data=... per fare richieste di tipo GET: leggere le colture dal database con filtri
router.get('/', verificaToken, async (req, res) => {
  const { stato, id_zona, data, id_cliente } = req.query;
  const idUtente = req.utente.id_utente;

  if (!idUtente) {
    return res.status(401).json({ errore: 'Utente non autenticato' });
  }

  const ruolo = req.utente.ruolo;

  let selectCliente = ``;
  let joinCliente = ``;

  if (ruolo === 'Professionista') {
    selectCliente = `,
        z.id_cliente,
        c.nome_cliente,
        c.cognome_cliente,
        c.telefono_cliente,
        c.mail_cliente`;
    joinCliente = '\n LEFT JOIN Cliente c ON z.id_cliente = c.id_cliente';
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
      z.nome_zona ${selectCliente}
    FROM Task t
    LEFT JOIN Zona z ON t.id_zona = z.id_zona ${joinCliente}
    WHERE z.id_utente = ?
      AND (
        t.categoria = 'Semina'
        OR t.giorni_maturazione IS NOT NULL
        OR t.data_raccolta_prevista IS NOT NULL
      )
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

  if (id_cliente) {
    sql += ' AND z.id_cliente = ?';
    params.push(id_cliente);
  }

  sql += ' ORDER BY COALESCE(t.data_raccolta_prevista, t.data_programmata) ASC, t.id_task DESC';

  try {
    const [righe] = await db.query(sql, params);
    res.json(righe);
  } catch (err) {
    console.error('Errore GET /api/orto:', err.code, err.sqlMessage || err.message);
    res.status(500).json({ errore: 'Errore durante la lettura dal database' });
  }
});

// PUT /api/orto/:id/raccolta per segnare una coltura come raccolta/completata
router.put('/:id/raccolta', verificaToken, async (req, res) => {
  const { id } = req.params;
  const idTask = Number(id); // Converti l'id in numero

  // L'id dell'utente arriva dal JWT decodificato dal middleware
  const idUtente = req.utente?.id_utente;

  if (!id || !idTask) {
    return res.status(400).json({ errore: 'ID coltura non valido' });
  }

  try {
    const [righe] = await db.query(
      `SELECT 
        id_task
       FROM Task
       WHERE id_task = ?`,
      [idTask]
    );

    if (righe.length === 0) {
      return res.status(404).json({ errore: 'Coltura non trovata' });
    }

    await db.query(
      `UPDATE Task
       SET stato = 'Completato'
       WHERE id_task = ?`,
      [idTask]
    );

    res.json({
      messaggio: 'Coltura segnata come raccolta',
    });
  } catch (err) {
    console.error('Errore PUT /api/orto:', err.code, err.sqlMessage || err.message);
    res.status(500).json({ errore: 'Errore durante aggiornamento della coltura' });
  }
});

// DELETE /api/orto/:id/elimina per eliminare una coltura esistente
router.delete('/:id/elimina', verificaToken, async (req, res) => {
  const { id } = req.params;
  const idTask = Number(id); // Converti l'id in numero

  // L'id dell'utente arriva dal JWT decodificato dal middleware
  const idUtente = req.utente?.id_utente;

  if (!id || !idTask) {
    return res.status(400).json({ errore: 'ID coltura non valido' });
  }

  try {
    // Query di eliminazione della coltura dal database
    const [risultato] = await db.query(
      `DELETE FROM Task 
       WHERE id_task = ?`,
      [idTask]
    );

    res.status(200).json({
      messaggio: 'Coltura eliminata con successo',
      id_task: idTask,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errore: 'Errore durante l’eliminazione della coltura.' });
  }
});

module.exports = router;