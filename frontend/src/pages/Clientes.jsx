import { useEffect, useState } from 'react';
import api from '../services/api';

const empty = { nome: '', cpf: '', telefone: '' };

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const load = () => api.get('/clientes').then(r => setClientes(r.data));
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(empty); setEditId(null); setError(''); setModal(true); };
  const openEdit = c => { setForm({ nome: c.nome, cpf: c.cpf, telefone: c.telefone || '' }); setEditId(c.id); setError(''); setModal(true); };

  const save = async e => {
    e.preventDefault();
    setError('');
    try {
      if (editId) await api.put(`/clientes/${editId}`, form);
      else await api.post('/clientes', form);
      setModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao salvar');
    }
  };

  const filtered = clientes.filter(c =>
    c.nome.toLowerCase().includes(search.toLowerCase()) ||
    c.cpf.includes(search)
  );

  return (
    <>
      <div className="page-header">
        <h2>Clientes</h2>
        <button className="btn btn-primary" onClick={openNew}>
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Novo Cliente
        </button>
      </div>
      <div className="page-body">
        <div className="card">
          <div className="card-header">
            <input
              placeholder="Buscar por nome ou CPF..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ maxWidth: 300 }}
            />
            <span className="text-sm text-gray">{filtered.length} cliente(s)</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CPF</th>
                  <th>Telefone</th>
                  <th>Veículo</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={5} className="table-empty">Nenhum cliente encontrado</td></tr>
                ) : filtered.map(c => (
                  <tr key={c.id}>
                    <td><strong>{c.nome}</strong></td>
                    <td>{c.cpf}</td>
                    <td>{c.telefone || <span className="text-gray">—</span>}</td>
                    <td>
                      {c.veiculo_modelo
                        ? <span className="badge badge-blue">{c.veiculo_modelo} · {c.veiculo_placa}</span>
                        : <span className="text-gray">Sem veículo</span>}
                    </td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={() => openEdit(c)}>Editar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3>{editId ? 'Editar Cliente' : 'Novo Cliente'}</h3>
              <button className="btn-icon" onClick={() => setModal(false)}>
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width={20} height={20}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={save}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-group">
                  <label>Nome completo *</label>
                  <input value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label>CPF *</label>
                  <input value={form.cpf} onChange={e => setForm(f => ({ ...f, cpf: e.target.value }))} placeholder="000.000.000-00" required />
                </div>
                <div className="form-group">
                  <label>Telefone</label>
                  <input value={form.telefone} onChange={e => setForm(f => ({ ...f, telefone: e.target.value }))} placeholder="(00) 00000-0000" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
