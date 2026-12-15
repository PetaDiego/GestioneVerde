const express = require('express');
const router = express.Router();
const db = require('../config/db');
const verificaToken = require('../middleware/auth'); // usa il tuo middleware JWT

// POST /api/cliente - per fare richieste di tipo POST: inserire un nuovo cliete nel database
router.post('/', verificaToken, async (req, res) => {

  const {
    nome_cliente,
    cognome_cliente,
    mail_cliente,
    telefono_cliente,
    via,
    civico,
    citta,
    cap,
    id_utente
  } = req.body;

  //console.log(id_utente);
  if(!id_utente){
    return res.status(400).json({ errore: 'Utente che inserisce non valido' });
  }

  if (!nome_cliente || !cognome_cliente || !mail_cliente || !via || !civico || !cap || !citta) {
    return res.status(400).json({ errore: 'mancano dei campi obbligatori' });
  }

  try {
    
    // Adatta i nomi delle colonne (es. Intervento, id_zona, ecc.) alle tue tabelle reali su MySQL
    const [risultato] = await db.query(
      `INSERT INTO Cliente 
        (nome_cliente, cognome_cliente, mail_cliente, telefono_cliente, via, civico, citta, cap, id_utente)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        nome_cliente,
        cognome_cliente,
        mail_cliente,
        telefono_cliente,
        via,
        civico,
        citta,
        cap,
        Number(id_utente)
      ]
    );

    res.status(201).json({
      messaggio: 'Utente salvato con successo',
      id_zona: risultato.insertId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errore: 'Errore durante il salvataggio dell utente' });
  }
});



// GET /api/zone?id_cliente=...&id_zona=...&superficie_mq=...&tipo_vegetazione=... per fare richieste di tipo GET: leggere le zone dal database con filtri
router.get('/', verificaToken, async (req, res) => {
  const { id_cliente, nome_cliente, cognome_cliente } = req.query;
  const idUtente=req.utente.id_utente;

  let sql = `
    SELECT 
      c.id_cliente, c.nome_cliente, c.cognome_cliente, c.mail_cliente, c.telefono_cliente, c.via, c.civico, c.citta, c.cap, c.id_utente
    FROM Cliente c
    WHERE c.id_utente=?
  `;
  const params = [Number(idUtente)];

  if (id_cliente) {
    sql += ' AND c.id_cliente = ?';
    params.push(Number(id_cliente));
  }

  if (nome_cliente) {
    sql += ' AND c.nome_cliente = ?';
    params.push(Number(nome_cliente));
  }

  if (cognome_cliente) {
    sql += ' AND c.cognome_cliente = ?';
    params.push(Number(cognome_cliente));
  }

  sql += ' ORDER BY c.id_cliente ASC';

  try {
    const [righe] = await db.query(sql, params);
    res.json(righe);
  } catch (err) {
    console.error('Errore GET /api/zone:', err.code, err.sqlMessage || err.message);
    res.status(500).json({ errore: 'Errore durante la lettura dal database' });
  }
});



// DELETE /api/cliente?id_zona=.../delete per eliminare una zona dal database 
router.delete('/:id/delete', verificaToken, async (req, res) => {
  const { id } = req.params;
  const idCliente=Number(id); // Converti l'id in numero

  // L'id dell'utente arriva dal JWT decodificato dal middleware
  const idUtente = req.utente?.id_utente;

  if (!id) {
    return res.status(400).json({ errore: 'ID task non valido' });
  }

  try {
    // Query di eliminazione dell'intervento dal database
    const [risultato] = await db.query(
      `DELETE FROM Cliente 
        WHERE id_cliente = ?`,
      [
        idCliente
      ]
    );

    res.status(200).json({
      messaggio: 'cliente eliminato con successo',
      idCliente: idCliente
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errore: 'Errore durante l’eliminazione dell cliente. ' });
  }
});

module.exports = router;
