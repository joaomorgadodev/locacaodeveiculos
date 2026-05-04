const router = require('express').Router();
const db = require('../database/db');

router.get('/veiculo/:veiculo_id', (req, res) => {
  const multas = db.prepare('SELECT * FROM multas WHERE veiculo_id = ? ORDER BY data_hora DESC').all(req.params.veiculo_id);
  res.json(multas);
});

router.post('/', (req, res) => {
  const { veiculo_id, valor, local, data_hora, status, motorista } = req.body;
  if (!veiculo_id || !valor || !local || !data_hora || !motorista) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
  }
  const result = db.prepare('INSERT INTO multas (veiculo_id, valor, local, data_hora, status, motorista) VALUES (?, ?, ?, ?, ?, ?)').run(veiculo_id, valor, local, data_hora, status || 'pendente', motorista);
  res.status(201).json({ id: result.lastInsertRowid });
});

router.patch('/:id/status', (req, res) => {
  const { status } = req.body;
  if (!['pendente', 'pago'].includes(status)) return res.status(400).json({ error: 'Status inválido' });
  db.prepare('UPDATE multas SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ ok: true });
});

module.exports = router;
