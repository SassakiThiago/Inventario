const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  family: 4, // Esta linha é a mais importante
});

module.exports = {
  query: (text, params) => pool.query(text, params),
};