import { useState, useEffect } from 'react';

// Chave do localStorage para persistir as configurações
const STORAGE_KEY = 'je_calc_config';

const DEFAULTS = {
  kmSemanal: 1400,
  kmDiario: 200,
  diaria: 78,
  valorBase: 800,
};

function calcular({ kmTotal, valorBase, kmSemanal, kmDiario, diaria }) {
  const km = parseFloat(kmTotal) || 0;
  const vb = parseFloat(valorBase) || 0;
  const limSemanal = parseFloat(kmSemanal) || 1;
  const limDiario = parseFloat(kmDiario) || 1;
  const valorDiaria = parseFloat(diaria) || 0;

  if (km <= limSemanal) {
    return {
      total: vb,
      extras: 0,
      diasExtras: 0,
      linhas: [
        `✅ KM rodado (${km.toLocaleString()}) dentro do limite semanal (${limSemanal.toLocaleString()} km)`,
        `💰 Valor base: R$ ${vb.toFixed(2)}`,
        `✔️ Sem cobrança adicional`,
      ],
    };
  }

  const kmExcedente = km - limSemanal;
  const diasExtras = Math.ceil(kmExcedente / limDiario);
  const extras = diasExtras * valorDiaria;
  const total = vb + extras;

  const linhas = [
    `📍 KM total rodado: ${km.toLocaleString()} km`,
    `🔢 Limite semanal: ${limSemanal.toLocaleString()} km`,
    `⚠️ KM excedente: ${kmExcedente.toLocaleString()} km`,
    `📅 Limite por dia extra: ${limDiario.toLocaleString()} km`,
    '',
  ];

  let kmRestante = kmExcedente;
  for (let i = 1; i <= diasExtras; i++) {
    const kmDia = Math.min(kmRestante, limDiario);
    linhas.push(`  📌 Dia extra ${i}: ${kmDia.toLocaleString()} km → R$ ${valorDiaria.toFixed(2)}`);
    kmRestante -= limDiario;
  }

  linhas.push('');
  linhas.push(`💰 Valor base: R$ ${vb.toFixed(2)}`);
  linhas.push(`➕ ${diasExtras} diária(s) × R$ ${valorDiaria.toFixed(2)} = R$ ${extras.toFixed(2)}`);

  return { total, extras, diasExtras, linhas };
}

export default function Calculadora() {
  // Config persistida no localStorage
  const [config, setConfig] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return saved ? { ...DEFAULTS, ...saved } : DEFAULTS;
    } catch { return DEFAULTS; }
  });

  const [kmTotal, setKmTotal] = useState('');
  const [resultado, setResultado] = useState(null);
  const [editandoConfig, setEditandoConfig] = useState(false);
  const [configTemp, setConfigTemp] = useState(config);

  // Persiste config no localStorage toda vez que mudar
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  }, [config]);

  const setC = (k, v) => setConfigTemp(c => ({ ...c, [k]: v }));

  const salvarConfig = () => {
    // Valida que todos os valores são positivos
    const erros = Object.entries(configTemp).filter(([, v]) => !v || parseFloat(v) <= 0);
    if (erros.length > 0) return;
    setConfig({ ...configTemp });
    setEditandoConfig(false);
    setResultado(null);
  };

  const resetConfig = () => {
    setConfigTemp(DEFAULTS);
    setConfig(DEFAULTS);
    setEditandoConfig(false);
    setResultado(null);
  };

  const calcularHandler = () => {
    if (!kmTotal || parseFloat(kmTotal) < 0) return;
    setResultado(calcular({ kmTotal, valorBase: config.valorBase, ...config }));
  };

  const exemplos = [
    { km: config.kmSemanal, desc: 'Exatamente no limite — sem extras' },
    { km: config.kmSemanal + config.kmDiario, desc: `+${config.kmDiario} km → 1 dia extra` },
    { km: config.kmSemanal + config.kmDiario * 2, desc: `+${config.kmDiario * 2} km → 2 dias extras` },
    { km: config.kmSemanal + config.kmDiario * 3.5, desc: `+${config.kmDiario * 3.5} km → 4 dias extras` },
  ];

  return (
    <>
      <div className="page-header">
        <h2>Calculadora de Quilometragem</h2>
        <button
          className={`btn ${editandoConfig ? 'btn-success' : 'btn-outline'}`}
          onClick={() => { setEditandoConfig(v => !v); setConfigTemp(config); }}
        >
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {editandoConfig ? 'Fechar configurações' : 'Configurar valores'}
        </button>
      </div>

      <div className="page-body">
        <div style={{ maxWidth: 600 }}>

          {/* Painel de configuração */}
          {editandoConfig && (
            <div className="card mb-4" style={{ border: '2px solid var(--primary)', borderRadius: 10 }}>
              <div className="card-header" style={{ background: 'var(--primary-light)' }}>
                <h3 style={{ color: 'var(--primary)' }}>⚙️ Configurações da calculadora</h3>
                <span className="text-sm" style={{ color: 'var(--primary)' }}>Valores salvos automaticamente</span>
              </div>
              <div className="card-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Limite semanal (km)</label>
                    <input
                      type="number" min="1" step="1"
                      value={configTemp.kmSemanal}
                      onChange={e => setC('kmSemanal', e.target.value)}
                    />
                    <span className="text-sm text-gray" style={{ marginTop: 4, display: 'block' }}>
                      Máx. de km por semana sem cobrança extra
                    </span>
                  </div>
                  <div className="form-group">
                    <label>Valor base da semana (R$)</label>
                    <input
                      type="number" min="0" step="0.01"
                      value={configTemp.valorBase}
                      onChange={e => setC('valorBase', e.target.value)}
                    />
                    <span className="text-sm text-gray" style={{ marginTop: 4, display: 'block' }}>
                      Valor padrão preenchido na calculadora
                    </span>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Limite por dia extra (km)</label>
                    <input
                      type="number" min="1" step="1"
                      value={configTemp.kmDiario}
                      onChange={e => setC('kmDiario', e.target.value)}
                    />
                    <span className="text-sm text-gray" style={{ marginTop: 4, display: 'block' }}>
                      Cada dia extra permite até este valor
                    </span>
                  </div>
                  <div className="form-group">
                    <label>Valor da diária extra (R$)</label>
                    <input
                      type="number" min="0" step="0.01"
                      value={configTemp.diaria}
                      onChange={e => setC('diaria', e.target.value)}
                    />
                    <span className="text-sm text-gray" style={{ marginTop: 4, display: 'block' }}>
                      Cobrado por cada dia extra excedido
                    </span>
                  </div>
                </div>
                <div className="flex gap-2" style={{ marginTop: 4 }}>
                  <button className="btn btn-primary" onClick={salvarConfig}>Salvar configurações</button>
                  <button className="btn btn-outline" onClick={resetConfig}>Restaurar padrões</button>
                </div>
              </div>
            </div>
          )}

          {/* Cards de resumo das regras atuais */}
          <div className="card mb-4">
            <div className="card-header">
              <h3>Regras de cobrança ativas</h3>
            </div>
            <div className="card-body">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, textAlign: 'center' }}>
                {[
                  { valor: config.kmSemanal.toLocaleString(), label: 'KM / semana', cor: 'var(--primary)', bg: 'var(--primary-light)' },
                  { valor: `R$ ${parseFloat(config.valorBase).toFixed(0)}`, label: 'Valor base', cor: '#7c3aed', bg: '#ede9fe' },
                  { valor: `R$ ${parseFloat(config.diaria).toFixed(0)}`, label: 'Por dia extra', cor: 'var(--warning)', bg: 'var(--warning-light)' },
                  { valor: config.kmDiario.toLocaleString(), label: 'KM / dia extra', cor: 'var(--success)', bg: 'var(--success-light)' },
                ].map(c => (
                  <div key={c.label} style={{ background: c.bg, borderRadius: 8, padding: '14px 8px' }}>
                    <div style={{ fontSize: 20, fontWeight: 700, color: c.cor }}>{c.valor}</div>
                    <div style={{ fontSize: 11, color: 'var(--gray-600)', marginTop: 4 }}>{c.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Calculadora */}
          <div className="card mb-4">
            <div className="card-header"><h3>Calcular cobrança</h3></div>
            <div className="card-body">
              <div className="form-row">
                <div className="form-group">
                  <label>KM total rodado na semana</label>
                  <input
                    type="number" min="0" placeholder={`Ex: ${config.kmSemanal + config.kmDiario}`}
                    value={kmTotal}
                    onChange={e => { setKmTotal(e.target.value); setResultado(null); }}
                  />
                </div>
                <div className="form-group">
                  <label>Valor base da semana (R$)</label>
                  <input
                    type="number" min="0" step="0.01"
                    value={config.valorBase}
                    onChange={e => {
                      setConfig(c => ({ ...c, valorBase: e.target.value }));
                      setResultado(null);
                    }}
                  />
                </div>
              </div>
              <button
                className="btn btn-primary w-full"
                style={{ justifyContent: 'center' }}
                onClick={calcularHandler}
                disabled={!kmTotal}
              >
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                Calcular
              </button>

              {resultado && (
                <div className="calc-result">
                  <div style={{ fontSize: 12, color: 'var(--primary)', marginBottom: 4, fontWeight: 600 }}>
                    TOTAL A PAGAR
                  </div>
                  <div className="total">R$ {resultado.total.toFixed(2)}</div>

                  {resultado.diasExtras > 0 && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                      <span className="badge badge-red">
                        {resultado.diasExtras} dia(s) extra
                      </span>
                      <span className="badge badge-blue">
                        + R$ {resultado.extras.toFixed(2)} em diárias
                      </span>
                    </div>
                  )}

                  <div className="breakdown">
                    {resultado.linhas.map((l, i) =>
                      l === '' ? <div key={i} style={{ marginTop: 4 }} /> : <div key={i}>{l}</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Exemplos rápidos */}
          <div className="card">
            <div className="card-header">
              <h3>Exemplos rápidos</h3>
              <span className="text-sm text-gray">Clique para preencher automaticamente</span>
            </div>
            <div className="card-body" style={{ padding: '8px 20px' }}>
              {exemplos.map((ex, i) => {
                const res = calcular({ kmTotal: ex.km, valorBase: config.valorBase, ...config });
                return (
                  <div
                    key={i}
                    style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '10px 0', borderBottom: i < exemplos.length - 1 ? '1px solid var(--gray-100)' : 'none',
                      cursor: 'pointer',
                    }}
                    onClick={() => {
                      setKmTotal(String(ex.km));
                      setResultado(calcular({ kmTotal: ex.km, valorBase: config.valorBase, ...config }));
                    }}
                  >
                    <div>
                      <strong>{ex.km.toLocaleString()} km</strong>
                      <span className="text-gray" style={{ marginLeft: 8 }}>— {ex.desc}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <strong style={{ color: res.diasExtras > 0 ? 'var(--danger)' : 'var(--success)' }}>
                        R$ {res.total.toFixed(2)}
                      </strong>
                      <span className="badge badge-blue">usar</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
