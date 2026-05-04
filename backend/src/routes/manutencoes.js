const router = require('express').Router();
const db = require('../database/db');

router.get('/veiculo/:veiculo_id', (req, res) => {
  const items = db.prepare('SELECT * FROM manutencoes WHERE veiculo_id = ? ORDER BY data DESC').all(req.params.veiculo_id);
  res.json(items);
});

router.post('/', (req, res) => {
  const { veiculo_id, tipo_servico, data, quilometragem, custo } = req.body;
  if (!veiculo_id || !tipo_servico || !data || !quilometragem || custo === undefined) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
  }
  const result = db.prepare('INSERT INTO manutencoes (veiculo_id, tipo_servico, data, quilometragem, custo) VALUES (?, ?, ?, ?, ?)').run(veiculo_id, tipo_servico, data, quilometragem, custo);
  res.status(201).json({ id: result.lastInsertRowid });
});

module.exports = router;
