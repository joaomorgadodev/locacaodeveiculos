const db = require('./db');
const bcrypt = require('bcryptjs');

console.log('Seeding database...');

const hash = bcrypt.hashSync('admin123', 10);
db.prepare(`INSERT OR IGNORE INTO usuarios (nome, email, senha) VALUES (?, ?, ?)`).run('Administrador', 'admin@jelocacao.com', hash);

const clientes = [
  ['João Silva', '123.456.789-00', '(11) 99999-0001'],
  ['Maria Souza', '987.654.321-00', '(11) 99999-0002'],
  ['Carlos Pereira', '456.789.123-00', '(11) 99999-0003'],
];
for (const [nome, cpf, telefone] of clientes) {
  db.prepare(`INSERT OR IGNORE INTO clientes (nome, cpf, telefone) VALUES (?, ?, ?)`).run(nome, cpf, telefone);
}

const veiculos = [
  ['Fiat Uno', 'ABC-1234', 'ativo', 1],
  ['VW Gol', 'DEF-5678', 'ativo', 2],
  ['Chevrolet Onix', 'GHI-9012', 'inativo', null],
];
for (const [modelo, placa, status, cliente_id] of veiculos) {
  db.prepare(`INSERT OR IGNORE INTO veiculos (modelo, placa, status, cliente_id) VALUES (?, ?, ?, ?)`).run(modelo, placa, status, cliente_id);
}

db.prepare(`INSERT OR IGNORE INTO multas (veiculo_id, valor, local, data_hora, status, motorista) VALUES (?, ?, ?, ?, ?, ?)`).run(1, 293.47, 'Av. Paulista, 1000', '2024-03-15 14:30:00', 'pendente', 'João Silva');
db.prepare(`INSERT OR IGNORE INTO multas (veiculo_id, valor, local, data_hora, status, motorista) VALUES (?, ?, ?, ?, ?, ?)`).run(2, 195.23, 'Rua Augusta, 500', '2024-03-10 09:15:00', 'pago', 'Maria Souza');
db.prepare(`INSERT OR IGNORE INTO manutencoes (veiculo_id, tipo_servico, data, quilometragem, custo) VALUES (?, ?, ?, ?, ?)`).run(1, 'Troca de óleo', '2024-03-01', 45000, 120.00);
db.prepare(`INSERT OR IGNORE INTO manutencoes (veiculo_id, tipo_servico, data, quilometragem, custo) VALUES (?, ?, ?, ?, ?)`).run(1, 'Troca de pastilhas de freio', '2024-02-15', 44500, 280.00);
db.prepare(`INSERT OR IGNORE INTO avarias (veiculo_id, descricao, valor, motorista, status) VALUES (?, ?, ?, ?, ?)`).run(1, 'Arranhão na lateral direita', 350.00, 'João Silva', 'pendente');

console.log('✅ Seed concluído!');
console.log('Login: admin@jelocacao.com / admin123');
process.exit(0);
