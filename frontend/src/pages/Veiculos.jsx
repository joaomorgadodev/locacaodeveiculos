import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const empty = { modelo: '', placa: '', status: 'ativo', cliente_id: '' };

export default function Veiculos() {
  const [veiculos, setVeiculos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const load = () => {
    api.get('/veiculos').then(r => setVeiculos(r.data));
    api.get('/clientes').then(r => setClientes(r.data));
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(empty); setEditId(null); setError(''); setModal(true); };
  const openEdit = (e, v) => { e.stopPropagation(); setForm({ modelo: v.modelo, placa: v.placa, status: v.status, cliente_id: v.cliente_id || '' }); setEditId(v.id); setError(''); setModal(true); };

  const save = async e => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form, cliente_id: form.cliente_id || null };
      if (editId) await api.put(`/veiculos/${editId}`, payload);
      else await api.post('/veiculos', payload);
      setModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao salvar');
    }
  };

  const filtered = veiculos.filter(v =>
    v.modelo.toLowerCase().includes(search.toLowerCase()) ||
    v.placa.toLowerCase().includes(search.toLowerCase()) ||
    (v.cliente_nome || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <h2>Veículos</h2>
        <button className="btn btn-primary" onClick={openNew}>
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Novo Veículo
        </button>
      </div>
      <div className="page-body">
        <div className="card">
          <div className="card-header">
            <input placeholder="Buscar por modelo, placa ou cliente..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 340 }} />
            <span className="text-sm text-gray">{filtered.length} veículo(s)</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Modelo</th>
                  <th>Placa</th>
                  <th>Status</th>
                  <th>Cliente</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={5} className="table-empty">Nenhum veículo encontrado</td></tr>
                ) : filtered.map(v => (
                  <tr key={v.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/veiculos/${v.id}`)}>
                    <td><strong>{v.modelo}</strong></td>
                    <td><code style={{ fontSize: 12, background: '#f3f4f6', padding: '2px 6px', borderRadius: 4 }}>{v.placa}</code></td>
                    <td>
                      <span className={`badge ${v.status === 'ativo' ? 'badge-green' : 'badge-gray'}`}>
                        {v.status === 'ativo' ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td>{v.cliente_nome || <span className="text-gray">Sem cliente</span>}</td>
                    <td>
                      <button className="btn btn-outline btn-sm" onClick={e => openEdit(e, v)}>Editar</button>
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
              <h3>{editId ? 'Editar Veículo' : 'Novo Veículo'}</h3>
              <button className="btn-icon" onClick={() => setModal(false)}>
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width={20} height={20}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={save}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-row">
                  <div className="form-group">
                    <label>Modelo *</label>
                    <input value={form.modelo} onChange={e => setForm(f => ({ ...f, modelo: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label>Placa *</label>
                    <input value={form.placa} onChange={e => setForm(f => ({ ...f, placa: e.target.value.toUpperCase() }))} placeholder="ABC-1234" required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Status</label>
                    <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                      <option value="ativo">Ativo</option>
                      <option value="inativo">Inativo</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Cliente</label>
                    <select value={form.cliente_id} onChange={e => setForm(f => ({ ...f, cliente_id: e.target.value }))}>
                      <option value="">Sem cliente</option>
                      {clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                    </select>
                  </div>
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
