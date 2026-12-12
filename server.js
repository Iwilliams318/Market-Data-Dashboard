const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

// PostgreSQL connection
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'market_dashboard',
  password: 'isaiah621',
  port: 5432,
});

// API health check
app.get('/health', (req, res) => {
  res.json({ status: 'API running' });
});

// DB health check
app.get('/health/db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({
      db: 'connected',
      time: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ db: 'error', error: err.message });
  }
});

// Get stock records from DB
app.get('/api/stocks', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM stocks ORDER BY recorded_at DESC LIMIT 50'
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// MARKET DATA (CoinGecko)
app.get('/api/markets', async (req, res) => {
  try {
    const response = await axios.get(
      'https://api.coingecko.com/api/v3/coins/markets',
      {
        params: {
          vs_currency: 'usd',
          order: 'market_cap_desc',
          per_page: 250,
          page: 1
        }
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch market data' });
  }
});

// START SERVER
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});