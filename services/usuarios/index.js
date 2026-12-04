const express = require('express');
const { Pool } = require('pg');
const app = express();
app.use(express.json());
app.use(require('cors')());

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'admin123',
  database: process.env.DB_NAME || 'postgres',
});
pool.query('CREATE TABLE IF NOT EXISTS usuarios (id SERIAL PRIMARY KEY, nombre VARCHAR(100), email VARCHAR(100))');

app.get('/api/usuarios', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM usuarios');
  res.json(rows);
});
app.post('/api/usuarios', async (req, res) => {
  const { nombre, email } = req.body;
  await pool.query('INSERT INTO usuarios (nombre, email) VALUES ($1, $2)', [nombre, email]);
  res.status(201).json({ mensaje: 'Usuario creado' });
});
app.get('/api/usuarios/health', (req, res) => res.send('OK'));
app.listen(3001, () => console.log('Usuarios API en puerto 3001'));