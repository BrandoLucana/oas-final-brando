const express = require('express');
const { Pool } = require('pg');
const axios = require('axios');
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
pool.query('CREATE TABLE IF NOT EXISTS tickets (id SERIAL PRIMARY KEY, descripcion TEXT, usuario_id INT, estado VARCHAR(20) DEFAULT \'abierto\')');

app.get('/api/tickets', async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM tickets');
  const ticketsConUsuario = await Promise.all(rows.map(async (t) => {
    try {
      const userReq = await axios.get(`http://usuarios:3001/api/usuarios`);
      const user = userReq.data.find(u => u.id === t.usuario_id);
      return { ...t, usuarioNombre: user ? user.nombre : 'Desconocido' };
    } catch (e) { return { ...t, usuarioNombre: 'Error de conexión' }; }
  }));
  res.json(ticketsConUsuario);
});

app.post('/api/tickets', async (req, res) => {
  const { descripcion, usuario_id } = req.body;
  await pool.query('INSERT INTO tickets (descripcion, usuario_id) VALUES ($1, $2)', [descripcion, usuario_id]);
  res.status(201).json({ mensaje: 'Ticket creado' });
});
app.get('/api/tickets/health', (req, res) => res.send('OK'));
app.listen(3002, () => console.log('Tickets API en puerto 3002'));