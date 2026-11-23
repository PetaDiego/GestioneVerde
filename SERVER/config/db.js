//Creo un pool di connessioni al databese in modo da rendere le connesioni piu veloci e permette di gestirle meglio
//Non sono 10 thread ma semplicemente 10 connessioni gia a perte a cui ci si puo collegare
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'gestione_verde',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

pool.getConnection()
  .then(conn => {
    console.log('✅ Connesso a MySQL (gestione_verde)');
    conn.release();
  })
  .catch(err => {
    console.error('❌ Errore connessione MySQL:', err.message);
  });

module.exports = pool;
