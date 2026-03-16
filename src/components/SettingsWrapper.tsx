import React from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import { Settings as SettingsPanel } from './Settings';

export const SettingsWrapper: React.FC = () => {
  return (
    <div className="settings-wrapper">
      <div className="settings-wrapper-header">
        <SettingsIcon size={24} color="var(--primary-color)" />
        <h2 className="settings-wrapper-title">Paramètres &amp; Configuration</h2>
      </div>
      <p className="settings-wrapper-desc">
        Personnalisez ici les informations qui apparaitront sur vos factures par défaut.
      </p>
      <SettingsPanel />
    </div>
  );
};
