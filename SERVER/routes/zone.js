const express = require('express');
const router = express.Router();
const db = require('../config/db');
const verificaToken = require('../middleware/auth'); // usa il tuo middleware JWT

// POST /api/interventi - per fare richieste di tipo POST: inserire un nuovo intervento nel database
router.post('/', verificaToken, async (req, res) => {
  const {
    nome_zona,
    descrizone,
    superficie_mq,
    esposizione_solare,
    id_utente,
    tipo_vegetazione,
    id_cliente
  } = req.body;


  if (!id_utente || !nome_zona) {
    return res.status(400).json({ errore: 'id dell utente che inserisce e nome della zona obbligatori' });
  }

  try {
    
    // Adatta i nomi delle colonne (es. Intervento, id_zona, ecc.) alle tue tabelle reali su MySQL
    const [risultato] = await db.query(
      `INSERT INTO Zona 
        (nome_zona, descrizone, superficie_mq, esposizione_solare, id_utente, tipo_vegetazione, id_cliente)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        nome_zona,
        descrizone,
        superficie_mq,
        esposizione_solare,
        id_utente,
        tipo_vegetazione,
        id_cliente
      ]
    );

    res.status(201).json({
      messaggio: 'Zona salvata con successo',
      id_zona: risultato.insertId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errore: 'Errore durante il salvataggio della zona' });
  }
});



// GET /api/zone?id_utente=...&id_zona=...&superfice=... per fare richieste di tipo GET: leggere le zone dal database con filtri
router.get('/', verificaToken, async (req, res) => {
  const { id_utente, id_zona, superfice } = req.query;

  let sql = `
    SELECT 
      z.id_zona, z.nome_zona, z.descrizione, z.tipo_vegetazione, z.id_utente
    FROM Zona z
    WHERE 1=1
  `;
  const params = [];

  if (id_utente) {
    sql += ' AND z.id_utente = ?';
    params.push(Number(id_utente));
  }

  if (id_zona) {
    sql += ' AND z.id_zona = ?';
    params.push(Number(id_zona));
  }

  if (superfice) {
    sql += ' AND z.superfice = ?';
    params.push(Number(superfice));
  }

  sql += ' ORDER BY z.id_zona ASC';

  try {
    const [righe] = await db.query(sql, params);
    res.json(righe);
  } catch (err) {
    console.error('Errore GET /api/zone:', err.code, err.sqlMessage || err.message);
    res.status(500).json({ errore: 'Errore durante la lettura dal database' });
  }
});

module.exports = router;
