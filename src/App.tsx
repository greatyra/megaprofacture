import { useState } from 'react';
import './App.css';
import { Settings as SettingsIcon, FileText, LayoutDashboard } from 'lucide-react';
import { SettingsWrapper } from './components/SettingsWrapper';
import { InvoiceBuilder } from './components/InvoiceBuilder';
import { InvoicePreview } from './components/InvoicePreview';

function App() {
  const [activeTab, setActiveTab] = useState<'invoice' | 'settings'>('invoice');

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className="sidebar print-hidden" style={{ '@media print': { display: 'none' } } as any}>
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', fontWeight: 'bold', fontSize: '1.25rem', color: 'var(--primary-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <LayoutDashboard size={24} />
          FactuPro
        </div>
        <nav style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <button 
            className={`btn ${activeTab === 'invoice' ? 'btn-primary' : 'btn-outline'}`}
            style={{ justifyContent: 'flex-start', border: activeTab === 'invoice' ? 'none' : '1px solid transparent' }}
            onClick={() => setActiveTab('invoice')}
          >
            <FileText size={18} />
            Créer une Facture
          </button>
          <button 
            className={`btn ${activeTab === 'settings' ? 'btn-primary' : 'btn-outline'}`}
            style={{ justifyContent: 'flex-start', border: activeTab === 'settings' ? 'none' : '1px solid transparent' }}
            onClick={() => setActiveTab('settings')}
          >
            <SettingsIcon size={18} />
            Paramètres
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="main-content">
        {activeTab === 'invoice' && (
          <div style={{ display: 'flex', width: '100%' }}>
            {/* Editor Panel */}
            <div className="print-hidden" style={{ width: '600px', minWidth: '400px', backgroundColor: 'var(--panel-bg)', borderRight: '1px solid var(--border-color)', padding: '1.5rem', overflowY: 'auto' }}>
              <InvoiceBuilder />
            </div>
            
            {/* Preview Panel */}
            <div style={{ flex: 1, backgroundColor: 'var(--bg-color)', overflowY: 'auto', display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
              <div className="a4-page print-area">
                 <InvoicePreview />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div style={{ flex: 1, padding: '2rem', overflowY: 'auto', backgroundColor: 'var(--bg-color)' }}>
              <div style={{ backgroundColor: 'var(--panel-bg)', padding: '2rem', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
                  <SettingsWrapper />
              </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
