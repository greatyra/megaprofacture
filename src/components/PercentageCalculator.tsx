import { useState, useMemo } from 'react';
import { Percent, ArrowUpRight, ArrowDownRight, Calculator, RefreshCw, TrendingUp, DollarSign, PieChart } from 'lucide-react';
import { StandardCalculator } from './StandardCalculator';

type CalcType = 'percentage' | 'proportion' | 'variation' | 'increase' | 'margin';

export const PercentageCalculator: React.FC = () => {
  const [activeMode, setActiveMode] = useState<CalcType>('percentage');
  const [isStandardCalcOpen, setIsStandardCalcOpen] = useState(false);

  const [p1, setP1] = useState<string>('');
  const [p2, setP2] = useState<string>('');

  const [pr1, setPr1] = useState<string>('');
  const [pr2, setPr2] = useState<string>('');

  const [v1, setV1] = useState<string>('');
  const [v2, setV2] = useState<string>('');

  const [iValue, setIValue] = useState<string>('');
  const [iPercent, setIPercent] = useState<string>('');
  const [iMode, setIMode] = useState<'add' | 'sub'>('add');

  const [mCost, setMCost] = useState<string>('');
  const [mMargin, setMMargin] = useState<string>('');

  // Computed results using useMemo — recalculates only when relevant inputs change
  const pResult = useMemo(() => {
    const val1 = parseFloat(p1);
    const val2 = parseFloat(p2);
    return (!isNaN(val1) && !isNaN(val2)) ? (val1 / 100) * val2 : null;
  }, [p1, p2]);

  const prResult = useMemo(() => {
    const valPr1 = parseFloat(pr1);
    const valPr2 = parseFloat(pr2);
    return (!isNaN(valPr1) && !isNaN(valPr2) && valPr2 !== 0) ? (valPr1 / valPr2) * 100 : null;
  }, [pr1, pr2]);

  const vResult = useMemo(() => {
    const oldVal = parseFloat(v1);
    const newVal = parseFloat(v2);
    return (!isNaN(oldVal) && !isNaN(newVal) && oldVal !== 0) ? ((newVal - oldVal) / oldVal) * 100 : null;
  }, [v1, v2]);

  const iResult = useMemo(() => {
    const base = parseFloat(iValue);
    const pct = parseFloat(iPercent);
    if (isNaN(base) || isNaN(pct)) return null;
    return iMode === 'add' ? base * (1 + pct / 100) : base * (1 - pct / 100);
  }, [iValue, iPercent, iMode]);

  const mPrice = useMemo(() => {
    const cost = parseFloat(mCost);
    const margin = parseFloat(mMargin);
    return (!isNaN(cost) && !isNaN(margin) && margin < 100) ? cost / (1 - margin / 100) : null;
  }, [mCost, mMargin]);

  const resetAll = () => {
    setP1(''); setP2('');
    setPr1(''); setPr2('');
    setV1(''); setV2('');
    setIValue(''); setIPercent('');
    setMCost(''); setMMargin('');
  };

  const tabs: { key: CalcType; icon: React.ReactNode; label: string }[] = [
    { key: 'percentage', icon: <Percent size={18} />, label: 'Simple' },
    { key: 'proportion', icon: <PieChart size={18} />, label: '% de' },
    { key: 'variation', icon: <TrendingUp size={18} />, label: 'Variation' },
    { key: 'increase', icon: <ArrowUpRight size={18} />, label: '+/- %' },
    { key: 'margin', icon: <DollarSign size={18} />, label: 'Marge' },
  ];

  return (
    <div className="calc-wrapper">
      <div className="component-header">
        <div className="component-header-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success-color, #10b981)' }}>
          <Calculator size={24} />
        </div>
        <div className="component-header-text">
          <h2>Calculateur de Pourcentage</h2>
          <p>Outil de calcul commercial rapide</p>
        </div>
        <div className="component-header-actions">
          <button 
            onClick={resetAll}
            className="btn btn-outline" 
            style={{ padding: '0.5rem', borderRadius: '8px' }}
            title="Réinitialiser tous les champs"
            aria-label="Réinitialiser tous les champs"
          >
            <RefreshCw size={18} />
          </button>
          <button 
            onClick={() => setIsStandardCalcOpen(!isStandardCalcOpen)}
            className={`btn ${isStandardCalcOpen ? 'btn-primary' : 'btn-outline'}`}
            style={{ padding: '0.5rem 0.75rem', borderRadius: '8px', fontSize: '0.85rem' }}
            aria-label={isStandardCalcOpen ? 'Fermer la calculatrice standard' : 'Ouvrir la calculatrice standard'}
          >
            <Calculator size={18} />
          </button>
        </div>
      </div>

      <div className="calc-card">
        
        {/* Navigation Tabs — scrollable on mobile */}
        <div className="calc-tabs" role="tablist" aria-label="Modes de calcul">
          {tabs.map(tab => (
            <button 
              key={tab.key}
              className={`calc-tab ${activeMode === tab.key ? 'active' : ''}`}
              onClick={() => setActiveMode(tab.key)}
              role="tab"
              aria-selected={activeMode === tab.key}
              aria-label={tab.label}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        <div className="calc-body">
          {/* Mode Simple Percentage */}
          {activeMode === 'percentage' && (
            <div className="fade-in">
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Calculez combien représente un pourcentage sur un montant donné.</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '100px' }}>
                  <label className="input-label">Pourcentage (%)</label>
                  <input type="number" className="input-field" value={p1} onChange={e => setP1(e.target.value)} placeholder="Ex: 20" />
                </div>
                <div style={{ marginTop: '1.5rem', color: 'var(--text-secondary)', fontWeight: 600 }}>de</div>
                <div style={{ flex: 1, minWidth: '100px' }}>
                  <label className="input-label">Montant total</label>
                  <input type="number" className="input-field" value={p2} onChange={e => setP2(e.target.value)} placeholder="Ex: 1500" />
                </div>
              </div>
              <div className="calc-result" style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Résultat</div>
                <div className="calc-result-value">
                  {pResult !== null ? pResult.toLocaleString() : '—'}
                </div>
              </div>
            </div>
          )}

          {/* Mode Proportion */}
          {activeMode === 'proportion' && (
            <div className="fade-in">
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Déterminez quel pourcentage représente une valeur par rapport à une autre.</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '100px' }}>
                  <label className="input-label">Le montant</label>
                  <input type="number" className="input-field" value={pr1} onChange={e => setPr1(e.target.value)} placeholder="Ex: 50" />
                </div>
                <div style={{ marginTop: '1.5rem', color: 'var(--text-secondary)', fontWeight: 600 }}>est quel % de</div>
                <div style={{ flex: 1, minWidth: '100px' }}>
                  <label className="input-label">Référence</label>
                  <input type="number" className="input-field" value={pr2} onChange={e => setPr2(e.target.value)} placeholder="Ex: 200" />
                </div>
              </div>
              <div className="calc-result" style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Proportion</div>
                <div className="calc-result-value">
                  {prResult !== null ? `${prResult.toLocaleString(undefined, { maximumFractionDigits: 2 })}%` : '—'}
                </div>
              </div>
            </div>
          )}

          {/* Mode Variation */}
          {activeMode === 'variation' && (
            <div className="fade-in">
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Calculez le taux de variation entre deux valeurs.</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '100px' }}>
                  <label className="input-label">Valeur initiale</label>
                  <input type="number" className="input-field" value={v1} onChange={e => setV1(e.target.value)} placeholder="Ancien prix" />
                </div>
                <div style={{ marginTop: '1.5rem', color: 'var(--text-secondary)', fontWeight: 600 }}>→</div>
                <div style={{ flex: 1, minWidth: '100px' }}>
                  <label className="input-label">Valeur finale</label>
                  <input type="number" className="input-field" value={v2} onChange={e => setV2(e.target.value)} placeholder="Nouveau prix" />
                </div>
              </div>
              <div className="calc-result" style={{ backgroundColor: vResult && vResult > 0 ? 'rgba(16, 185, 129, 0.05)' : vResult && vResult < 0 ? 'rgba(239, 68, 68, 0.05)' : 'rgba(59, 130, 246, 0.05)' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Variation en %</div>
                <div className="calc-result-value" style={{ color: vResult && vResult > 0 ? '#10b981' : vResult && vResult < 0 ? '#ef4444' : 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  {vResult !== null && vResult > 0 && <ArrowUpRight size={28} />}
                  {vResult !== null && vResult < 0 && <ArrowDownRight size={28} />}
                  {vResult !== null ? `${vResult > 0 ? '+' : ''}${vResult.toFixed(2)}%` : '—'}
                </div>
              </div>
            </div>
          )}

          {/* Mode Increase/Decrease */}
          {activeMode === 'increase' && (
            <div className="fade-in">
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Ajoutez ou soustrayez un pourcentage à une valeur.</p>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 2, minWidth: '120px' }}>
                  <label className="input-label">Valeur de base</label>
                  <input type="number" className="input-field" value={iValue} onChange={e => setIValue(e.target.value)} placeholder="Ex: 100" />
                </div>
                <div style={{ flex: 1, minWidth: '90px' }}>
                  <label className="input-label">Action</label>
                  <select className="input-field" value={iMode} onChange={e => setIMode(e.target.value as 'add' | 'sub')}>
                    <option value="add">+ Ajouter</option>
                    <option value="sub">- Soustraire</option>
                  </select>
                </div>
                <div style={{ flex: 1, minWidth: '80px' }}>
                  <label className="input-label">Pct (%)</label>
                  <input type="number" className="input-field" value={iPercent} onChange={e => setIPercent(e.target.value)} placeholder="15" />
                </div>
              </div>
              <div className="calc-result" style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Valeur finale</div>
                <div className="calc-result-value">
                  {iResult !== null ? iResult.toLocaleString() : '—'}
                </div>
              </div>
            </div>
          )}

          {/* Mode Margin */}
          {activeMode === 'margin' && (
            <div className="fade-in">
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Calculez le prix de vente nécessaire pour obtenir une marge souhaitée.</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '100px' }}>
                  <label className="input-label">Coût d'achat</label>
                  <input type="number" className="input-field" value={mCost} onChange={e => setMCost(e.target.value)} placeholder="Ex: 50" />
                </div>
                <div style={{ flex: 1, minWidth: '100px' }}>
                  <label className="input-label">Marge cible (%)</label>
                  <input type="number" className="input-field" value={mMargin} onChange={e => setMMargin(e.target.value)} placeholder="Ex: 30" />
                </div>
              </div>
              <div className="calc-result" style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Prix de vente conseillé</div>
                <div className="calc-result-value">
                  {mPrice !== null ? mPrice.toLocaleString(undefined, { maximumFractionDigits: 2 }) : '—'}
                </div>
                {mPrice && (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                    Bénéfice : {(mPrice - (parseFloat(mCost) || 0)).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>

      {isStandardCalcOpen && (
        <StandardCalculator onClose={() => setIsStandardCalcOpen(false)} />
      )}
    </div>
  );
};
