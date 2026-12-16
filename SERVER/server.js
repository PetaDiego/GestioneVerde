//Coordina i moduli del server, pagina chiamata da node
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const interventiRoutes = require('./routes/interventi');
const attrezziRoutes = require('./routes/magazzino');
const zoneRoutes = require('./routes/zone');
const clienteRoutes = require('./routes/cliente');
const ortoRoutes = require('./routes/orto');
const meteoRoutes = require('./routes/meteo');

const app = express();
const PORT = process.env.PORT || 3000;



// Middleware globali
app.use(cors());
app.use(express.json());

// Serve i file statici del frontend dalla cartella ../CLIENT
app.use(express.static(path.join(__dirname, '../CLIENT')));

// Rotte API
app.use('/api/auth', authRoutes);
app.use('/api/interventi', interventiRoutes);
app.use('/api/magazzino', attrezziRoutes);
app.use('/api/zone', zoneRoutes);
app.use('/api/cliente', clienteRoutes);
app.use('/api/orto', ortoRoutes);
app.use('/api/meteo', meteoRoutes);


// Rotta di verifica stato server
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', messaggio: 'Server Gestione Verde attivo' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server avviato su http://localhost:${PORT}`);
});

