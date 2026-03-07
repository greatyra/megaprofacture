import React, { useState } from 'react';
import { useInvoice } from '../context/InvoiceContext';
import { Plus, Trash2 } from 'lucide-react';
import type { Currency, CatalogItem } from '../types';

export const Settings: React.FC = () => {
  const { settings, updateCompany, addCurrency, deleteCurrency, addCatalogItem, deleteCatalogItem } = useInvoice();
  
  const [newCurrency, setNewCurrency] = useState<Currency>({ code: '', symbol: '', name: '' });
  const [newItem, setNewItem] = useState<Omit<CatalogItem, 'id'>>({ name: '', defaultPrice: 0 });

  const handleCompanyChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    updateCompany({ [e.target.name]: e.target.value });
  };

  const handleAddCurrency = () => {
    if (newCurrency.code && newCurrency.symbol) {
      addCurrency(newCurrency);
      setNewCurrency({ code: '', symbol: '', name: '' });
    }
  };

  const handleAddItem = () => {
    if (newItem.name && newItem.defaultPrice >= 0) {
      addCatalogItem({
        id: `item-${Date.now()}`,
        name: newItem.name,
        defaultPrice: Number(newItem.defaultPrice)
      });
      setNewItem({ name: '', defaultPrice: 0 });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Company Info Section */}
      <section style={{ padding: '1.5rem', border: '1px solid var(--border-color)', borderRadius: '8px', backgroundColor: 'var(--inv-bg)' }}>
        <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Informations de l'Entreprise</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="input-group">
            <label className="input-label">Nom de l'entreprise</label>
            <input type="text" name="name" className="input-field" value={settings.company.name} onChange={handleCompanyChange} />
          </div>
          <div className="input-group">
            <label className="input-label">Logo (Image locale)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <input 
                type="file" 
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      updateCompany({ logoUrl: reader.result as string });
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="input-field" 
                style={{ padding: '0.35rem' }}
              />
              {settings.company.logoUrl && (
                <button type="button" className="btn-danger" onClick={() => updateCompany({ logoUrl: '' })} title="Supprimer le logo">
                   <Trash2 size={20} />
                </button>
              )}
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Signature (Image locale)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <input 
                type="file" 
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      updateCompany({ signatureUrl: reader.result as string });
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="input-field" 
                style={{ padding: '0.35rem' }}
              />
              {settings.company.signatureUrl && (
                <button type="button" className="btn-danger" onClick={() => updateCompany({ signatureUrl: undefined })} title="Supprimer la signature">
                   <Trash2 size={20} />
                </button>
              )}
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">QR Code (Image locale)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <input 
                type="file" 
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      updateCompany({ qrCodeUrl: reader.result as string });
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="input-field" 
                style={{ padding: '0.35rem' }}
              />
              {settings.company.qrCodeUrl && (
                <button type="button" className="btn-danger" onClick={() => updateCompany({ qrCodeUrl: undefined })} title="Supprimer le QR Code">
                   <Trash2 size={20} />
                </button>
              )}
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Slogan</label>
            <input type="text" name="slogan" className="input-field" value={settings.company.slogan} onChange={handleCompanyChange} />
          </div>
          <div className="input-group" style={{ gridColumn: '1 / -1' }}>
            <label className="input-label">Adresse</label>
            <input type="text" name="address" className="input-field" value={settings.company.address} onChange={handleCompanyChange} />
          </div>
          <div className="input-group">
            <label className="input-label">Contacts (Tél / Email)</label>
            <textarea name="contactInfo" className="input-field" rows={3} value={settings.company.contactInfo} onChange={handleCompanyChange} />
          </div>
          <div className="input-group">
            <label className="input-label">Informations Supplémentaires</label>
            <textarea name="additionalInfo" className="input-field" rows={3} value={settings.company.additionalInfo} onChange={handleCompanyChange} />
          </div>
        </div>
      </section>

      {/* Currencies Section */}
      <section style={{ padding: '1.5rem', border: '1px solid var(--border-color)', borderRadius: '8px', backgroundColor: 'var(--inv-bg)' }}>
        <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Devises</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.5rem', marginBottom: '1rem' }}>
           {settings.currencies.map(c => (
             <div key={c.code} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', border: '1px solid var(--border-color)', borderRadius: '4px' }}>
                <span>{c.code} ({c.symbol})</span>
                <button className="btn-danger" onClick={() => deleteCurrency(c.code)}>
                  <Trash2 size={16} />
                </button>
             </div>
           ))}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Code (ex: MGA)</label>
            <input type="text" className="input-field" value={newCurrency.code} onChange={e => setNewCurrency({...newCurrency, code: e.target.value.toUpperCase()})} />
          </div>
          <div className="input-group" style={{ marginBottom: 0 }}>
            <label className="input-label">Symbole (ex: Ar)</label>
            <input type="text" className="input-field" value={newCurrency.symbol} onChange={e => setNewCurrency({...newCurrency, symbol: e.target.value})} />
          </div>
          <button className="btn btn-outline" onClick={handleAddCurrency} style={{ height: '38px' }}>
            <Plus size={16} /> Ajouter
          </button>
        </div>
      </section>

      {/* Catalog Section */}
      <section style={{ padding: '1.5rem', border: '1px solid var(--border-color)', borderRadius: '8px', backgroundColor: 'var(--inv-bg)' }}>
        <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Catalogue de Services / Articles</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1rem' }}>
          <thead>
            <tr style={{ background: 'var(--bg-color)', textAlign: 'left' }}>
              <th style={{ padding: '0.5rem', borderBottom: '2px solid var(--border-color)' }}>Désignation</th>
              <th style={{ padding: '0.5rem', borderBottom: '2px solid var(--border-color)' }}>Prix Unitaire par défaut</th>
              <th style={{ padding: '0.5rem', borderBottom: '2px solid var(--border-color)', width: '50px' }}></th>
            </tr>
          </thead>
          <tbody>
            {settings.catalog.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                <td style={{ padding: '0.5rem' }}>{item.name}</td>
                <td style={{ padding: '0.5rem' }}>{item.defaultPrice}</td>
                <td style={{ padding: '0.5rem' }}>
                  <button className="btn-danger" onClick={() => deleteCatalogItem(item.id)}>
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {settings.catalog.length === 0 && (
              <tr>
                <td colSpan={3} style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>Aucun article dans le catalogue.</td>
              </tr>
            )}
          </tbody>
        </table>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
          <div className="input-group" style={{ marginBottom: 0, flex: 1 }}>
            <label className="input-label">Désignation</label>
            <input type="text" className="input-field" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} />
          </div>
          <div className="input-group" style={{ marginBottom: 0, width: '150px' }}>
            <label className="input-label">Prix Unitaire</label>
            <input type="number" className="input-field" min="0" value={newItem.defaultPrice} onChange={e => setNewItem({...newItem, defaultPrice: Number(e.target.value)})} />
          </div>
          <button className="btn btn-outline" onClick={handleAddItem} style={{ height: '38px' }}>
            <Plus size={16} /> Ajouter
          </button>
        </div>
      </section>

    </div>
  );
};
