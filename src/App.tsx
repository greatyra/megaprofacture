import { useState } from 'react';
import { Settings as SettingsIcon, FileText, LayoutDashboard, Maximize2, X, Banknote, Percent, Menu, ChevronLeft, MessageCircle, Phone, Mail, User } from 'lucide-react';
import { SettingsWrapper } from './components/SettingsWrapper';
import { InvoiceBuilder } from './components/InvoiceBuilder';
import { InvoicePreview } from './components/InvoicePreview';
import { CurrencyConverter } from './components/CurrencyConverter';
import { PercentageCalculator } from './components/PercentageCalculator';

function App() {
  const [activeTab, setActiveTab] = useState<'invoice' | 'settings' | 'converter' | 'calculator'>('invoice');
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [mobileInvoiceSubTab, setMobileInvoiceSubTab] = useState<'edit' | 'preview'>('edit');

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const closeSidebar = () => setIsSidebarOpen(false);

  const handleTabChange = (tab: typeof activeTab) => {
    setActiveTab(tab);
    closeSidebar();
  };

  return (
    <div className="app-container">
      {/* Mobile Top Header */}
      <header className="mobile-header print-hidden">
        <button className="btn btn-outline" style={{ padding: '0.5rem' }} onClick={toggleSidebar}>
          <Menu size={24} />
        </button>
        <div style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--primary-color)' }}>Mega Pro</div>
        <div style={{ width: '40px' }}></div> {/* Spacer */}
      </header>

      {/* Sidebar Overlay */}
      {isSidebarOpen && <div className="sidebar-overlay print-hidden" onClick={closeSidebar}></div>}

      {/* Sidebar Navigation */}
      <aside className={`sidebar print-hidden ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <LayoutDashboard size={24} />
          Mega Pro Facturation
          <button className="btn btn-outline mobile-only-btn" style={{ marginLeft: 'auto', padding: '0.25rem' }} onClick={closeSidebar}>
            <ChevronLeft size={20} />
          </button>
        </div>
        <nav className="sidebar-nav">
          <button
            className={`btn ${activeTab === 'invoice' ? 'btn-primary' : 'btn-outline'}`}
            style={{ justifyContent: 'flex-start' }}
            onClick={() => handleTabChange('invoice')}
          >
            <FileText size={18} />
            Créer une Facture
          </button>
          <button
            className={`btn ${activeTab === 'settings' ? 'btn-primary' : 'btn-outline'}`}
            style={{ justifyContent: 'flex-start' }}
            onClick={() => handleTabChange('settings')}
          >
            <SettingsIcon size={18} />
            Paramètres
          </button>
          <button
            className={`btn ${activeTab === 'converter' ? 'btn-primary' : 'btn-outline'}`}
            style={{ justifyContent: 'flex-start' }}
            onClick={() => handleTabChange('converter')}
          >
            <Banknote size={18} />
            Convertisseur
          </button>
          <button
            className={`btn ${activeTab === 'calculator' ? 'btn-primary' : 'btn-outline'}`}
            style={{ justifyContent: 'flex-start' }}
            onClick={() => handleTabChange('calculator')}
          >
            <Percent size={18} />
            Calculateur %
          </button>
        </nav>

        <div className="sidebar-footer" style={{ marginTop: 'auto', padding: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
          <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '1rem', fontWeight: 700 }}>Contact Développeur</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <a href="https://wa.me/2250757505042" target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ justifyContent: 'flex-start', padding: '0.5rem 0.75rem', fontSize: '0.85rem', color: '#25D366' }}>
              <MessageCircle size={16} /> WhatsApp
            </a>
            <a href="tel:+2250757505042" className="btn btn-outline" style={{ justifyContent: 'flex-start', padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}>
              <Phone size={16} /> Appeler
            </a>
            <a href="mailto:greatyra@gmail.com" className="btn btn-outline" style={{ justifyContent: 'flex-start', padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}>
              <Mail size={16} /> Email
            </a>
          </div>
          
          <div style={{ marginTop: '1.5rem', padding: '1rem', backgroundColor: 'rgba(59, 130, 246, 0.05)', borderRadius: '8px', fontSize: '0.75rem', border: '1px solid rgba(59, 130, 246, 0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary-color)', marginBottom: '4px', fontWeight: 600 }}>
              <User size={14} /> Conception
            </div>
            <p style={{ margin: 0, color: 'var(--text-main)', lineHeight: 1.4 }}>
              Réalisé par <strong>Yra Hermann</strong> pour l'entreprise <strong>Mega Pro</strong>.
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {activeTab === 'invoice' && (
          <div style={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
            {/* Mobile Sub-tabs for Invoice */}
            <div className="mobile-only" style={{ display: 'flex', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--panel-bg)' }}>
              <button 
                className={`btn ${mobileInvoiceSubTab === 'edit' ? 'btn-primary' : 'btn-outline'}`}
                style={{ flex: 1, borderRadius: 0, border: 'none', borderBottom: mobileInvoiceSubTab === 'edit' ? '2px solid var(--primary-color)' : 'none' }}
                onClick={() => setMobileInvoiceSubTab('edit')}
              >
                Éditeur
              </button>
              <button 
                className={`btn ${mobileInvoiceSubTab === 'preview' ? 'btn-primary' : 'btn-outline'}`}
                style={{ flex: 1, borderRadius: 0, border: 'none', borderBottom: mobileInvoiceSubTab === 'preview' ? '2px solid var(--primary-color)' : 'none' }}
                onClick={() => setMobileInvoiceSubTab('preview')}
              >
                Aperçu
              </button>
            </div>

            <div style={{ display: 'flex', flex: 1, width: '100%', overflow: 'hidden' }}>
              <div className={`editor-panel print-hidden ${mobileInvoiceSubTab === 'preview' ? 'mobile-hide' : ''}`}>
                <InvoiceBuilder />
              </div>
              <div className={`preview-panel print-hidden ${mobileInvoiceSubTab === 'edit' ? 'mobile-hide' : ''}`}>
                <div 
                  className="preview-thumbnail-wrapper" 
                  onClick={() => setIsPreviewModalOpen(true)}
                  title="Cliquez pour afficher l'aperçu complet"
                >
                  <div className="a4-page">
                    <InvoicePreview />
                  </div>
                </div>
                <button 
                  className="btn btn-outline" 
                  onClick={() => setIsPreviewModalOpen(true)}
                  style={{ marginTop: '1rem' }}
                >
                  <Maximize2 size={16} />
                  Aperçu complet
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="settings-page print-hidden">
            <div className="settings-page-inner">
              <SettingsWrapper />
            </div>
          </div>
        )}

        {activeTab === 'converter' && (
          <div className="settings-page print-hidden">
            <div className="settings-page-inner">
              <CurrencyConverter />
            </div>
          </div>
        )}
        {activeTab === 'calculator' && (
          <div className="settings-page print-hidden">
            <div className="settings-page-inner">
              <PercentageCalculator />
            </div>
          </div>
        )}
      </main>

      {/* Global Print Area */}
      <div className="print-area">
        <div className="a4-page">
          <InvoicePreview />
        </div>
      </div>

      {/* Full Preview Modal */}
      {isPreviewModalOpen && (
        <div className="modal-overlay print-hidden" onClick={() => setIsPreviewModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setIsPreviewModalOpen(false)}>
              <X size={20} />
            </button>
            <div className="a4-page" style={{ margin: 0, boxShadow: 'none' }}>
              <InvoicePreview />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
