const express = require('express');
const router = express.Router();
const db = require('../config/db');
const verificaToken = require('../middleware/auth'); // usa il tuo middleware JWT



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
