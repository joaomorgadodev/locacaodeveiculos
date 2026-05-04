import { useEffect, useState } from 'react';
import api from '../services/api';

const emptyForm = { nome: '', email: '', senha: '', confirmar: '' };

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [modal, setModal] = useState(null); // 'novo' | { id, nome } (alterar senha)
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const logado = JSON.parse(localStorage.getItem('user') || '{}');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const load = () => api.get('/usuarios').then(r => setUsuarios(r.data));

  useEffect(() => { load(); }, []);

  const openNovo = () => {
    setForm(emptyForm); setError(''); setSuccess(''); setModal('novo');
  };

  const openSenha = u => {
    setForm({ ...emptyForm }); setError(''); setSuccess(''); setModal({ id: u.id, nome: u.nome });
  };

  const salvarNovo = async e => {
    e.preventDefault(); setError(''); setLoading(true);
    if (form.senha !== form.confirmar) { setError('As senhas não coincidem'); setLoading(false); return; }
    try {
      await api.post('/usuarios', { nome: form.nome, email: form.email, senha: form.senha });
      setSuccess('Usuário criado com sucesso!');
      load();
      setTimeout(() => { setModal(null); setSuccess(''); }, 1200);
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao criar usuário');
    } finally { setLoading(false); }
  };

  const salvarSenha = async e => {
    e.preventDefault(); setError(''); setLoading(true);
    if (form.senha !== form.confirmar) { setError('As senhas não coincidem'); setLoading(false); return; }
    try {
      await api.patch(`/usuarios/${modal.id}/senha`, { senha: form.senha });
      setSuccess('Senha alterada!');
      setTimeout(() => { setModal(null); setSuccess(''); }, 1200);
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao alterar senha');
    } finally { setLoading(false); }
  };

  const excluir = async u => {
    if (!window.confirm(`Excluir usuário "${u.nome}"? Esta ação não pode ser desfeita.`)) return;
    try {
      await api.delete(`/usuarios/${u.id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.error || 'Erro ao excluir');
    }
  };

  const fechar = () => { setModal(null); setError(''); setSuccess(''); };

  return (
    <>
      <div className="page-header">
        <h2>Usuários do Sistema</h2>
        <button className="btn btn-primary" onClick={openNovo}>
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Novo Usuário
        </button>
      </div>

      <div className="page-body">
        <div className="card">
          <div className="card-header">
            <h3>Usuários cadastrados</h3>
            <span className="text-sm text-gray">{usuarios.length} usuário(s)</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>Criado em</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.length === 0 ? (
                  <tr><td colSpan={4} className="table-empty">Nenhum usuário encontrado</td></tr>
                ) : usuarios.map(u => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.nome}</strong>
                      {u.id === logado.id && (
                        <span className="badge badge-blue" style={{ marginLeft: 8 }}>Você</span>
                      )}
                    </td>
                    <td>{u.email}</td>
                    <td>{new Date(u.criado_em).toLocaleDateString('pt-BR')}</td>
                    <td>
                      <div className="flex gap-2">
                        <button className="btn btn-outline btn-sm" onClick={() => openSenha(u)}>
                          Alterar senha
                        </button>
                        {u.id !== logado.id && (
                          <button className="btn btn-sm" style={{ background: 'var(--danger-light)', color: 'var(--danger)', border: '1px solid #fca5a5' }} onClick={() => excluir(u)}>
                            Excluir
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal Novo Usuário */}
      {modal === 'novo' && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && fechar()}>
          <div className="modal">
            <div className="modal-header">
              <h3>Novo Usuário</h3>
              <button className="btn-icon" onClick={fechar}>
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width={20} height={20}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={salvarNovo}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}
                <div className="form-group">
                  <label>Nome completo *</label>
                  <input value={form.nome} onChange={e => set('nome', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>E-mail *</label>
                  <input type="email" value={form.email} onChange={e => set('email', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Senha * <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>(mínimo 6 caracteres)</span></label>
                  <input type="password" value={form.senha} onChange={e => set('senha', e.target.value)} required minLength={6} />
                </div>
                <div className="form-group">
                  <label>Confirmar senha *</label>
                  <input type="password" value={form.confirmar} onChange={e => set('confirmar', e.target.value)} required minLength={6} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={fechar}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <span className="spinner" /> : 'Criar usuário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Alterar Senha */}
      {modal && modal.id && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && fechar()}>
          <div className="modal">
            <div className="modal-header">
              <h3>Alterar senha — {modal.nome}</h3>
              <button className="btn-icon" onClick={fechar}>
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" width={20} height={20}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={salvarSenha}>
              <div className="modal-body">
                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}
                <div className="form-group">
                  <label>Nova senha * <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>(mínimo 6 caracteres)</span></label>
                  <input type="password" value={form.senha} onChange={e => set('senha', e.target.value)} required minLength={6} autoFocus />
                </div>
                <div className="form-group">
                  <label>Confirmar nova senha *</label>
                  <input type="password" value={form.confirmar} onChange={e => set('confirmar', e.target.value)} required minLength={6} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={fechar}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <span className="spinner" /> : 'Salvar senha'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
