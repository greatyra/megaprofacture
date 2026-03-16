import React, { useState, useEffect } from 'react';
import { Percent, ArrowUpRight, ArrowDownRight, Calculator, RefreshCw, TrendingUp, DollarSign, PieChart } from 'lucide-react';
import { StandardCalculator } from './StandardCalculator';

type CalcType = 'percentage' | 'proportion' | 'variation' | 'increase' | 'margin';

export const PercentageCalculator: React.FC = () => {
  const [activeMode, setActiveMode] = useState<CalcType>('percentage');
  const [isStandardCalcOpen, setIsStandardCalcOpen] = useState(false);

  const [p1, setP1] = useState<string>('');
  const [p2, setP2] = useState<string>('');
  const [pResult, setPResult] = useState<number | null>(null);

  // Proportion: X is what % of Y
  const [pr1, setPr1] = useState<string>('');
  const [pr2, setPr2] = useState<string>('');
  const [prResult, setPrResult] = useState<number | null>(null);

  // Variation: Change from X to Y
  const [v1, setV1] = useState<string>('');
  const [v2, setV2] = useState<string>('');
  const [vResult, setVResult] = useState<number | null>(null);

  // Increase/Decrease: Add X% to Y
  const [iValue, setIValue] = useState<string>('');
  const [iPercent, setIPercent] = useState<string>('');
  const [iMode, setIMode] = useState<'add' | 'sub'>('add');
  const [iResult, setIResult] = useState<number | null>(null);

  // Margin: Selling price from Cost and Margin%
  const [mCost, setMCost] = useState<string>('');
  const [mMargin, setMMargin] = useState<string>('');
  const [mPrice, setMPrice] = useState<number | null>(null);

  // Calculations
  useEffect(() => {
    // Mode percentage
    const val1 = parseFloat(p1);
    const val2 = parseFloat(p2);
    if (!isNaN(val1) && !isNaN(val2)) {
      setPResult((val1 / 100) * val2);
    } else {
      setPResult(null);
    }

    // Mode proportion
    const valPr1 = parseFloat(pr1);
    const valPr2 = parseFloat(pr2);
    if (!isNaN(valPr1) && !isNaN(valPr2) && valPr2 !== 0) {
      setPrResult((valPr1 / valPr2) * 100);
    } else {
      setPrResult(null);
    }

    // Mode variation
    const oldVal = parseFloat(v1);
    const newVal = parseFloat(v2);
    if (!isNaN(oldVal) && !isNaN(newVal) && oldVal !== 0) {
      setVResult(((newVal - oldVal) / oldVal) * 100);
    } else {
      setVResult(null);
    }

    // Mode increase/decrease
    const base = parseFloat(iValue);
    const pct = parseFloat(iPercent);
    if (!isNaN(base) && !isNaN(pct)) {
      setIResult(iMode === 'add' ? base * (1 + pct / 100) : base * (1 - pct / 100));
    } else {
      setIResult(null);
    }

    // Mode Margin
    const cost = parseFloat(mCost);
    const margin = parseFloat(mMargin);
    if (!isNaN(cost) && !isNaN(margin) && margin < 100) {
      setMPrice(cost / (1 - margin / 100));
    } else {
      setMPrice(null);
    }
  }, [p1, p2, pr1, pr2, v1, v2, iValue, iPercent, iMode, mCost, mMargin]);

  const resetAll = () => {
    setP1(''); setP2('');
    setPr1(''); setPr2('');
    setV1(''); setV2('');
    setIValue(''); setIPercent('');
    setMCost(''); setMMargin('');
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem 0' }}>
      <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
         <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success-color, #10b981)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Calculator size={24} />
         </div>
         <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>Calculateur de Pourcentage</h2>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Outil de calcul commercial rapide</p>
         </div>
         <button 
           onClick={resetAll}
           className="btn btn-outline" 
           style={{ padding: '0.5rem', borderRadius: '8px' }}
           title="Réinitialiser tous les champs"
         >
           <RefreshCw size={18} />
         </button>
          <button 
            onClick={() => setIsStandardCalcOpen(!isStandardCalcOpen)}
            className={`btn ${isStandardCalcOpen ? 'btn-primary' : 'btn-outline'}`}
            style={{ padding: '0.5rem 1rem', borderRadius: '8px', fontSize: '0.85rem' }}
          >
            <Calculator size={18} />
            {isStandardCalcOpen ? 'Fermer' : 'Calculatrice'}
          </button>
       </div>

      <div style={{ backgroundColor: 'var(--panel-bg)', borderRadius: '16px', border: '1px solid var(--border-color)', overflow: 'hidden', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}>
        
        {/* Navigation Tabs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--inv-table-row-even)' }}>
          <button 
            onClick={() => setActiveMode('percentage')}
            style={{ padding: '1rem 0.5rem', border: 'none', background: activeMode === 'percentage' ? 'var(--panel-bg)' : 'transparent', color: activeMode === 'percentage' ? 'var(--primary-color)' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', borderBottom: activeMode === 'percentage' ? '2px solid var(--primary-color)' : 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}
          >
            <Percent size={18} /> Simple
          </button>
          <button 
            onClick={() => setActiveMode('proportion')}
            style={{ padding: '1rem 0.5rem', border: 'none', background: activeMode === 'proportion' ? 'var(--panel-bg)' : 'transparent', color: activeMode === 'proportion' ? 'var(--primary-color)' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', borderBottom: activeMode === 'proportion' ? '2px solid var(--primary-color)' : 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}
          >
            <PieChart size={18} /> % de
          </button>
          <button 
            onClick={() => setActiveMode('variation')}
            style={{ padding: '1rem 0.5rem', border: 'none', background: activeMode === 'variation' ? 'var(--panel-bg)' : 'transparent', color: activeMode === 'variation' ? 'var(--primary-color)' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', borderBottom: activeMode === 'variation' ? '2px solid var(--primary-color)' : 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}
          >
            <TrendingUp size={18} /> Variation
          </button>
          <button 
            onClick={() => setActiveMode('increase')}
            style={{ padding: '1rem 0.5rem', border: 'none', background: activeMode === 'increase' ? 'var(--panel-bg)' : 'transparent', color: activeMode === 'increase' ? 'var(--primary-color)' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', borderBottom: activeMode === 'increase' ? '2px solid var(--primary-color)' : 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}
          >
            <ArrowUpRight size={18} /> +/- %
          </button>
          <button 
            onClick={() => setActiveMode('margin')}
            style={{ padding: '1rem 0.5rem', border: 'none', background: activeMode === 'margin' ? 'var(--panel-bg)' : 'transparent', color: activeMode === 'margin' ? 'var(--primary-color)' : 'var(--text-secondary)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', borderBottom: activeMode === 'margin' ? '2px solid var(--primary-color)' : 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}
          >
            <DollarSign size={18} /> Marge
          </button>
        </div>

        <div style={{ padding: '2rem' }}>
          {/* Mode Simple Percentage */}
          {activeMode === 'percentage' && (
            <div className="fade-in">
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Calculez combien représente un pourcentage sur un montant donné.</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '120px' }}>
                  <label className="input-label">Pourcentage (%)</label>
                  <input type="number" className="input-field" value={p1} onChange={e => setP1(e.target.value)} placeholder="Ex: 20" />
                </div>
                <div style={{ marginTop: '1.5rem', color: 'var(--text-secondary)', fontWeight: 600 }}>de</div>
                <div style={{ flex: 1, minWidth: '120px' }}>
                  <label className="input-label">Montant total</label>
                  <input type="number" className="input-field" value={p2} onChange={e => setP2(e.target.value)} placeholder="Ex: 1500" />
                </div>
              </div>
              <div style={{ marginTop: '2rem', backgroundColor: 'rgba(59, 130, 246, 0.05)', padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Résultat</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary-color)' }}>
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
                <div style={{ flex: 1, minWidth: '120px' }}>
                  <label className="input-label">Le montant</label>
                  <input type="number" className="input-field" value={pr1} onChange={e => setPr1(e.target.value)} placeholder="Ex: 50" />
                </div>
                <div style={{ marginTop: '1.5rem', color: 'var(--text-secondary)', fontWeight: 600 }}>est quel % de</div>
                <div style={{ flex: 1, minWidth: '120px' }}>
                  <label className="input-label">Référence</label>
                  <input type="number" className="input-field" value={pr2} onChange={e => setPr2(e.target.value)} placeholder="Ex: 200" />
                </div>
              </div>
              <div style={{ marginTop: '2rem', backgroundColor: 'rgba(59, 130, 246, 0.05)', padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Proportion</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary-color)' }}>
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
                <div style={{ flex: 1, minWidth: '120px' }}>
                  <label className="input-label">Valeur initiale</label>
                  <input type="number" className="input-field" value={v1} onChange={e => setV1(e.target.value)} placeholder="Ancien prix" />
                </div>
                <div style={{ marginTop: '1.5rem', color: 'var(--text-secondary)', fontWeight: 600 }}>→</div>
                <div style={{ flex: 1, minWidth: '120px' }}>
                  <label className="input-label">Valeur finale</label>
                  <input type="number" className="input-field" value={v2} onChange={e => setV2(e.target.value)} placeholder="Nouveau prix" />
                </div>
              </div>
              <div style={{ marginTop: '2rem', backgroundColor: vResult && vResult > 0 ? 'rgba(16, 185, 129, 0.05)' : vResult && vResult < 0 ? 'rgba(239, 68, 68, 0.05)' : 'rgba(59, 130, 246, 0.05)', padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Variation en %</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: vResult && vResult > 0 ? '#10b981' : vResult && vResult < 0 ? '#ef4444' : 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  {vResult !== null && vResult > 0 && <ArrowUpRight size={32} />}
                  {vResult !== null && vResult < 0 && <ArrowDownRight size={32} />}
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
                <div style={{ flex: 2, minWidth: '150px' }}>
                  <label className="input-label">Valeur de base</label>
                  <input type="number" className="input-field" value={iValue} onChange={e => setIValue(e.target.value)} placeholder="Ex: 100" />
                </div>
                <div style={{ flex: 1, minWidth: '100px' }}>
                  <label className="input-label">Action</label>
                  <select className="input-field" value={iMode} onChange={e => setIMode(e.target.value as 'add' | 'sub')}>
                    <option value="add">+ Ajouter</option>
                    <option value="sub">- Soustraire</option>
                  </select>
                </div>
                <div style={{ flex: 1, minWidth: '100px' }}>
                  <label className="input-label">Pct (%)</label>
                  <input type="number" className="input-field" value={iPercent} onChange={e => setIPercent(e.target.value)} placeholder="Ex: 15" />
                </div>
              </div>
              <div style={{ marginTop: '2rem', backgroundColor: 'rgba(59, 130, 246, 0.05)', padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Valeur finale</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary-color)' }}>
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
                <div style={{ flex: 1, minWidth: '120px' }}>
                  <label className="input-label">Coût d'achat</label>
                  <input type="number" className="input-field" value={mCost} onChange={e => setMCost(e.target.value)} placeholder="Ex: 50" />
                </div>
                <div style={{ flex: 1, minWidth: '120px' }}>
                  <label className="input-label">Marge cible (%)</label>
                  <input type="number" className="input-field" value={mMargin} onChange={e => setMMargin(e.target.value)} placeholder="Ex: 30" />
                </div>
              </div>
              <div style={{ marginTop: '2rem', backgroundColor: 'rgba(59, 130, 246, 0.05)', padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Prix de vente conseillé</div>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary-color)' }}>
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

      <style>{`
        .fade-in {
          animation: fadeIn 0.3s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {isStandardCalcOpen && (
        <StandardCalculator onClose={() => setIsStandardCalcOpen(false)} />
      )}
    </div>
  );
};
