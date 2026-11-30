const express = require('express');
const router = express.Router();
const db = require('../config/db');
const verificaToken = require('../middleware/auth'); // usa il tuo middleware JWT

// POST /api/interventi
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
    id_zona
  } = req.body;

  // L'id dell'utente arriva dal JWT decodificato dal middleware
  const idUtente = req.utente?.id_utente;

  if (!titolo || !data_programmata) {
    return res.status(400).json({ errore: 'Titolo e data programmata sono obbligatori' });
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
        periodicita,
        stato,
        id_zona
      ]
    );

    res.status(201).json({
      messaggio: 'Intervento salvato con successo',
      id_intervento: risultato.insertId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errore: 'Errore durante il salvataggio dell’intervento' });
  }
});

module.exports = router;
