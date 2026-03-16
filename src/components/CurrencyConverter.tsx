import { useState, useEffect } from 'react';
import { ArrowRightLeft, RefreshCw, AlertCircle, Banknote, Star } from 'lucide-react';
import { useInvoice } from '../context/InvoiceContext';

const DEFAULT_CURRENCIES = ['EUR', 'USD', 'GBP', 'CHF', 'CAD', 'JPY', 'AUD', 'XOF', 'XAF'];

export const CurrencyConverter: React.FC = () => {
  const { settings, toggleFavoriteCurrency } = useInvoice();

  const [fromCurrency, setFromCurrency] = useState<string>('EUR');
  const [toCurrency, setToCurrency] = useState<string>('USD');
  const [amount, setAmount] = useState<string>('1');
  const [result, setResult] = useState<number | null>(null);
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);

  const [currencies, setCurrencies] = useState<string[]>(DEFAULT_CURRENCIES);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  useEffect(() => {
    const fetchRates = async () => {
      if (!fromCurrency) return;
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(`https://open.er-api.com/v6/latest/${fromCurrency}`);
        if (!response.ok) throw new Error('Erreur lors de la récupération des taux de change');
        const data = await response.json();
        if (data.result === 'success') {
          const availableCurrencies = Object.keys(data.rates);
          if (availableCurrencies.length > 0) setCurrencies(availableCurrencies);
          const rate = data.rates[toCurrency];
          if (rate) {
            setExchangeRate(rate);
            const updateDate = new Date(data.time_last_update_unix * 1000);
            setLastUpdated(updateDate.toLocaleDateString() + ' ' + updateDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
          } else {
            throw new Error(`Taux indisponible pour ${toCurrency}`);
          }
        } else {
          throw new Error('Données de change invalides reçues de l\'API');
        }
      } catch (err: any) {
        console.error("Erreur de conversion:", err);
        setError(err.message || "Impossible de récupérer les taux de change actuels.");
        setExchangeRate(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchRates();
  }, [fromCurrency, toCurrency]);

  useEffect(() => {
    const numAmount = parseFloat(amount);
    if (!isNaN(numAmount) && exchangeRate !== null) {
      setResult(numAmount * exchangeRate);
    } else {
      setResult(null);
    }
  }, [amount, exchangeRate]);

  const handleSwapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
  };

  const favoriteCurrenciesList = [...currencies]
    .filter(c => settings.favoriteCurrencies?.includes(c))
    .sort((a, b) => a.localeCompare(b));
  
  const otherCurrenciesList = [...currencies]
    .filter(c => !settings.favoriteCurrencies?.includes(c))
    .sort((a, b) => a.localeCompare(b));

  return (
    <div className="converter-wrapper">
      <div className="component-header">
        <div className="component-header-icon" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)' }}>
          <Banknote size={24} />
        </div>
        <div className="component-header-text">
          <h2>Convertisseur de Devises</h2>
          <p>Consultez les taux de change en temps réel</p>
        </div>
      </div>

      <div className="converter-card">
        
        {error && (
          <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
            <AlertCircle size={20} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div style={{ fontSize: '0.9rem' }}>
              <strong>Erreur de conversion</strong>
              <p style={{ margin: 0, marginTop: '4px' }}>{error}</p>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Montant */}
          <div>
            <label className="input-label" style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.5rem' }}>Montant</label>
            <input 
              type="number" 
              className="input-field" 
              value={amount} 
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ex: 100"
              style={{ fontSize: '1.1rem', padding: '0.75rem 1rem' }}
              min="0"
            />
          </div>

          {/* Devise Source -> Devise Cible */}
          <div className="converter-row">
            <div className="converter-selector">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label className="input-label" style={{ fontWeight: 600, fontSize: '0.9rem', margin: 0 }}>De</label>
                <button 
                  onClick={() => toggleFavoriteCurrency(fromCurrency)}
                  className="btn btn-outline" 
                  style={{ padding: '0.3rem', border: 'none', color: settings.favoriteCurrencies?.includes(fromCurrency) ? '#eab308' : 'var(--text-secondary)' }}
                  aria-label="Basculer le favori"
                  title="Ajouter/Retirer des favoris"
                >
                  <Star size={16} fill={settings.favoriteCurrencies?.includes(fromCurrency) ? '#eab308' : 'none'} color={settings.favoriteCurrencies?.includes(fromCurrency) ? '#eab308' : 'currentColor'} />
                </button>
              </div>
              <select 
                className="input-field" 
                value={fromCurrency} 
                onChange={(e) => setFromCurrency(e.target.value)}
                style={{ fontSize: '1rem', padding: '0.75rem', backgroundColor: 'var(--bg-color)' }}
              >
                {favoriteCurrenciesList.length > 0 && (
                  <optgroup label="Devises favorites">
                    {favoriteCurrenciesList.map(c => <option key={`from-fav-${c}`} value={c}>⭐ {c}</option>)}
                  </optgroup>
                )}
                <optgroup label="Toutes les devises">
                  {otherCurrenciesList.map(c => <option key={`from-other-${c}`} value={c}>{c}</option>)}
                </optgroup>
              </select>
            </div>

            <button 
              onClick={handleSwapCurrencies}
              className="btn btn-outline converter-swap-btn"
              aria-label="Inverser les devises"
              title="Inverser les devises"
            >
              <ArrowRightLeft size={20} />
            </button>

            <div className="converter-selector">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label className="input-label" style={{ fontWeight: 600, fontSize: '0.9rem', margin: 0 }}>Vers</label>
                <button 
                  onClick={() => toggleFavoriteCurrency(toCurrency)}
                  className="btn btn-outline" 
                  style={{ padding: '0.3rem', border: 'none', color: settings.favoriteCurrencies?.includes(toCurrency) ? '#eab308' : 'var(--text-secondary)' }}
                  aria-label="Basculer le favori"
                  title="Ajouter/Retirer des favoris"
                >
                  <Star size={16} fill={settings.favoriteCurrencies?.includes(toCurrency) ? '#eab308' : 'none'} color={settings.favoriteCurrencies?.includes(toCurrency) ? '#eab308' : 'currentColor'} />
                </button>
              </div>
              <select 
                className="input-field" 
                value={toCurrency} 
                onChange={(e) => setToCurrency(e.target.value)}
                style={{ fontSize: '1rem', padding: '0.75rem', backgroundColor: 'var(--bg-color)' }}
              >
                {favoriteCurrenciesList.length > 0 && (
                  <optgroup label="Devises favorites">
                    {favoriteCurrenciesList.map(c => <option key={`to-fav-${c}`} value={c}>⭐ {c}</option>)}
                  </optgroup>
                )}
                <optgroup label="Toutes les devises">
                  {otherCurrenciesList.map(c => <option key={`to-other-${c}`} value={c}>{c}</option>)}
                </optgroup>
              </select>
            </div>
          </div>
          
          {/* Divider */}
          <div style={{ borderBottom: '1px solid var(--border-color)', margin: '0.5rem 0' }}></div>

          {/* Résultat */}
          <div className="converter-result">
            {isLoading ? (
               <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                 <RefreshCw size={24} style={{ animation: 'spin 1.5s linear infinite' }} />
                 <span style={{ fontSize: '0.9rem' }}>Conversion en cours...</span>
               </div>
            ) : result !== null ? (
              <>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                   {parseFloat(amount || '0')} {fromCurrency} =
                </div>
                <div className="converter-result-amount">
                  {result.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })} <span className="currency-label">{toCurrency}</span>
                </div>
                
                {exchangeRate && (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '1rem' }}>
                    1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}
                  </div>
                )}
              </>
            ) : (
               <div style={{ color: 'var(--text-secondary)' }}>
                 Entrez un montant pour voir le résultat
               </div>
            )}
          </div>

          {/* Info Footer */}
          {lastUpdated && !error && (
            <div style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              Taux de change mis à jour le {lastUpdated}
            </div>
          )}

        </div>
      </div>

    </div>
  );
};
