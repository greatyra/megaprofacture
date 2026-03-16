import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useInvoice } from '../context/InvoiceContext';
import { THEME_COLORS } from '../types';
import type { InvoiceDetails } from '../types';
import { Plus, Trash2, Printer, RefreshCw } from 'lucide-react';

export const InvoiceBuilder: React.FC = () => {
  const {
    settings, currentInvoice,
    updateInvoiceField, addInvoiceItem, updateInvoiceItem, removeInvoiceItem,
    addFee, removeFee, resetInvoice,
  } = useInvoice();

  const [selectedCatalogItem, setSelectedCatalogItem] = useState('');
  const [newFeeName, setNewFeeName] = useState('');
  const [newFeeAmount, setNewFeeAmount] = useState(0);

  const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    updateInvoiceField(name as keyof InvoiceDetails, value as InvoiceDetails[keyof InvoiceDetails]);
  };

  const handleAddFromCatalog = () => {
    if (!selectedCatalogItem) return;
    const item = settings.catalog.find(c => c.id === selectedCatalogItem);
    if (item) {
      addInvoiceItem({
        id: uuidv4(),
        name: item.name,
        unitPrice: item.defaultPrice,
        quantity: 1,
        total: item.defaultPrice,
      });
      setSelectedCatalogItem('');
    }
  };

  const handleAddManualItem = () => {
    addInvoiceItem({
      id: uuidv4(),
      name: '',
      unitPrice: 0,
      quantity: 1,
      total: 0,
    });
  };

  const handleAddFee = () => {
    if (newFeeName && newFeeAmount > 0) {
      addFee({ id: uuidv4(), name: newFeeName, amount: Number(newFeeAmount) });
      setNewFeeName('');
      setNewFeeAmount(0);
    }
  };

  return (
    <div className="builder-section">

      {/* Invoice Meta & Client */}
      <section>
        <h3 className="section-title">Détails de la Facture</h3>

        <div className="two-col">
          <div className="input-group">
            <label className="input-label">N° Facture</label>
            <input type="text" name="invoiceNumber" className="input-field" value={currentInvoice.invoiceNumber} onChange={handleFieldChange} />
          </div>
          <div className="input-group">
            <label className="input-label">Date</label>
            <input type="date" name="date" className="input-field" value={currentInvoice.date} onChange={handleFieldChange} />
          </div>
        </div>

        <div className="input-group">
          <label className="input-label">Nom du Client</label>
          <input type="text" name="clientName" className="input-field" value={currentInvoice.clientName} onChange={handleFieldChange} />
        </div>
        <div className="input-group">
          <label className="input-label">Adresse du Client</label>
          <input type="text" name="clientAddress" className="input-field" value={currentInvoice.clientAddress} onChange={handleFieldChange} />
        </div>
        <div className="input-group">
          <label className="input-label">Contact (Tél / Email)</label>
          <input type="text" name="clientContact" className="input-field" value={currentInvoice.clientContact} onChange={handleFieldChange} />
        </div>
        <div className="input-group">
          <label className="input-label">Informations Supplémentaires (Client)</label>
          <textarea name="clientAdditionalInfo" className="input-field" rows={2} value={currentInvoice.clientAdditionalInfo} onChange={handleFieldChange} />
        </div>
      </section>

      {/* Items Section */}
      <section style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: '#fdfdfd', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
        <h3 className="section-title" style={{ marginBottom: '1.5rem', borderBottom: '2px solid var(--primary-color)', paddingBottom: '0.5rem', display: 'inline-block' }}>
          Articles & Services
        </h3>

        {/* Catalog Action */}
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem', backgroundColor: 'var(--inv-table-row-even)', padding: '1rem', borderRadius: '6px' }}>
          <div style={{ flex: 1 }}>
            <label className="input-label" style={{ marginBottom: '0.5rem' }}>Ajouter depuis le catalogue</label>
            <select className="input-field" value={selectedCatalogItem} onChange={e => setSelectedCatalogItem(e.target.value)}>
              <option value="">Sélectionner un produit / service...</option>
              {settings.catalog.map(c => (
                <option key={c.id} value={c.id}>
                  {c.name}{c.defaultPrice > 0 ? ` — ${c.defaultPrice}` : ''}
                </option>
              ))}
            </select>
          </div>
          <button 
            className="btn btn-primary" 
            onClick={handleAddFromCatalog} 
            disabled={!selectedCatalogItem} 
            aria-label="Ajouter depuis le catalogue"
            style={{ height: '42px', marginTop: '1.5rem' }}
          >
            <Plus size={16} /> Ajouter
          </button>
        </div>

        {/* Added Items List */}
        <div className="items-list">
          {currentInvoice.items.length > 0 && (
            <div className="catalog-row mobile-only" style={{ borderBottom: '1px solid var(--border-color)', marginBottom: '0.5rem', paddingBottom: '0.5rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Articles ajoutés</span>
            </div>
          )}
          
          {currentInvoice.items.length > 0 && (
            <div className="desktop-only" style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 2fr) 100px 120px 120px 40px', gap: '1rem', padding: '0 1rem 0.5rem', borderBottom: '1px solid var(--border-color)', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              <div>Désignation</div>
              <div style={{ textAlign: 'center' }}>Qté</div>
              <div style={{ textAlign: 'right' }}>Prix Unitaire</div>
              <div style={{ textAlign: 'right' }}>Total</div>
              <div></div>
            </div>
          )}
          
          {currentInvoice.items.map(item => (
            <div key={item.id} className="item-card">
              <div className="item-card-header">
                <input
                  type="text"
                  className="input-field"
                  placeholder="Désignation"
                  value={item.name}
                  onChange={e => updateInvoiceItem(item.id, { name: e.target.value })}
                />
                <button className="btn-danger" onClick={() => removeInvoiceItem(item.id)} aria-label="Supprimer l'article">
                  <Trash2 size={16} />
                </button>
              </div>
              <div className="item-card-body">
                <div className="input-group">
                  <label className="input-label">Qté</label>
                  <input 
                    type="number" 
                    className="input-field" 
                    min="1" 
                    value={item.quantity} 
                    onChange={e => updateInvoiceItem(item.id, { quantity: Number(e.target.value) })} 
                    style={{ textAlign: 'center' }}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Prix Unit.</label>
                  <input 
                    type="number" 
                    className="input-field" 
                    min="0" 
                    value={item.unitPrice} 
                    onChange={e => updateInvoiceItem(item.id, { unitPrice: Number(e.target.value) })} 
                    style={{ textAlign: 'right' }}
                  />
                </div>
              </div>
              <div style={{ textAlign: 'right', fontWeight: 700, color: 'var(--primary-color)', marginTop: '0.5rem', fontSize: '1.1rem' }}>
                Total: {item.quantity * item.unitPrice}
              </div>
            </div>
          ))}
          
          <button 
            className="btn btn-outline" 
            onClick={handleAddManualItem} 
            style={{ width: '100%', borderStyle: 'dashed', padding: '1rem', marginTop: '0.5rem', color: 'var(--text-secondary)' }}
          >
            <Plus size={16} /> Ajouter une ligne manuellement
          </button>
        </div>
      </section>

      {/* Additional Fees & Discount */}
      <section style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: '#fdfdfd', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
        <h3 className="section-title" style={{ marginBottom: '1.5rem', borderBottom: '2px solid var(--primary-color)', paddingBottom: '0.5rem', display: 'inline-block' }}>
          Frais Annexes &amp; Remises
        </h3>

        <div className="two-col">
          {/* Column: Additional Fees */}
          <div>
            <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem', fontWeight: 600 }}>Ajouter un frais (Transport, Emballage...)</h4>
            <div className="catalog-row">
              <input type="text" className="input-field" placeholder="Nom du frais" value={newFeeName} onChange={e => setNewFeeName(e.target.value)} style={{ flex: 1 }} />
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input type="number" className="input-field" placeholder="Montant" value={newFeeAmount || ''} onChange={e => setNewFeeAmount(Number(e.target.value))} style={{ flex: 1 }} />
                <button className="btn btn-primary" onClick={handleAddFee} aria-label="Ajouter un frais" disabled={!newFeeName || newFeeAmount <= 0}>
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {currentInvoice.additionalFees.length > 0 && (
              <div style={{ border: '1px solid var(--border-color)', borderRadius: '6px', overflow: 'hidden' }}>
                {currentInvoice.additionalFees.map((fee, index) => (
                  <div key={fee.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', backgroundColor: index % 2 === 0 ? 'var(--inv-table-row-even)' : '#fff', borderBottom: index < currentInvoice.additionalFees.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                    <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{fee.name}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ fontWeight: 600 }}>{fee.amount}</span>
                      <button className="btn-danger" onClick={() => removeFee(fee.id)} aria-label={`Supprimer le frais ${fee.name}`} style={{ padding: '0.3rem' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Global Discount */}
          <div>
             <h4 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem', fontWeight: 600 }}>Appliquer une remise globale</h4>
             <div className="input-group">
                <label className="input-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                  Montant réduit
                  <span style={{ color: 'var(--primary-color)', fontWeight: 600 }}>{currentInvoice.discount > 0 ? `-${currentInvoice.discount}` : '0'}</span>
                </label>
                <input 
                  type="number" 
                  className="input-field" 
                  min="0" 
                  value={currentInvoice.discount} 
                  onChange={e => updateInvoiceField('discount', Number(e.target.value))} 
                  placeholder="Ex: 50"
                  style={{ fontSize: '1.1rem', padding: '0.75rem' }}
                />
             </div>
          </div>
        </div>
      </section>

      {/* Document Style */}
      <section style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: '#fdfdfd', border: '1px solid var(--border-color)', borderRadius: '8px', marginBottom: '2rem' }}>
        <h3 className="section-title" style={{ marginBottom: '1.5rem', borderBottom: '2px solid var(--primary-color)', paddingBottom: '0.5rem', display: 'inline-block' }}>
          Paramètres du Document
        </h3>
        <div className="two-col" style={{ alignItems: 'flex-start' }}>
          <div className="input-group" style={{ backgroundColor: 'var(--inv-table-row-even)', padding: '1rem', borderRadius: '6px' }}>
            <label className="input-label" style={{ fontWeight: 600, marginBottom: '0.75rem' }}>Devise d'affichage</label>
            <select
              className="input-field"
              value={currentInvoice.currency.code}
              onChange={e => {
                const cur = settings.currencies.find(c => c.code === e.target.value);
                if (cur) updateInvoiceField('currency', cur);
              }}
              style={{ padding: '0.75rem', fontWeight: 500 }}
            >
              {settings.favoriteCurrencies && settings.favoriteCurrencies.length > 0 && (
                <optgroup label="Devises favorites">
                  {settings.currencies
                    .filter(c => settings.favoriteCurrencies.includes(c.code))
                    .sort((a, b) => a.name.localeCompare(b.name))
                    .map(c => (
                      <option key={`fav-${c.code}`} value={c.code}>⭐ {c.name} ({c.symbol})</option>
                    ))
                  }
                </optgroup>
              )}
              <optgroup label="Toutes les devises">
                {settings.currencies
                  .filter(c => !(settings.favoriteCurrencies || []).includes(c.code))
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map(c => (
                    <option key={`other-${c.code}`} value={c.code}>{c.name} ({c.symbol})</option>
                  ))
                }
              </optgroup>
            </select>
          </div>
          <div className="input-group" style={{ backgroundColor: 'var(--inv-table-row-even)', padding: '1rem', borderRadius: '6px' }}>
            <label className="input-label" style={{ fontWeight: 600, marginBottom: '0.75rem' }}>Couleur de Thème</label>
            <div className="theme-dots" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              {(Object.entries(THEME_COLORS) as [InvoiceDetails['theme'], string][]).map(([key, color]) => (
                <button
                  key={key}
                  className={`theme-dot${currentInvoice.theme === key ? ' theme-dot--active' : ''}`}
                  style={{ backgroundColor: color, width: '36px', height: '36px' }}
                  onClick={() => updateInvoiceField('theme', key)}
                  aria-label={`Thème ${key}`}
                  aria-pressed={currentInvoice.theme === key}
                  title={`Thème ${key}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Global Actions */}
      <section className="builder-actions">
        <button className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={18} /> Imprimer / Exporter PDF
        </button>
        <button className="btn btn-outline" onClick={resetInvoice}>
          <RefreshCw size={18} /> Nouvelle Facture (Réinitialiser)
        </button>
      </section>

    </div>
  );
};
