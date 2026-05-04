# J & E Locação de Veículos — Sistema de Gestão

## Requisitos
- Node.js 18+
- npm

## Instalação e execução

### 1. Backend

```bash
cd backend
npm install
npm run seed        # cria o banco e dados de exemplo
npm run dev         # inicia em modo desenvolvimento
```

Backend roda em: http://localhost:3001

**Login padrão:**
- Email: `admin@jelocacao.com`
- Senha: `admin123`

### 2. Frontend (em outro terminal)

```bash
cd frontend
npm install
npm run dev
```

Frontend roda em: http://localhost:3000

---

## Estrutura

```
je-locacao/
├── backend/
│   ├── src/
│   │   ├── database/
│   │   │   ├── db.js          # SQLite + criação das tabelas
│   │   │   └── seed.js        # dados de exemplo
│   │   ├── middleware/
│   │   │   └── auth.js        # validação JWT
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── clientes.js
│   │   │   ├── veiculos.js
│   │   │   ├── multas.js
│   │   │   ├── manutencoes.js
│   │   │   └── avarias.js
│   │   └── server.js
│   └── .env
└── frontend/
    └── src/
        ├── pages/
        │   ├── Login.jsx
        │   ├── Dashboard.jsx
        │   ├── Clientes.jsx
        │   ├── Veiculos.jsx
        │   ├── VeiculoDetalhe.jsx  # abas: multas / manutenção / avarias
        │   └── Calculadora.jsx
        ├── components/
        │   └── Layout.jsx
        └── services/
            └── api.js
```

## Funcionalidades

- Login com JWT (sessão de 8h)
- Dashboard com resumo geral
- CRUD completo de Clientes
- CRUD completo de Veículos
- Página de detalhe do veículo com 3 abas:
  - Multas (adicionar, listar, atualizar status)
  - Manutenções (histórico completo)
  - Avarias (pendente / consertado)
- Calculadora de KM:
  - Limite: 1400 km/semana
  - Diária extra: R$ 78,00
  - KM por dia extra: 200 km
