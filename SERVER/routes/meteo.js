const express = require('express');
const router = express.Router();
const verificaToken = require('../middleware/auth');

// Esempio: GET /api/meteo?lat=44.8015&lon=10.3279 (default: Parma)
router.get('/', verificaToken, async (req, res) => {
  const lat = Number(req.query.lat) || -20.1609;
  const lon = Number(req.query.lon) || 57.5012;

  
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&timezone=auto`;

    const response = await fetch(url);
    if (!response.ok) {
      return res.status(502).json({ errore: 'Errore nel recupero dei dati meteo esterni' });
    }

    const data = await response.json();

    // Restituisci solo i dati utili alla tua app
    res.json({
      coordinate: { lat, lon },
      attuale: data.current
    });
  } catch (err) {
    console.error('Errore GET /api/meteo:', err);
    res.status(500).json({ errore: 'Impossibile recuperare il meteo al momento' });
  }
});

module.exports = router;