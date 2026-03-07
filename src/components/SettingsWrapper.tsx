import React from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import { Settings as SettingsPanel } from './Settings';

// Simply rendering the actual settings UI that we will mount inside App.tsx
export const SettingsWrapper: React.FC = () => {
  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '3rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <SettingsIcon size={24} color="var(--primary-color)" />
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Paramètres & Configuration</h2>
      </div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        Personnalisez ici les informations qui apparaitront sur vos factures par défaut.
      </p>
      
      <SettingsPanel />
    </div>
  );
}
