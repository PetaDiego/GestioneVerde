//Definisce i due punti per creare un account o fare un accesso, cifra la passwordd e rilascia il token
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { nome_utente, mail, password, ruolo } = req.body;

  if (!nome_utente || !mail || !password || !ruolo) {
    return res.status(400).json({ errore: '❌ Tutti i campi sono obbligatori ❌' });
  }

  try {
    // 1. Verifica che l'username non esista già
    const [esistenti] = await db.query('SELECT id_utente FROM Utente WHERE nome_utente = ?', [nome_utente]);
    if (esistenti.length > 0) {
      return res.status(409).json({ errore: '❌ Nome utente già in uso ❌' });
    }

    // 2. Cifra la password (10 salt rounds)
    const passwordHash = await bcrypt.hash(password, 10);

    // 3. Salva nel database
    const [risultato] = await db.query(
      'INSERT INTO Utente (nome_utente, mail, password, ruolo) VALUES (?, ?, ?, ?)',
      [nome_utente, mail, passwordHash, ruolo]
    );

    res.status(201).json({
      messaggio: '✅ Registrazione completata con successo, puoi accedere al tuo account ✅',
      id_utente: risultato.insertId
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errore: '❌ Errore interno del server durante la registrazione ❌' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { nome_utente, mail, password } = req.body;

  try {
    // 1. Cerca l'utente nel DB
    const [utenti] = await db.query('SELECT * FROM Utente WHERE nome_utente = ? OR mail = ?', [nome_utente, mail]);
    if (utenti.length === 0) {
      return res.status(401).json({ errore: '❌ Credenziali non valide ❌' });
    }

    const utente = utenti[0];

    // 2. Confronta la password inserita con l'hash salvato
    const passwordValida = await bcrypt.compare(password, utente.password);
    if (!passwordValida) {
      return res.status(401).json({ errore: '❌ Credenziali non valide ❌' });
    }

    // 3. Genera il token JWT contenente ID e Ruolo
    const token = jwt.sign(
      { id_utente: utente.id_utente, nome_utente: utente.nome_utente, ruolo: utente.ruolo },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      messaggio: '✅ Login effettuato con successo ✅',
      token,
      utente: {
        id_utente: utente.id_utente,
        nome_utente: utente.nome_utente,
        ruolo: utente.ruolo
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ errore: '❌ Errore interno del server durante il login ❌' });
  }
});

module.exports = router;
