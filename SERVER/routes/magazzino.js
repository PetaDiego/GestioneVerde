const express = require('express');
const router = express.Router();
const db = require('../config/db');
const verificaToken = require('../middleware/auth'); // usa il tuo middleware JWT

// POST /api/magazzino - per fare richieste di tipo POST: inserire un nuovo attrezzo nel database
router.post('/', verificaToken, async (req, res) => {
  const {
    nome_attrezzo,
    stato,
    note
  } = req.body;

  // L'id dell'utente arriva dal JWT decodificato dal middleware
  const idUtente = req.utente?.id_utente;

  if (!nome_attrezzo) {
    return res.status(400).json({ errore: 'Nome attrezzo obbligatorio' });
  }

  try {
    // Adatta i nomi delle colonne (es. Attrezzo, stato, ecc.) alle tue tabelle reali su MySQL
    const [risultato] = await db.query(
      `INSERT INTO Attrezzo 
        (nome_attrezzo, stato, note, id_utente)
       VALUES (?, ?, ?, ?)`,
      [nome_attrezzo, stato || 'Disponibile', note || null, idUtente]
    );

    res.status(201).json({
      messaggio: 'Attrezzo salvato con successo',
      id_attrezzo: risultato.insertId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errore: 'Errore durante il salvataggio dell’attrezzo' });
  }
});

// GET /api/magazzino?stato=...&id_utente=... per fare richieste di tipo GET: leggere gli attrezzi dal database con filtri
router.get('/', verificaToken, async (req, res) => {
  const { stato, id_utente } = req.query;
  const idUtente=req.utente.id_utente;

  let sql = `
    SELECT 
      a.id_attrezzo,
      a.nome_attrezzo,
      a.stato,
      a.note,
      a.id_utente
    FROM Attrezzo a
    WHERE a.id_utente=?
  `;
  const params = [Number(idUtente)];

  if (stato) {
    sql += ' AND a.stato = ?';
    params.push(stato);
  }

  if (id_utente) {
    sql += ' AND a.id_utente = ?';
    params.push(Number(id_utente));
  }

  sql += ' ORDER BY a.id_attrezzo DESC';

  try {
    const [righe] = await db.query(sql, params);
    res.json(righe);
  } catch (err) {
    console.error('Errore GET /api/magazzino:', err.code, err.sqlMessage || err.message);
    res.status(500).json({ errore: 'Errore durante la lettura dal database' });
  }
});

// PUT /api/magazzino/:id/stato per aggiornare lo stato di un attrezzo esistente
router.put('/:id/stato', verificaToken, async (req, res) => {
  const idAttrezzo = Number(req.params.id);
  const { stato } = req.body;
  const statiValidi = ['Disponibile', 'In Manutenzione'];

  if (!idAttrezzo) {
    return res.status(400).json({ errore: 'ID attrezzo non valido' });
  }

  if (!statiValidi.includes(stato)) {
    return res.status(400).json({ errore: 'Stato attrezzo non valido' });
  }

  try {
    // Query di aggiornamento dello stato dell'intervento nel database
    const [risultato] = await db.query(
      `UPDATE Attrezzo 
        SET stato = ?
        WHERE id_attrezzo = ?`,
      [
        stato,
        idAttrezzo
      ]
    );

    res.status(200).json({
      messaggio: 'Stato attrezzo aggiornato con successo',
      id_attrezzo: idAttrezzo,
      stato
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errore: 'Errore durante l’aggiornamento dello stato dell’attrezzo' });
  }
});

// DELETE /api/magazzino/:id/delete per eliminare un attrezzo esistente
router.delete('/:id/delete', verificaToken, async (req, res) => {
  const idAttrezzo=Number(req.params.id); // Converti l'id in numero

  if (!idAttrezzo) {
    return res.status(400).json({ errore: 'ID attrezzo non valido' });
  }

  try {
    // Query di eliminazione dell'attrezzo dal database
    const [risultato] = await db.query(
      `DELETE FROM Attrezzo 
        WHERE id_attrezzo = ?`,
      [
        idAttrezzo
      ]
    );

    res.status(200).json({
      messaggio: 'Attrezzo eliminato con successo',
      id_attrezzo: idAttrezzo
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errore: 'Errore durante l’eliminazione dell’attrezzo' });
  }
});

module.exports = router;
