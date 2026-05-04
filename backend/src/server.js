require('dotenv').config();
const express = require('express');
const cors = require('cors');
const auth = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());

// Public
app.use('/api/auth', require('./routes/auth'));

// Protected
app.use('/api/usuarios', auth, require('./routes/usuarios'));
app.use('/api/clientes', auth, require('./routes/clientes'));
app.use('/api/veiculos', auth, require('./routes/veiculos'));
app.use('/api/multas', auth, require('./routes/multas'));
app.use('/api/manutencoes', auth, require('./routes/manutencoes'));
app.use('/api/avarias', auth, require('./routes/avarias'));

app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Backend rodando em http://localhost:${PORT}`));
