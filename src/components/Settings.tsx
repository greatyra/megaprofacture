import { useState } from 'react';
import { useInvoice } from '../context/InvoiceContext';
import { Plus, Trash2 } from 'lucide-react';
import type { Currency, CatalogItem } from '../types';
import { v4 as uuidv4 } from 'uuid';

// ─── Constants ────────────────────────────────────────────────────────────────
const MAX_FILE_SIZE_BYTES = 500 * 1024; // 500 KB
const MAX_FILE_SIZE_LABEL = '500 Ko';
const CURRENCY_CODE_MAX_LENGTH = 3;

// ─── Reusable file upload field ──────────────────────────────────────────────
interface FileUploadFieldProps {
  label: string;
  value: string | undefined;
  onUpload: (dataUrl: string) => void;
  onClear: () => void;
}

const FileUploadField: React.FC<FileUploadFieldProps> = ({ label, value, onUpload, onClear }) => {
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    // R3: File size validation
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError(`Le fichier est trop volumineux (max ${MAX_FILE_SIZE_LABEL}).`);
      e.target.value = ''; // Reset the input
      return;
    }

    const reader = new FileReader();
    // R2: FileReader error handling
    reader.onerror = () => {
      setError('Erreur lors de la lecture du fichier. Veuillez réessayer.');
      console.error('MegaPro: FileReader error', reader.error);
    };
    reader.onloadend = () => onUpload(reader.result as string);
    reader.readAsDataURL(file);
  };

  return (
    <div className="input-group">
      <label className="input-label">{label}</label>
      <div className="file-upload-row">
        <input type="file" accept="image/*" onChange={handleChange} className="input-field" />
        {value && (
          <button type="button" className="btn-danger" onClick={onClear} title={`Supprimer ${label.toLowerCase()}`} aria-label={`Supprimer ${label.toLowerCase()}`}>
            <Trash2 size={20} />
          </button>
        )}
      </div>
      {error && (
        <p style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '0.25rem' }}>{error}</p>
      )}
    </div>
  );
};

// ─── Main Settings component ──────────────────────────────────────────────────
export const Settings: React.FC = () => {
  const {
    settings,
    updateCompany, addCurrency, deleteCurrency, addCatalogItem, deleteCatalogItem,
  } = useInvoice();

  const [newCurrency, setNewCurrency] = useState<Currency>({ code: '', symbol: '', name: '' });
  const [newItem, setNewItem] = useState<Omit<CatalogItem, 'id'>>({ name: '', defaultPrice: 0 });

  const handleCompanyChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    updateCompany({ [e.target.name]: e.target.value });
  };

  const handleAddCurrency = () => {
    const code = newCurrency.code.trim().toUpperCase();
    const symbol = newCurrency.symbol.trim();
    
    // R1: Validate currency code format
    if (!code || !symbol) return;
    if (code.length > CURRENCY_CODE_MAX_LENGTH) return;
    if (!/^[A-Z]+$/.test(code)) return; // Only alphanumeric uppercase
    if (settings.currencies.some(c => c.code === code)) return; // prevent duplicate
    
    // Q6: Use code as name fallback
    const name = newCurrency.name.trim() || code;
    addCurrency({ code, symbol, name });
    setNewCurrency({ code: '', symbol: '', name: '' });
  };

  const handleAddItem = () => {
    if (newItem.name && newItem.defaultPrice >= 0) {
      addCatalogItem({ id: uuidv4(), name: newItem.name, defaultPrice: Number(newItem.defaultPrice) });
      setNewItem({ name: '', defaultPrice: 0 });
    }
  };

  return (
    <div className="settings-container">

      {/* Company Info */}
      <section className="settings-section">
        <h3 className="settings-section-title">Informations de l'Entreprise</h3>
        <div className="settings-grid">
          <div className="input-group">
            <label className="input-label">Nom de l'entreprise</label>
            <input type="text" name="name" className="input-field" value={settings.company.name} onChange={handleCompanyChange} />
          </div>
          <FileUploadField
            label="Logo (Image locale)"
            value={settings.company.logoUrl}
            onUpload={dataUrl => updateCompany({ logoUrl: dataUrl })}
            onClear={() => updateCompany({ logoUrl: '' })}
          />
          <FileUploadField
            label="Signature (Image locale)"
            value={settings.company.signatureUrl}
            onUpload={dataUrl => updateCompany({ signatureUrl: dataUrl })}
            onClear={() => updateCompany({ signatureUrl: undefined })}
          />
          <FileUploadField
            label="QR Code (Image locale)"
            value={settings.company.qrCodeUrl}
            onUpload={dataUrl => updateCompany({ qrCodeUrl: dataUrl })}
            onClear={() => updateCompany({ qrCodeUrl: undefined })}
          />
          <div className="input-group">
            <label className="input-label">Slogan</label>
            <input type="text" name="slogan" className="input-field" value={settings.company.slogan} onChange={handleCompanyChange} />
          </div>
          <div className="input-group settings-full-col">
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

      {/* Currencies */}
      <section className="settings-section">
        <h3 className="settings-section-title">Devises</h3>
        <div className="currency-list">
          {settings.currencies.map(c => (
            <div key={c.code} className="currency-badge">
              <span>{c.code} ({c.symbol})</span>
              <button className="btn-danger" onClick={() => deleteCurrency(c.code)} aria-label={`Supprimer la devise ${c.code}`}>
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
        <div className="add-row">
          <div className="input-group">
            <label className="input-label">Code (ex: MGA)</label>
            <input
              type="text"
              className="input-field"
              value={newCurrency.code}
              maxLength={CURRENCY_CODE_MAX_LENGTH}
              onChange={e => setNewCurrency({ ...newCurrency, code: e.target.value.toUpperCase() })}
              placeholder="XOF"
            />
          </div>
          <div className="input-group">
            <label className="input-label">Symbole (ex: Ar)</label>
            <input
              type="text"
              className="input-field"
              value={newCurrency.symbol}
              onChange={e => setNewCurrency({ ...newCurrency, symbol: e.target.value })}
              placeholder="CFA"
            />
          </div>
          <button className="btn btn-outline" onClick={handleAddCurrency} aria-label="Ajouter la devise">
            <Plus size={16} /> Ajouter
          </button>
        </div>
      </section>

      {/* Catalog */}
      <section className="settings-section">
        <h3 className="settings-section-title">Catalogue de Services / Articles</h3>
        <table className="settings-table">
          <thead>
            <tr>
              <th>Désignation</th>
              <th>Prix Unitaire par défaut</th>
              <th className="col-action"></th>
            </tr>
          </thead>
          <tbody>
            {settings.catalog.map(item => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.defaultPrice}</td>
                <td>
                  <button className="btn-danger" onClick={() => deleteCatalogItem(item.id)} aria-label={`Supprimer ${item.name}`}>
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
            {settings.catalog.length === 0 && (
              <tr>
                <td colSpan={3} className="empty-row">
                  Aucun article dans le catalogue.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <div className="add-row">
          <div className="input-group" style={{ flex: 1 }}>
            <label className="input-label">Désignation</label>
            <input type="text" className="input-field" value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} placeholder="Nom du produit ou service" />
          </div>
          <div className="input-group" style={{ width: '150px' }}>
            <label className="input-label">Prix Unitaire</label>
            <input type="number" className="input-field" min="0" value={newItem.defaultPrice} onChange={e => setNewItem({ ...newItem, defaultPrice: Number(e.target.value) })} />
          </div>
          <button className="btn btn-outline" onClick={handleAddItem} aria-label="Ajouter au catalogue">
            <Plus size={16} /> Ajouter
          </button>
        </div>
      </section>

    </div>
  );
};
