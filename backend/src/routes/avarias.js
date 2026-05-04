const router = require('express').Router();
const db = require('../database/db');

router.get('/veiculo/:veiculo_id', (req, res) => {
  const items = db.prepare('SELECT * FROM avarias WHERE veiculo_id = ? ORDER BY criado_em DESC').all(req.params.veiculo_id);
  res.json(items);
});

router.post('/', (req, res) => {
  const { veiculo_id, descricao, valor, motorista, status } = req.body;
  if (!veiculo_id || !descricao || !motorista) {
    return res.status(400).json({ error: 'Campos obrigatórios não informados' });
  }
  const result = db.prepare('INSERT INTO avarias (veiculo_id, descricao, valor, motorista, status) VALUES (?, ?, ?, ?, ?)').run(veiculo_id, descricao, valor || 0, motorista, status || 'pendente');
  res.status(201).json({ id: result.lastInsertRowid });
});

router.patch('/:id/status', (req, res) => {
  const { status } = req.body;
  if (!['pendente', 'consertado'].includes(status)) return res.status(400).json({ error: 'Status inválido' });
  db.prepare('UPDATE avarias SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ ok: true });
});

module.exports = router;
