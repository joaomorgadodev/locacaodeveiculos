import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Login() {
  const [modo, setModo] = useState('login'); // 'login' | 'cadastro'
  const [form, setForm] = useState({ nome: '', email: '', senha: '', confirmar: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleLogin = async e => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email: form.email, senha: form.senha });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao fazer login');
    } finally { setLoading(false); }
  };

  const handleCadastro = async e => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);
    if (form.senha !== form.confirmar) {
      setError('As senhas não coincidem');
      setLoading(false);
      return;
    }
    try {
      await api.post('/auth/register', { nome: form.nome, email: form.email, senha: form.senha });
      setSuccess('Conta criada com sucesso! Faça o login.');
      setForm(f => ({ ...f, nome: '', senha: '', confirmar: '' }));
      setTimeout(() => setModo('login'), 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao criar conta');
    } finally { setLoading(false); }
  };

  const trocarModo = (m) => {
    setModo(m);
    setError('');
    setSuccess('');
    setForm({ nome: '', email: '', senha: '', confirmar: '' });
  };

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Logo */}
        <div className="login-logo">
          <div className="logo-icon">
            <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </div>
          <h1>J & E Locação</h1>
          <p>Sistema de Gestão de Veículos</p>
        </div>

        {/* Toggle Login / Cadastro */}
        <div style={{
          display: 'flex', background: 'var(--gray-100)',
          borderRadius: 8, padding: 4, marginBottom: 24, gap: 4
        }}>
          {['login', 'cadastro'].map(m => (
            <button
              key={m}
              type="button"
              onClick={() => trocarModo(m)}
              style={{
                flex: 1, padding: '8px 0', border: 'none', borderRadius: 6,
                fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
                background: modo === m ? 'white' : 'transparent',
                color: modo === m ? 'var(--gray-800)' : 'var(--gray-500)',
                boxShadow: modo === m ? 'var(--shadow)' : 'none',
              }}
            >
              {m === 'login' ? 'Entrar' : 'Criar conta'}
            </button>
          ))}
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Formulário de Login */}
        {modo === 'login' && (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>E-mail</label>
              <input type="email" placeholder="seu@email.com"
                value={form.email} onChange={e => set('email', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Senha</label>
              <input type="password" placeholder="••••••••"
                value={form.senha} onChange={e => set('senha', e.target.value)} required />
            </div>
            <button
              className="btn btn-primary w-full"
              style={{ justifyContent: 'center', marginTop: 8 }}
              disabled={loading}
            >
              {loading ? <span className="spinner" /> : 'Entrar'}
            </button>
          </form>
        )}

        {/* Formulário de Cadastro */}
        {modo === 'cadastro' && (
          <form onSubmit={handleCadastro}>
            <div className="form-group">
              <label>Nome completo</label>
              <input type="text" placeholder="Seu nome"
                value={form.nome} onChange={e => set('nome', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>E-mail</label>
              <input type="email" placeholder="seu@email.com"
                value={form.email} onChange={e => set('email', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Senha <span style={{ color: 'var(--gray-400)', fontWeight: 400 }}>(mínimo 6 caracteres)</span></label>
              <input type="password" placeholder="••••••••"
                value={form.senha} onChange={e => set('senha', e.target.value)} required minLength={6} />
            </div>
            <div className="form-group">
              <label>Confirmar senha</label>
              <input type="password" placeholder="••••••••"
                value={form.confirmar} onChange={e => set('confirmar', e.target.value)} required minLength={6} />
            </div>
            <button
              className="btn btn-primary w-full"
              style={{ justifyContent: 'center', marginTop: 8 }}
              disabled={loading}
            >
              {loading ? <span className="spinner" /> : 'Criar conta'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
