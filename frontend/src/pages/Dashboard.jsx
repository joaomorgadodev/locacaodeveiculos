import { useEffect, useState } from 'react';
import api from '../services/api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/veiculos/stats/dashboard').then(r => setStats(r.data));
  }, []);

  if (!stats) return <div className="loading-page"><div className="spinner" style={{ borderTopColor: '#6b7280', borderColor: '#e5e7eb' }} /> Carregando...</div>;

  return (
    <>
      <div className="page-header">
        <h2>Dashboard</h2>
        <span className="text-sm text-gray">{new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
      </div>
      <div className="page-body">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#dbeafe' }}>
              <svg fill="none" viewBox="0 0 24 24" stroke="#1d4ed8"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>
            </div>
            <div className="stat-info">
              <div className="stat-value">{stats.total_veiculos}</div>
              <div className="stat-label">Total de Veículos</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#dcfce7' }}>
              <svg fill="none" viewBox="0 0 24 24" stroke="#16a34a"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <div className="stat-info">
              <div className="stat-value">{stats.veiculos_ativos}</div>
              <div className="stat-label">Veículos Ativos</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fee2e2' }}>
              <svg fill="none" viewBox="0 0 24 24" stroke="#dc2626"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            </div>
            <div className="stat-info">
              <div className="stat-value">{stats.multas_pendentes}</div>
              <div className="stat-label">Multas Pendentes</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fef3c7' }}>
              <svg fill="none" viewBox="0 0 24 24" stroke="#d97706"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
            <div className="stat-info">
              <div className="stat-value">R$ {stats.total_multas_pendentes.toFixed(2)}</div>
              <div className="stat-label">Valor em Multas</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#ede9fe' }}>
              <svg fill="none" viewBox="0 0 24 24" stroke="#7c3aed"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <div className="stat-info">
              <div className="stat-value">{stats.avarias_pendentes}</div>
              <div className="stat-label">Avarias Pendentes</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Manutenções Recentes</h3>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Veículo</th>
                  <th>Serviço</th>
                  <th>Data</th>
                  <th>KM</th>
                  <th>Custo</th>
                </tr>
              </thead>
              <tbody>
                {stats.manutencoes_recentes.length === 0 ? (
                  <tr><td colSpan={5} className="table-empty">Nenhuma manutenção registrada</td></tr>
                ) : stats.manutencoes_recentes.map(m => (
                  <tr key={m.id}>
                    <td><strong>{m.modelo}</strong><br /><span className="text-gray text-sm">{m.placa}</span></td>
                    <td>{m.tipo_servico}</td>
                    <td>{new Date(m.data + 'T00:00:00').toLocaleDateString('pt-BR')}</td>
                    <td>{m.quilometragem.toLocaleString()} km</td>
                    <td>R$ {m.custo.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
