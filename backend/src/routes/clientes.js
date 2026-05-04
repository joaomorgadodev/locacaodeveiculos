const router = require('express').Router();
const db = require('../database/db');

router.get('/', (req, res) => {
  const clientes = db.prepare(`
    SELECT c.*, v.modelo as veiculo_modelo, v.placa as veiculo_placa
    FROM clientes c
    LEFT JOIN veiculos v ON v.cliente_id = c.id
    ORDER BY c.nome
  `).all();
  res.json(clientes);
});

router.get('/:id', (req, res) => {
  const cliente = db.prepare(`
    SELECT c.*, v.id as veiculo_id, v.modelo as veiculo_modelo, v.placa as veiculo_placa
    FROM clientes c
    LEFT JOIN veiculos v ON v.cliente_id = c.id
    WHERE c.id = ?
  `).get(req.params.id);
  if (!cliente) return res.status(404).json({ error: 'Cliente não encontrado' });
  res.json(cliente);
});

router.post('/', (req, res) => {
  const { nome, cpf, telefone } = req.body;
  if (!nome || !cpf) return res.status(400).json({ error: 'Nome e CPF são obrigatórios' });
  try {
    const result = db.prepare('INSERT INTO clientes (nome, cpf, telefone) VALUES (?, ?, ?)').run(nome, cpf, telefone || null);
    res.status(201).json({ id: result.lastInsertRowid, nome, cpf, telefone });
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'CPF já cadastrado' });
    throw e;
  }
});

router.put('/:id', (req, res) => {
  const { nome, cpf, telefone } = req.body;
  if (!nome || !cpf) return res.status(400).json({ error: 'Nome e CPF são obrigatórios' });
  try {
    db.prepare('UPDATE clientes SET nome = ?, cpf = ?, telefone = ? WHERE id = ?').run(nome, cpf, telefone || null, req.params.id);
    res.json({ id: parseInt(req.params.id), nome, cpf, telefone });
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'CPF já cadastrado' });
    throw e;
  }
});

module.exports = router;
