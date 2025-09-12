// backend/index.js
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = 3001; // Lembre-se de usar a porta correta

app.use(cors());
app.use(express.json());

// Rota de teste
app.get('/', (req, res) => {
  res.send('API da Skyrats está no ar!');
});

// --- ROTAS DE COMPONENTES ---

// Listar todos os componentes (READ)
app.get('/api/componentes', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM componentes ORDER BY id ASC');
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Erro ao buscar componentes:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Adicionar um novo componente (CREATE)
app.post('/api/componentes', async (req, res) => {
  try {
    const { nome, tipo, modelo, condicao, horas_de_voo } = req.body;
    if (!nome || !tipo) {
      return res.status(400).json({ error: 'Nome e tipo são obrigatórios.' });
    }
    const newComponent = await db.query(
      'INSERT INTO componentes (nome, tipo, modelo, condicao, horas_de_voo, numero_voos) VALUES ($1, $2, $3, $4, $5, 0) RETURNING *',
      [nome, tipo, modelo, condicao || 'Novo', horas_de_voo || 0]
    );
    res.status(201).json(newComponent.rows[0]);
  } catch (error) {
    console.error('Erro ao adicionar componente:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Atualizar a condição de um componente (UPDATE)
app.put('/api/componentes/:id', async (req, res) => {
  try {
    const { id } = req.params; 
    const { condicao } = req.body;
    if (!condicao) {
      return res.status(400).json({ error: 'O campo "condicao" é obrigatório.' });
    }
    const updatedComponent = await db.query(
      'UPDATE componentes SET condicao = $1 WHERE id = $2 RETURNING *',
      [condicao, id]
    );
    if (updatedComponent.rows.length === 0) {
      return res.status(404).json({ error: 'Componente não encontrado.' });
    }
    res.status(200).json(updatedComponent.rows[0]);
  } catch (error) {
    console.error('Erro ao atualizar componente:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Deletar um componente (DELETE)
app.delete('/api/componentes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deleteOp = await db.query('DELETE FROM componentes WHERE id = $1 RETURNING *', [id]);
    if (deleteOp.rowCount === 0) {
      return res.status(404).json({ error: 'Componente não encontrado.' });
    }
    res.status(200).json({ message: 'Componente deletado com sucesso.', deletedComponent: deleteOp.rows[0] });
  } catch (error) {
    console.error('Erro ao deletar componente:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Incrementar o contador de voos de um componente
app.post('/api/componentes/:id/voo', async (req, res) => {
  try {
    const { id } = req.params;
    const updatedComponent = await db.query(
      'UPDATE componentes SET numero_voos = numero_voos + 1 WHERE id = $1 RETURNING *',
      [id]
    );
    if (updatedComponent.rowCount === 0) {
      return res.status(404).json({ error: 'Componente não encontrado.' });
    }
    res.status(200).json(updatedComponent.rows[0]);
  } catch (error) {
    console.error('Erro ao incrementar contador de voos:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});


// --- ROTAS PARA LOGS DE EVENTOS ---

// Adicionar um novo log de evento para um componente
app.post('/api/logs_eventos', async (req, res) => {
  try {
    const { componente_id, observacoes } = req.body;

    if (!componente_id || !observacoes) {
      return res.status(400).json({ error: 'ID do componente e observações são obrigatórios.' });
    }

    const newLog = await db.query(
      'INSERT INTO logs_de_eventos (componente_id, observacoes) VALUES ($1, $2) RETURNING *',
      [componente_id, observacoes]
    );
    
    res.status(201).json(newLog.rows[0]);

  } catch (error) {
    console.error('Erro ao adicionar log de evento:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Listar todos os logs de evento de um componente específico
app.get('/api/componentes/:id/logs_eventos', async (req, res) => {
  try {
    const { id } = req.params;
    const logs = await db.query('SELECT * FROM logs_de_eventos WHERE componente_id = $1 ORDER BY data_evento DESC', [id]);
    
    res.status(200).json(logs.rows);

  } catch (error) {
    console.error('Erro ao buscar logs de eventos:', error);
    res.status(500).json({ error: 'Erro ao buscar logs de eventos' });
  }
});


app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});