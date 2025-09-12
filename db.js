// backend/db.js
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  
  // --- CONFIGURAÇÕES DE OTIMIZAÇÃO PARA AMBIENTES GRATUITOS ---
  // Define o número máximo de conexões que o pool pode ter.
  // 1 é o valor mais seguro para evitar atingir os limites dos planos gratuitos.
  max: 1,

  // Tempo em milissegundos que uma conexão pode ficar ociosa no pool
  // antes de ser fechada. 30 segundos é um bom valor.
  idleTimeoutMillis: 30000,

  // Tempo em milissegundos para esperar por uma conexão antes de dar erro.
  connectionTimeoutMillis: 5000,
});

module.exports = {
  query: (text, params) => pool.query(text, params),
};