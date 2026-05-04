const router = require('express').Router();
const db = require('../database/db');

router.get('/', (req, res) => {
  const veiculos = db.prepare(`
    SELECT v.*, c.nome as cliente_nome, c.cpf as cliente_cpf
    FROM veiculos v
    LEFT JOIN clientes c ON c.id = v.cliente_id
    ORDER BY v.modelo
  `).all();
  res.json(veiculos);
});

router.get('/:id', (req, res) => {
  const veiculo = db.prepare(`
    SELECT v.*, c.nome as cliente_nome, c.cpf as cliente_cpf, c.telefone as cliente_telefone
    FROM veiculos v
    LEFT JOIN clientes c ON c.id = v.cliente_id
    WHERE v.id = ?
  `).get(req.params.id);
  if (!veiculo) return res.status(404).json({ error: 'Veículo não encontrado' });
  res.json(veiculo);
});

router.post('/', (req, res) => {
  const { modelo, placa, status, cliente_id } = req.body;
  if (!modelo || !placa) return res.status(400).json({ error: 'Modelo e placa são obrigatórios' });
  try {
    const result = db.prepare('INSERT INTO veiculos (modelo, placa, status, cliente_id) VALUES (?, ?, ?, ?)').run(modelo, placa.toUpperCase(), status || 'ativo', cliente_id || null);
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'Placa já cadastrada' });
    throw e;
  }
});

router.put('/:id', (req, res) => {
  const { modelo, placa, status, cliente_id } = req.body;
  if (!modelo || !placa) return res.status(400).json({ error: 'Modelo e placa são obrigatórios' });
  try {
    db.prepare('UPDATE veiculos SET modelo = ?, placa = ?, status = ?, cliente_id = ? WHERE id = ?').run(modelo, placa.toUpperCase(), status, cliente_id || null, req.params.id);
    res.json({ id: parseInt(req.params.id) });
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(409).json({ error: 'Placa já cadastrada' });
    throw e;
  }
});

// Dashboard stats
router.get('/stats/dashboard', (req, res) => {
  const total_veiculos = db.prepare('SELECT COUNT(*) as n FROM veiculos').get().n;
  const veiculos_ativos = db.prepare("SELECT COUNT(*) as n FROM veiculos WHERE status = 'ativo'").get().n;
  const multas_pendentes = db.prepare("SELECT COUNT(*) as n FROM multas WHERE status = 'pendente'").get().n;
  const total_multas_pendentes = db.prepare("SELECT COALESCE(SUM(valor),0) as v FROM multas WHERE status = 'pendente'").get().v;
  const manutencoes_recentes = db.prepare(`
    SELECT m.*, v.modelo, v.placa FROM manutencoes m
    JOIN veiculos v ON v.id = m.veiculo_id
    ORDER BY m.data DESC LIMIT 5
  `).all();
  const avarias_pendentes = db.prepare("SELECT COUNT(*) as n FROM avarias WHERE status = 'pendente'").get().n;
  res.json({ total_veiculos, veiculos_ativos, multas_pendentes, total_multas_pendentes, manutencoes_recentes, avarias_pendentes });
});

module.exports = router;
