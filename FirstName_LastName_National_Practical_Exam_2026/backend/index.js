require('dotenv').config();
const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const cors = require('cors');
const pool = require('./db');

const authRoutes = require('./routes/auth');
const itemsRoutes = require('./routes/items');
const salesRoutes = require('./routes/sales');
const initDb = require('./initDb');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(bodyParser.json());

app.use(session({
  secret: process.env.SESSION_SECRET || 'srms_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 }
}));

app.use('/api/auth', authRoutes);
app.use('/api/items', itemsRoutes);
app.use('/api/sales', salesRoutes);

const PORT = process.env.PORT || 5000;

async function start(){
  await initDb();
  app.listen(PORT, () => console.log(`SRMS backend running on port ${PORT}`));
}

start().catch(err => {
  console.error('Failed to start backend', err);
  process.exit(1);
});
