//Prende le richieste HTTP alle aree riservate, prende il token e guarda se e valido
//Cosi utenti non verificati non possono modificare dati sensibili di altri utenti 

const jwt = require('jsonwebtoken');

function verificaToken(req, res, next) {
  // Il frontend invierà il token nell'header: "Authorization: Bearer <token>"
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ errore: 'Accesso negato: token mancante' });
  }

  try {
    const utenteDecodificato = jwt.verify(token, process.env.JWT_SECRET);
    // Salviamo id_utente e ruolo nella richiesta per usarli nelle query successive
    req.utente = utenteDecodificato;
    next();
  } catch (err) {
    return res.status(403).json({ errore: 'Token non valido o scaduto' });
  }
}

module.exports = verificaToken;
