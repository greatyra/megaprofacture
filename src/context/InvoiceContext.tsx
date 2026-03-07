// src/context/InvoiceContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { DEFAULT_COMPANY, DEFAULT_CURRENCIES, DEFAULT_INVOICE, DEFAULT_CATALOG } from '../types';
import type { AppState, Currency, CatalogItem, InvoiceItem, AdditionalFee } from '../types';

interface InvoiceContextType extends AppState {
  updateCompany: (info: Partial<AppState['settings']['company']>) => void;
  addCurrency: (currency: Currency) => void;
  deleteCurrency: (code: string) => void;
  addCatalogItem: (item: CatalogItem) => void;
  deleteCatalogItem: (id: string) => void;
  updateInvoiceField: (field: keyof AppState['currentInvoice'], value: any) => void;
  addInvoiceItem: (item: InvoiceItem) => void;
  updateInvoiceItem: (id: string, updates: Partial<InvoiceItem>) => void;
  removeInvoiceItem: (id: string) => void;
  addFee: (fee: AdditionalFee) => void;
  removeFee: (id: string) => void;
  resetInvoice: () => void;
}

const InvoiceContext = createContext<InvoiceContextType | undefined>(undefined);

export const InvoiceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Try to load from local storage
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('factupro_state');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.settings && (!parsed.settings.catalog || parsed.settings.catalog.length === 0)) {
           parsed.settings.catalog = DEFAULT_CATALOG;
        }
        return parsed;
      } catch (e) {}
    }
    return {
      settings: {
        company: DEFAULT_COMPANY,
        currencies: DEFAULT_CURRENCIES,
        catalog: DEFAULT_CATALOG
      },
      currentInvoice: DEFAULT_INVOICE
    };
  });

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('factupro_state', JSON.stringify(state));
  }, [state]);

  const updateCompany = (info: Partial<AppState['settings']['company']>) => {
    setState(prev => ({ ...prev, settings: { ...prev.settings, company: { ...prev.settings.company, ...info } } }));
  };

  const addCurrency = (currency: Currency) => {
    setState(prev => ({ ...prev, settings: { ...prev.settings, currencies: [...prev.settings.currencies, currency] } }));
  };

  const deleteCurrency = (code: string) => {
    setState(prev => ({ ...prev, settings: { ...prev.settings, currencies: prev.settings.currencies.filter(c => c.code !== code) } }));
  };

  const addCatalogItem = (item: CatalogItem) => {
    setState(prev => ({ ...prev, settings: { ...prev.settings, catalog: [...prev.settings.catalog, item] } }));
  };

  const deleteCatalogItem = (id: string) => {
    setState(prev => ({ ...prev, settings: { ...prev.settings, catalog: prev.settings.catalog.filter(c => c.id !== id) } }));
  };

  const updateInvoiceField = (field: keyof AppState['currentInvoice'], value: any) => {
    setState(prev => ({ ...prev, currentInvoice: { ...prev.currentInvoice, [field]: value } }));
  };

  const addInvoiceItem = (item: InvoiceItem) => {
    setState(prev => ({
      ...prev,
      currentInvoice: {
        ...prev.currentInvoice,
        items: [...prev.currentInvoice.items, item]
      }
    }));
  };

  const updateInvoiceItem = (id: string, updates: Partial<InvoiceItem>) => {
    setState(prev => ({
      ...prev,
      currentInvoice: {
        ...prev.currentInvoice,
        items: prev.currentInvoice.items.map(i => {
          if (i.id === id) {
            const updated = { ...i, ...updates };
            updated.total = updated.quantity * updated.unitPrice;
            return updated;
          }
          return i;
        })
      }
    }));
  };

  const removeInvoiceItem = (id: string) => {
    setState(prev => ({
      ...prev,
      currentInvoice: {
        ...prev.currentInvoice,
        items: prev.currentInvoice.items.filter(i => i.id !== id)
      }
    }));
  };

  const addFee = (fee: AdditionalFee) => {
    setState(prev => ({
      ...prev,
      currentInvoice: {
        ...prev.currentInvoice,
        additionalFees: [...prev.currentInvoice.additionalFees, fee]
      }
    }));
  };

  const removeFee = (id: string) => {
    setState(prev => ({
      ...prev,
      currentInvoice: {
        ...prev.currentInvoice,
        additionalFees: prev.currentInvoice.additionalFees.filter(f => f.id !== id)
      }
    }));
  };

  const resetInvoice = () => {
    setState(prev => ({
      ...prev,
      currentInvoice: {
        ...DEFAULT_INVOICE,
        invoiceNumber: `INV-${Date.now()}` // Generate a new ID roughly
      }
    }));
  };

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
      resetInvoice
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
