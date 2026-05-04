import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function VeiculoDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [veiculo, setVeiculo] = useState(null);
  const [tab, setTab] = useState('multas');
  const [multas, setMultas] = useState([]);
  const [manutencoes, setManutencoes] = useState([]);
  const [avarias, setAvarias] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/veiculos/${id}`).then(r => setVeiculo(r.data));
    loadAll();
  }, [id]);

  const loadAll = () => {
    api.get(`/multas/veiculo/${id}`).then(r => setMultas(r.data));
    api.get(`/manutencoes/veiculo/${id}`).then(r => setManutencoes(r.data));
    api.get(`/avarias/veiculo/${id}`).then(r => setAvarias(r.data));
  };

  const openModal = (type) => {
    setError('');
    const defaults = {
      multa: { veiculo_id: id, valor: '', local: '', data_hora: '', status: 'pendente', motorista: '' },
      manutencao: { veiculo_id: id, tipo_servico: '', data: '', quilometragem: '', custo: '' },
      avaria: { veiculo_id: id, descricao: '', valor: '', motorista: '', status: 'pendente' },
    };
    setForm(defaults[type]);
    setModal(type);
  };

  const saveMulta = async e => {
    e.preventDefault(); setError('');
    try { await api.post('/multas', form); setModal(null); loadAll(); }
    catch (err) { setError(err.response?.data?.error || 'Erro'); }
  };

  const saveManutencao = async e => {
    e.preventDefault(); setError('');
    try { await api.post('/manutencoes', form); setModal(null); loadAll(); }
    catch (err) { setError(err.response?.data?.error || 'Erro'); }
  };

  const saveAvaria = async e => {
    e.preventDefault(); setError('');
    try { await api.post('/avarias', form); setModal(null); loadAll(); }
    catch (err) { setError(err.response?.data?.error || 'Erro'); }
  };

  const toggleMulta = async (multaId, status) => {
    const next = status === 'pendente' ? 'pago' : 'pendente';
    await api.patch(`/multas/${multaId}/status`, { status: next });
    loadAll();
  };

  const toggleAvaria = async (avariaId, status) => {
    const next = status === 'pendente' ? 'consertado' : 'pendente';
    await api.patch(`/avarias/${avariaId}/status`, { status: next });
    loadAll();
  };

  if (!veiculo) return <div className="loading-page"><div className="spinner" style={{ borderTopColor: '#6b7280', borderColor: '#e5e7eb' }} /> Carregando...</div>;

  return (
    <>
      <div className="page-header">
        <div className="flex items-center gap-3">
          <button className="btn-icon" onClick={() => navigate('/veiculos')}>
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width={20} height={20}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div>
            <h2>{veiculo.modelo}</h2>
            <span className="text-sm text-gray">{veiculo.placa} · {veiculo.cliente_nome || 'Sem cliente'}</span>
          </div>
        </div>
        <span className={`badge ${veiculo.status === 'ativo' ? 'badge-green' : 'badge-gray'}`}>{veiculo.status}</span>
      </div>

      <div className="page-body">
        <div className="tabs">
          {[
            { key: 'multas', label: `Multas (${multas.length})` },
            { key: 'manutencoes', label: `Manutenção (${manutencoes.length})` },
            { key: 'avarias', label: `Avarias (${avarias.length})` },
          ].map(t => (
            <div key={t.key} className={`tab ${tab === t.key ? 'active' : ''}`} onClick={() => setTab(t.key)}>{t.label}</div>
          ))}
        </div>

        {tab === 'multas' && (
          <div className="card">
            <div className="card-header">
              <h3>Multas</h3>
              <button className="btn btn-primary btn-sm" onClick={() => openModal('multa')}>+ Adicionar</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Motorista</th><th>Local</th><th>Data/Hora</th><th>Valor</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {multas.length === 0 ? <tr><td colSpan={6} className="table-empty">Nenhuma multa registrada</td></tr>
                    : multas.map(m => (
                      <tr key={m.id}>
                        <td>{m.motorista}</td>
                        <td>{m.local}</td>
                        <td>{new Date(m.data_hora).toLocaleString('pt-BR')}</td>
                        <td>R$ {m.valor.toFixed(2)}</td>
                        <td><span className={`badge ${m.status === 'pago' ? 'badge-green' : 'badge-red'}`}>{m.status}</span></td>
                        <td><button className="btn btn-outline btn-sm" onClick={() => toggleMulta(m.id, m.status)}>{m.status === 'pendente' ? 'Marcar pago' : 'Reabrir'}</button></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'manutencoes' && (
          <div className="card">
            <div className="card-header">
              <h3>Manutenções</h3>
              <button className="btn btn-primary btn-sm" onClick={() => openModal('manutencao')}>+ Registrar</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Serviço/Peça</th><th>Data</th><th>KM</th><th>Custo</th></tr></thead>
                <tbody>
                  {manutencoes.length === 0 ? <tr><td colSpan={4} className="table-empty">Nenhuma manutenção registrada</td></tr>
                    : manutencoes.map(m => (
                      <tr key={m.id}>
                        <td>{m.tipo_servico}</td>
                        <td>{new Date(m.data + 'T00:00:00').toLocaleDateString('pt-BR')}</td>
                        <td>{Number(m.quilometragem).toLocaleString()} km</td>
                        <td>R$ {m.custo.toFixed(2)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'avarias' && (
          <div className="card">
            <div className="card-header">
              <h3>Avarias</h3>
              <button className="btn btn-primary btn-sm" onClick={() => openModal('avaria')}>+ Registrar</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Descrição</th><th>Motorista</th><th>Valor</th><th>Status</th><th></th></tr></thead>
                <tbody>
                  {avarias.length === 0 ? <tr><td colSpan={5} className="table-empty">Nenhuma avaria registrada</td></tr>
                    : avarias.map(a => (
                      <tr key={a.id}>
                        <td>{a.descricao}</td>
                        <td>{a.motorista}</td>
                        <td>R$ {a.valor.toFixed(2)}</td>
                        <td><span className={`badge ${a.status === 'consertado' ? 'badge-green' : 'badge-yellow'}`}>{a.status}</span></td>
                        <td><button className="btn btn-outline btn-sm" onClick={() => toggleAvaria(a.id, a.status)}>{a.status === 'pendente' ? 'Marcar consertado' : 'Reabrir'}</button></td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal Multa */}
      {modal === 'multa' && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <h3>Adicionar Multa</h3>
              <button className="btn-icon" onClick={() => setModal(null)}><svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width={20} height={20}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
            </div>
            <form onSubmit={saveMulta}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-group"><label>Motorista *</label><input value={form.motorista} onChange={e => setForm(f => ({ ...f, motorista: e.target.value }))} required /></div>
                <div className="form-group"><label>Local *</label><input value={form.local} onChange={e => setForm(f => ({ ...f, local: e.target.value }))} required /></div>
                <div className="form-row">
                  <div className="form-group"><label>Data e Hora *</label><input type="datetime-local" value={form.data_hora} onChange={e => setForm(f => ({ ...f, data_hora: e.target.value }))} required /></div>
                  <div className="form-group"><label>Valor (R$) *</label><input type="number" step="0.01" min="0" value={form.valor} onChange={e => setForm(f => ({ ...f, valor: e.target.value }))} required /></div>
                </div>
                <div className="form-group"><label>Status</label><select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}><option value="pendente">Pendente</option><option value="pago">Pago</option></select></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Manutenção */}
      {modal === 'manutencao' && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <h3>Registrar Manutenção</h3>
              <button className="btn-icon" onClick={() => setModal(null)}><svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width={20} height={20}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
            </div>
            <form onSubmit={saveManutencao}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-group"><label>Tipo de Serviço / Peça *</label><input value={form.tipo_servico} onChange={e => setForm(f => ({ ...f, tipo_servico: e.target.value }))} required /></div>
                <div className="form-row">
                  <div className="form-group"><label>Data *</label><input type="date" value={form.data} onChange={e => setForm(f => ({ ...f, data: e.target.value }))} required /></div>
                  <div className="form-group"><label>Quilometragem *</label><input type="number" min="0" value={form.quilometragem} onChange={e => setForm(f => ({ ...f, quilometragem: e.target.value }))} required /></div>
                </div>
                <div className="form-group"><label>Custo (R$) *</label><input type="number" step="0.01" min="0" value={form.custo} onChange={e => setForm(f => ({ ...f, custo: e.target.value }))} required /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Avaria */}
      {modal === 'avaria' && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
          <div className="modal">
            <div className="modal-header">
              <h3>Registrar Avaria</h3>
              <button className="btn-icon" onClick={() => setModal(null)}><svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width={20} height={20}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>
            </div>
            <form onSubmit={saveAvaria}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                <div className="form-group"><label>Descrição *</label><textarea value={form.descricao} onChange={e => setForm(f => ({ ...f, descricao: e.target.value }))} required /></div>
                <div className="form-group"><label>Motorista responsável *</label><input value={form.motorista} onChange={e => setForm(f => ({ ...f, motorista: e.target.value }))} required /></div>
                <div className="form-row">
                  <div className="form-group"><label>Valor gasto (R$)</label><input type="number" step="0.01" min="0" value={form.valor} onChange={e => setForm(f => ({ ...f, valor: e.target.value }))} /></div>
                  <div className="form-group"><label>Status</label><select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}><option value="pendente">Pendente</option><option value="consertado">Consertado</option></select></div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(null)}>Cancelar</button>
                <button type="submit" className="btn btn-primary">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
