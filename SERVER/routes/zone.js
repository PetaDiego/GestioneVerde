const express = require('express');
const router = express.Router();
const db = require('../config/db');
const verificaToken = require('../middleware/auth'); // usa il tuo middleware JWT

// POST /api/zona - per fare richieste di tipo POST: inserire un nuovo intervento nel database
router.post('/', verificaToken, async (req, res) => {

  const {
    nome,
    descrizione,
    superficie_mq,
    esposizione_solare,
    id_utente,
    tipo_vegetazione,
    idCliente
  } = req.body;

  const idUtente = req.utente?.id_utente ?? req.utente?.id;
  const idClienteFinale =
      idCliente === '' || idCliente === undefined || idCliente === null
        ? null
        : Number(idCliente);

  //console.log(idUtente);
  if (!idUtente || !nome) {
    return res.status(400).json({ errore: 'id dell utente che inserisce e nome della zona obbligatori' });
  }

  try {
    
    // Adatta i nomi delle colonne (es. Intervento, id_zona, ecc.) alle tue tabelle reali su MySQL
    const [risultato] = await db.query(
      `INSERT INTO Zona 
        (nome_zona, descrizione, superficie_mq, esposizione_solare, id_utente, tipo_vegetazione, id_cliente)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        nome,
        descrizione,
        superficie_mq,
        esposizione_solare,
        Number(idUtente),
        tipo_vegetazione,
        idClienteFinale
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



// GET /api/zone?id_cliente=...&id_zona=...&superficie_mq=...&tipo_vegetazione=... per fare richieste di tipo GET: leggere le zone dal database con filtri
router.get('/', verificaToken, async (req, res) => {
  const { id_cliente, id_zona, superficie_mq, tipo_vegetazione } = req.query;
  const idUtente=req.utente.id_utente;
  let sql = `
    SELECT 
      z.id_zona, z.nome_zona, z.descrizione, z.superficie_mq, z.esposizione_solare, z.tipo_vegetazione, z.id_utente
    FROM Zona z
    WHERE z.id_utente=?
  `;
  const params = [Number(idUtente)];

  if (id_cliente) {
    sql += ' AND z.id_cliente = ?';
    params.push(Number(id_cliente));
  }

  if (id_zona) {
    sql += ' AND z.id_zona = ?';
    params.push(Number(id_zona));
  }

  if (superficie_mq) {
    sql += ' AND z.superficie_mq = ?';
    params.push(Number(superficie_mq));
  }

  if (tipo_vegetazione) {
    sql += ' AND z.tipo_vegetazione = ?';
    params.push(Number(tipo_vegetazione));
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



// DELETE /api/zone?id_zona=... per eliminare una zona dal database 
router.delete('/:id/delete', verificaToken, async (req, res) => {
  const { id } = req.params;
  const idZona=Number(id); // Converti l'id in numero

  // L'id dell'utente arriva dal JWT decodificato dal middleware
  const idUtente = req.utente?.id_utente;

  if (!id) {
    return res.status(400).json({ errore: 'ID task non valido' });
  }

  try {
    // Query di eliminazione dell'intervento dal database
    const [risultato] = await db.query(
      `DELETE FROM Zona 
        WHERE id_zona = ?`,
      [
        idZona
      ]
    );

    res.status(200).json({
      messaggio: 'Zona eliminato con successo',
      id_zona: idZona
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errore: 'Errore durante l’eliminazione della zona. ' });
  }
});

module.exports = router;
