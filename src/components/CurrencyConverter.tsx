import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, RefreshCw, AlertCircle, Banknote, Star } from 'lucide-react';
import { useInvoice } from '../context/InvoiceContext';

// Common currencies to display at the top or if API fails to provide a list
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

  // Fetch exchange rates when base currency changes
  useEffect(() => {
    const fetchRates = async () => {
      if (!fromCurrency) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        const response = await fetch(`https://open.er-api.com/v6/latest/${fromCurrency}`);
        
        if (!response.ok) {
          throw new Error('Erreur lors de la récupération des taux de change');
        }
        
        const data = await response.json();
        
        if (data.result === 'success') {
          // Update available currencies if we get a full list
          const availableCurrencies = Object.keys(data.rates);
          if (availableCurrencies.length > 0) {
            setCurrencies(availableCurrencies);
          }
          
          // Get specific rate
          const rate = data.rates[toCurrency];
          if (rate) {
            setExchangeRate(rate);
            
            // Format date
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

  // Calculate result when amount or rate changes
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

  // Separate currencies into favorites and others
  const favoriteCurrenciesList = [...currencies]
    .filter(c => settings.favoriteCurrencies?.includes(c))
    .sort((a, b) => a.localeCompare(b));
  
  const otherCurrenciesList = [...currencies]
    .filter(c => !settings.favoriteCurrencies?.includes(c))
    .sort((a, b) => a.localeCompare(b));

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem 0' }}>
      <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
         <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Banknote size={24} />
         </div>
         <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>Convertisseur de Devises</h2>
            <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Consultez les taux de change en temps réel</p>
         </div>
      </div>

      <div style={{ backgroundColor: 'var(--panel-bg)', borderRadius: '12px', border: '1px solid var(--border-color)', padding: '2rem', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)' }}>
        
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
              style={{ fontSize: '1.25rem', padding: '0.75rem 1rem' }}
              min="0"
            />
          </div>

          {/* Devise Source -> Devise Cible */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ flex: 1 }}>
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
                style={{ fontSize: '1.1rem', padding: '0.75rem', backgroundColor: 'var(--bg-color)' }}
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
              className="btn btn-outline"
              style={{ padding: '0.75rem', borderRadius: '50%', marginTop: '1.5rem', width: '46px', height: '46px', flexShrink: 0 }}
              aria-label="Inverser les devises"
              title="Inverser les devises"
            >
              <ArrowRightLeft size={20} />
            </button>

            <div style={{ flex: 1 }}>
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
                style={{ fontSize: '1.1rem', padding: '0.75rem', backgroundColor: 'var(--bg-color)' }}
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
          <div style={{ backgroundColor: 'var(--bg-color)', padding: '1.5rem', borderRadius: '8px', textAlign: 'center', minHeight: '120px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
            
            {isLoading ? (
               <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)' }}>
                 <RefreshCw size={24} className="animate-spin" style={{ animation: 'spin 1.5s linear infinite' }} />
                 <span style={{ fontSize: '0.9rem' }}>Conversion en cours...</span>
               </div>
            ) : result !== null ? (
              <>
                <div style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                   {parseFloat(amount || '0')} {fromCurrency} =
                </div>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary-color)', lineHeight: 1 }}>
                  {result.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })} <span style={{ fontSize: '1.5rem', fontWeight: 600 }}>{toCurrency}</span>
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
      
      {/* Required CSS for spinner if not using tailwind */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
