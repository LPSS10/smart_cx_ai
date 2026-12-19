const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5000';

app.use(cors());
app.use(express.json());

// Banco em memória temporário (será substituído por Oracle + Elasticsearch no Dia 3)
const tickets = [];

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'backend-node', timestamp: new Date().toISOString() });
});

app.get('/api/tickets', (req, res) => {
  res.json(tickets);
});

app.post('/api/tickets', async (req, res) => {
  const { cliente, mensagem } = req.body;

  if (!cliente || !mensagem) {
    return res.status(400).json({ error: 'Os campos cliente e mensagem são obrigatórios.' });
  }

  let sentimento = 'Indisponível';
  let respostaSugerida = 'Serviço de IA offline no momento.';

  try {
    const aiResponse = await fetch(`${AI_SERVICE_URL}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mensagem })
    });

    if (aiResponse.ok) {
      const aiData = await aiResponse.json();
      sentimento = aiData.sentimento;
      respostaSugerida = aiData.respostaSugerida;
    }
  } catch (err) {
    console.warn('Aviso: falha ao conectar com ai-service-python:', err.message);
  }

  const novoTicket = {
    id: tickets.length + 1,
    cliente,
    mensagem,
    sentimento,
    respostaSugerida,
    criadoEm: new Date().toISOString()
  };

  tickets.unshift(novoTicket);
  res.status(201).json(novoTicket);
});

app.listen(PORT, () => {
  console.log(`🚀 backend-node rodando em http://localhost:${PORT}`);
});