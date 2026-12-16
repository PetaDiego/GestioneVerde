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
    id_cliente
  } = req.body;

  const idUtente = req.utente.id_utente;
  const idClienteFinale =
      id_cliente === '' || id_cliente === undefined || id_cliente === null
        ? null
        : Number(id_cliente);

  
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
  const { id_zona, nomeZona, superficie_mq, id_cliente } = req.query;
  const idUtente=req.utente.id_utente;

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
      z.id_zona, z.nome_zona, z.descrizione, z.superficie_mq, z.esposizione_solare, z.tipo_vegetazione, z.id_utente${selectCliente}
    FROM Zona z${joinCliente}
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

  if(nomeZona){
    sql += ' AND z.nome_zona LIKE ?';
    params.push(`%${nomeZona.trim()}%`);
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
