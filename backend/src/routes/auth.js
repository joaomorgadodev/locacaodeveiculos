const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database/db');

// Login
router.post('/login', (req, res) => {
  const { email, senha } = req.body;
  if (!email || !senha) return res.status(400).json({ error: 'Email e senha obrigatórios' });

  const user = db.prepare('SELECT * FROM usuarios WHERE email = ?').get(email);
  if (!user || !bcrypt.compareSync(senha, user.senha)) {
    return res.status(401).json({ error: 'Credenciais inválidas' });
  }

  const token = jwt.sign(
    { id: user.id, nome: user.nome, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );
  res.json({ token, user: { id: user.id, nome: user.nome, email: user.email } });
});

// Cadastro de novo usuário (público — para criar a primeira conta via tela de login)
router.post('/register', (req, res) => {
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

module.exports = router;
