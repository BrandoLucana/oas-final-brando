const express = require('express');
const { Pool } = require('pg');
const cors = require('cors'); // <-- Agregado
const app = express();
app.use(express.json());
app.use(cors()); // <-- Agregado

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin123',
  database: process.env.DB_NAME || 'postgres',
});
pool.query('CREATE TABLE IF NOT EXISTS respuestas (id SERIAL PRIMARY KEY, ticket_id INT, contenido TEXT)');

app.get('/api/respuestas', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM respuestas');
  res.json(rows);
});
app.post('/api/respuestas', async (req, res) => {
  const { ticket_id, contenido } = req.body;
  await pool.query('INSERT INTO respuestas (ticket_id, contenido) VALUES ($1, $2)', [ticket_id, contenido]);
  res.status(201).json({ mensaje: 'Respuesta creada' });
});
app.get('/api/respuestas/health', (req, res) => res.send('OK'));
app.listen(3003, () => console.log('Respuestas API en puerto 3003'));