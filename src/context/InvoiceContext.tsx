// src/context/InvoiceContext.tsx
import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { DEFAULT_COMPANY, DEFAULT_CURRENCIES, DEFAULT_INVOICE, DEFAULT_CATALOG } from '../types';
import type { AppState, Currency, CatalogItem, InvoiceItem, AdditionalFee, InvoiceDetails } from '../types';

interface InvoiceContextType extends AppState {
  updateCompany: (info: Partial<AppState['settings']['company']>) => void;
  addCurrency: (currency: Currency) => void;
  deleteCurrency: (code: string) => void;
  addCatalogItem: (item: CatalogItem) => void;
  deleteCatalogItem: (id: string) => void;
  updateInvoiceField: <K extends keyof InvoiceDetails>(field: K, value: InvoiceDetails[K]) => void;
  addInvoiceItem: (item: InvoiceItem) => void;
  updateInvoiceItem: (id: string, updates: Partial<InvoiceItem>) => void;
  removeInvoiceItem: (id: string) => void;
  addFee: (fee: AdditionalFee) => void;
  removeFee: (id: string) => void;
  resetInvoice: () => void;
  toggleFavoriteCurrency: (code: string) => void;
}

const InvoiceContext = createContext<InvoiceContextType | undefined>(undefined);

const STORAGE_KEY = 'megapro_facturation_v1';
const SAVE_DEBOUNCE_MS = 500;

export const InvoiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    try {
      // 1. Try modern key
      let saved = localStorage.getItem(STORAGE_KEY);
      
      // 2. Compatibility: Check legacy key if modern one is missing
      if (!saved) {
        const legacy = localStorage.getItem('factupro_state');
        if (legacy) {
          saved = legacy;
        }
      }

      if (saved) {
        const parsed = JSON.parse(saved);
        // Data migration/validation logic
        if (parsed.settings) {
          if (!parsed.settings.catalog || parsed.settings.catalog.length === 0) {
            parsed.settings.catalog = DEFAULT_CATALOG;
          }
          if (!parsed.settings.favoriteCurrencies) {
            parsed.settings.favoriteCurrencies = ['EUR', 'USD'];
          }
        }
        return parsed;
      }
    } catch (e) {
      console.error('MegaPro: Erreur critique lors du chargement des données locales', e);
    }

    return {
      settings: {
        company: DEFAULT_COMPANY,
        currencies: DEFAULT_CURRENCIES,
        catalog: DEFAULT_CATALOG,
        favoriteCurrencies: ['EUR', 'USD'],
      },
      currentInvoice: DEFAULT_INVOICE,
    };
  });

  // Debounced localStorage save — avoids serializing on every keystroke
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
        if (e instanceof Error && e.name === 'QuotaExceededError') {
          console.warn('MegaPro: Espace de stockage LocalStorage épuisé.');
        } else {
          console.error('MegaPro: Échec de la sauvegarde automatique', e);
        }
      }
    }, SAVE_DEBOUNCE_MS);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [state]);

  const updateCompany = useCallback((info: Partial<AppState['settings']['company']>) => {
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, company: { ...prev.settings.company, ...info } },
    }));
  }, []);

  const addCurrency = useCallback((currency: Currency) => {
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, currencies: [...prev.settings.currencies, currency] },
    }));
  }, []);

  const deleteCurrency = useCallback((code: string) => {
    setState(prev => {
      if (prev.currentInvoice.currency.code === code) return prev;
      return {
        ...prev,
        settings: {
          ...prev.settings,
          currencies: prev.settings.currencies.filter(c => c.code !== code),
        },
      };
    });
  }, []);

  const addCatalogItem = useCallback((item: CatalogItem) => {
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, catalog: [...prev.settings.catalog, item] },
    }));
  }, []);

  const deleteCatalogItem = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      settings: { ...prev.settings, catalog: prev.settings.catalog.filter(c => c.id !== id) },
    }));
  }, []);

  const updateInvoiceField = useCallback(<K extends keyof InvoiceDetails>(field: K, value: InvoiceDetails[K]) => {
    setState(prev => ({ ...prev, currentInvoice: { ...prev.currentInvoice, [field]: value } }));
  }, []);

  const addInvoiceItem = useCallback((item: InvoiceItem) => {
    setState(prev => ({
      ...prev,
      currentInvoice: { ...prev.currentInvoice, items: [...prev.currentInvoice.items, item] },
    }));
  }, []);

  const updateInvoiceItem = useCallback((id: string, updates: Partial<InvoiceItem>) => {
    setState(prev => ({
      ...prev,
      currentInvoice: {
        ...prev.currentInvoice,
        items: prev.currentInvoice.items.map(i => {
          if (i.id !== id) return i;
          const updated = { ...i, ...updates };
          updated.total = updated.quantity * updated.unitPrice;
          return updated;
        }),
      },
    }));
  }, []);

  const removeInvoiceItem = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      currentInvoice: {
        ...prev.currentInvoice,
        items: prev.currentInvoice.items.filter(i => i.id !== id),
      },
    }));
  }, []);

  const addFee = useCallback((fee: AdditionalFee) => {
    setState(prev => ({
      ...prev,
      currentInvoice: {
        ...prev.currentInvoice,
        additionalFees: [...prev.currentInvoice.additionalFees, fee],
      },
    }));
  }, []);

  const removeFee = useCallback((id: string) => {
    setState(prev => ({
      ...prev,
      currentInvoice: {
        ...prev.currentInvoice,
        additionalFees: prev.currentInvoice.additionalFees.filter(f => f.id !== id),
      },
    }));
  }, []);

  const resetInvoice = useCallback(() => {
    setState(prev => ({
      ...prev,
      currentInvoice: {
        ...DEFAULT_INVOICE,
        invoiceNumber: `INV-${uuidv4().slice(0, 8).toUpperCase()}`,
      },
    }));
  }, []);

  const toggleFavoriteCurrency = useCallback((code: string) => {
    setState(prev => {
      const isFavorite = prev.settings.favoriteCurrencies.includes(code);
      const newFavorites = isFavorite
        ? prev.settings.favoriteCurrencies.filter(c => c !== code)
        : [...prev.settings.favoriteCurrencies, code];
      
      return {
        ...prev,
        settings: {
          ...prev.settings,
          favoriteCurrencies: newFavorites,
        },
      };
    });
  }, []);

  return (
    <InvoiceContext.Provider value={{
      ...state,
      updateCompany,
      addCurrency,
      deleteCurrency,
      addCatalogItem,
      deleteCatalogItem,
      updateInvoiceField,
      addInvoiceItem,
      updateInvoiceItem,
      removeInvoiceItem,
      addFee,
      removeFee,
      resetInvoice,
      toggleFavoriteCurrency,
    }}>
      {children}
    </InvoiceContext.Provider>
  );
};

export const useInvoice = () => {
  const context = useContext(InvoiceContext);
  if (context === undefined) {
    throw new Error('useInvoice must be used within an InvoiceProvider');
  }
  return context;
};
