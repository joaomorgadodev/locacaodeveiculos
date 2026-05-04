const router = require('express').Router();
const bcrypt = require('bcryptjs');
const db = require('../database/db');

// Listar todos os usuários (sem expor senha)
router.get('/', (req, res) => {
  const usuarios = db
    .prepare('SELECT id, nome, email, criado_em FROM usuarios ORDER BY nome')
    .all();
  res.json(usuarios);
});

// Criar usuário via painel admin
router.post('/', (req, res) => {
  const { nome, email, senha } = req.body;
  if (!nome || !email || !senha)
    return res.status(400).json({ error: 'Nome, e-mail e senha são obrigatórios' });
  if (senha.length < 6)
    return res.status(400).json({ error: 'A senha deve ter no mínimo 6 caracteres' });

  try {
    const hash = bcrypt.hashSync(senha, 10);
    const result = db
      .prepare('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)')
      .run(nome, email.toLowerCase().trim(), hash);
    res.status(201).json({ id: result.lastInsertRowid, nome, email });
  } catch (e) {
    if (e.message.includes('UNIQUE'))
      return res.status(409).json({ error: 'Este e-mail já está cadastrado' });
    throw e;
  }
});

// Alterar senha de um usuário
router.patch('/:id/senha', (req, res) => {
  const { senha } = req.body;
  if (!senha || senha.length < 6)
    return res.status(400).json({ error: 'Senha deve ter no mínimo 6 caracteres' });

  const exists = db.prepare('SELECT id FROM usuarios WHERE id = ?').get(req.params.id);
  if (!exists) return res.status(404).json({ error: 'Usuário não encontrado' });

  const hash = bcrypt.hashSync(senha, 10);
  db.prepare('UPDATE usuarios SET senha = ? WHERE id = ?').run(hash, req.params.id);
  res.json({ ok: true });
});

// Excluir usuário (não permite excluir o próprio usuário logado)
router.delete('/:id', (req, res) => {
  if (parseInt(req.params.id) === req.user.id)
    return res.status(400).json({ error: 'Você não pode excluir sua própria conta' });

  const total = db.prepare('SELECT COUNT(*) as n FROM usuarios').get().n;
  if (total <= 1)
    return res.status(400).json({ error: 'É necessário manter ao menos um usuário no sistema' });

  db.prepare('DELETE FROM usuarios WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
