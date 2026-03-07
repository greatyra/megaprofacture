import React, { useState } from 'react';
import { useInvoice } from '../context/InvoiceContext';
import { Plus, Trash2, Printer, RefreshCw } from 'lucide-react';


export const InvoiceBuilder: React.FC = () => {
  const { settings, currentInvoice, updateInvoiceField, addInvoiceItem, updateInvoiceItem, removeInvoiceItem, addFee, removeFee, resetInvoice } = useInvoice();
  
  const [selectedCatalogItem, setSelectedCatalogItem] = useState('');

  const handleFieldChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    updateInvoiceField(e.target.name as any, e.target.value);
  };

  const handleAddFromCatalog = () => {
    if (!selectedCatalogItem) return;
    const item = settings.catalog.find(c => c.id === selectedCatalogItem);
    if (item) {
      addInvoiceItem({
        id: `inv-item-${Date.now()}`,
        name: item.name,
        unitPrice: item.defaultPrice,
        quantity: 1,
        total: item.defaultPrice
      });
      setSelectedCatalogItem('');
    }
  };

  const handleAddManualItem = () => {
    addInvoiceItem({
      id: `inv-item-${Date.now()}`,
      name: '',
      unitPrice: 0,
      quantity: 1,
      total: 0
    });
  };

  const [newFeeName, setNewFeeName] = useState('');
  const [newFeeAmount, setNewFeeAmount] = useState(0);

  const handleAddFee = () => {
    if (newFeeName && newFeeAmount > 0) {
      addFee({
        id: `fee-${Date.now()}`,
        name: newFeeName,
        amount: Number(newFeeAmount)
      });
      setNewFeeName('');
      setNewFeeAmount(0);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Invoice Meta & Client */}
      <section>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--primary-color)' }}>Détails de la Facture</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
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
      <section>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--primary-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          Articles / Services
        </h3>

        {/* Catalog Add */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
           <select className="input-field" value={selectedCatalogItem} onChange={e => setSelectedCatalogItem(e.target.value)}>
             <option value="">Sélectionner dans le catalogue...</option>
             {settings.catalog.map(c => (
               <option key={c.id} value={c.id}>{c.name}{c.defaultPrice > 0 ? ` - ${c.defaultPrice}` : ''}</option>
             ))}
           </select>
           <button className="btn btn-primary" onClick={handleAddFromCatalog} disabled={!selectedCatalogItem} style={{ whiteSpace: 'nowrap' }}>
             <Plus size={16} /> Ajouter
           </button>
        </div>

        {/* Inv Items List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {currentInvoice.items.map(item => (
            <div key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '1rem', border: '1px solid var(--border-color)', borderRadius: '6px', backgroundColor: 'var(--inv-bg)' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <input type="text" className="input-field" placeholder="Désignation" value={item.name} onChange={e => updateInvoiceItem(item.id, { name: e.target.value })} style={{ flex: 1 }} />
                  <button className="btn-danger" onClick={() => removeInvoiceItem(item.id)} style={{ marginLeft: '0.5rem' }}>
                    <Trash2 size={16} />
                  </button>
               </div>
               <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <div className="input-group" style={{ marginBottom: 0, flex: 1 }}>
                    <label className="input-label" style={{ fontSize: '0.75rem' }}>Qté</label>
                    <input type="number" className="input-field" min="1" value={item.quantity} onChange={e => updateInvoiceItem(item.id, { quantity: Number(e.target.value) })} />
                  </div>
                  <div className="input-group" style={{ marginBottom: 0, flex: 1 }}>
                    <label className="input-label" style={{ fontSize: '0.75rem' }}>Prix Unit.</label>
                    <input type="number" className="input-field" min="0" value={item.unitPrice} onChange={e => updateInvoiceItem(item.id, { unitPrice: Number(e.target.value) })} />
                  </div>
               </div>
            </div>
          ))}
          <button className="btn btn-outline" onClick={handleAddManualItem} style={{ width: '100%', borderStyle: 'dashed' }}>
             + Ajouter une ligne vide
          </button>
        </div>
      </section>

      {/* Totals & Options Section */}
      <section>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--primary-color)' }}>Frais Annexes & Remises</h3>
        
        {currentInvoice.additionalFees.map(fee => (
           <div key={fee.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', padding: '0.5rem', border: '1px solid var(--border-color)', borderRadius: '4px' }}>
              <span>{fee.name}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontWeight: 500 }}>{fee.amount}</span>
                <button className="btn-danger" onClick={() => removeFee(fee.id)}><Trash2 size={16}/></button>
              </div>
           </div>
        ))}
        
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', marginBottom: '1.5rem' }}>
           <input type="text" className="input-field" placeholder="Nom du frais (ex: Transport)" value={newFeeName} onChange={e => setNewFeeName(e.target.value)} />
           <input type="number" className="input-field" placeholder="Montant" style={{ width: '100px' }} value={newFeeAmount || ''} onChange={e => setNewFeeAmount(Number(e.target.value))} />
           <button className="btn btn-outline" onClick={handleAddFee}><Plus size={16} /></button>
        </div>

        <div className="input-group">
          <label className="input-label">Remise Globale (Montant réduit)</label>
          <input type="number" className="input-field" value={currentInvoice.discount} onChange={e => updateInvoiceField('discount', Number(e.target.value))} />
        </div>
      </section>

      {/* Document Settings */}
      <section>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--primary-color)' }}>Style Document</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
           <div className="input-group">
             <label className="input-label">Devise</label>
             <select className="input-field" value={currentInvoice.currency.code} onChange={e => {
                const cur = settings.currencies.find(c => c.code === e.target.value);
                if (cur) updateInvoiceField('currency', cur);
             }}>
               {settings.currencies.map(c => (
                 <option key={c.code} value={c.code}>{c.name} ({c.symbol})</option>
               ))}
             </select>
           </div>
           <div className="input-group">
             <label className="input-label">Couleur de Thème</label>
             <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                <button 
                  style={{ width: '30px', height: '30px', borderRadius: '50%', backgroundColor: '#e6194b', border: currentInvoice.theme === 'red' ? '3px solid #1f2937' : 'none', cursor: 'pointer' }}
                  onClick={() => updateInvoiceField('theme', 'red')}
                />
                <button 
                  style={{ width: '30px', height: '30px', borderRadius: '50%', backgroundColor: '#0088cc', border: currentInvoice.theme === 'blue' ? '3px solid #1f2937' : 'none', cursor: 'pointer' }}
                  onClick={() => updateInvoiceField('theme', 'blue')}
                />
                <button 
                  style={{ width: '30px', height: '30px', borderRadius: '50%', backgroundColor: '#10b981', border: currentInvoice.theme === 'green' ? '3px solid #1f2937' : 'none', cursor: 'pointer' }}
                  onClick={() => updateInvoiceField('theme', 'green')}
                />
                <button 
                  style={{ width: '30px', height: '30px', borderRadius: '50%', backgroundColor: '#8b5cf6', border: currentInvoice.theme === 'purple' ? '3px solid #1f2937' : 'none', cursor: 'pointer' }}
                  onClick={() => updateInvoiceField('theme', 'purple')}
                />
                <button 
                  style={{ width: '30px', height: '30px', borderRadius: '50%', backgroundColor: '#f59e0b', border: currentInvoice.theme === 'orange' ? '3px solid #1f2937' : 'none', cursor: 'pointer' }}
                  onClick={() => updateInvoiceField('theme', 'orange')}
                />
             </div>
           </div>
        </div>
      </section>

      {/* Global Actions */}
      <section style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
         <button className="btn btn-primary" onClick={() => window.print()} style={{ width: '100%', padding: '0.75rem' }}>
           <Printer size={18} /> Imprimer / Exporter PDF
         </button>
         <button className="btn btn-outline" onClick={resetInvoice} style={{ width: '100%' }}>
           <RefreshCw size={18} /> Nouvelle Facture (Réinitialiser)
         </button>
      </section>

    </div>
  );
};
