import React from 'react';
import { useInvoice } from '../context/InvoiceContext';

export const InvoicePreview: React.FC = () => {
  const { settings, currentInvoice } = useInvoice();
  const { company } = settings;
  const {
    invoiceNumber, date, clientName, clientAddress, clientContact,
    clientAdditionalInfo, items, additionalFees, discount, currency, theme,
  } = currentInvoice;

  const subTotal = items.reduce((acc, item) => acc + item.total, 0);
  const totalFees = additionalFees.reduce((acc, fee) => acc + fee.amount, 0);
  const total = subTotal + totalFees - discount;

  const renderText = (text: string) =>
    text.split('\n').map((line, i) => <span key={i} style={{ display: 'block' }}>{line}</span>);

  const formatCurrency = (amount: number) => {
    const formatted = amount.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return `${currency.symbol} ${formatted}`;
  };

  return (
    <div className={`inv-wrapper invoice-font theme-${theme}`}>

      {/* Decorative corners */}
      <div className="inv-deco-tl" />
      <div className="inv-deco-tr" />

      {/* Header */}
      <div className="inv-header">
        <div className="inv-header-left">
          <h1 className="inv-title">FACTURE</h1>
        </div>
        <div className="inv-header-right">
          {company.logoUrl ? (
            <img src={company.logoUrl} alt="Logo" className="inv-logo" />
          ) : (
            <div className="inv-logo-placeholder">{company.name.charAt(0)}</div>
          )}
          <h2 className="inv-company-name">{company.name}</h2>
          <p className="inv-company-slogan">{company.slogan}</p>
          <div className="inv-company-details">
            {renderText(company.address)}
            <div className="inv-company-extra">{renderText(company.additionalInfo)}</div>
          </div>
        </div>
      </div>

      {/* Client & Meta */}
      <div className="inv-client-row">
        <div>
          <p className="inv-client-label">Facturer à :</p>
          <p className="inv-client-name">{clientName || 'NOM DU CLIENT ICI'}</p>
          <div className="inv-client-details">
            <div>{clientAddress}</div>
            <div>{clientContact}</div>
            {clientAdditionalInfo && (
              <div className="inv-client-extra">{renderText(clientAdditionalInfo)}</div>
            )}
          </div>
        </div>
        <div className="inv-meta">
          <div className="inv-meta-row">
            <span className="inv-meta-label">N° Facture:</span>
            <span className="inv-meta-value">{invoiceNumber}</span>
          </div>
          <div className="inv-meta-row">
            <span className="inv-meta-label">Date:</span>
            <span className="inv-meta-value">{date}</span>
          </div>
          <div className="inv-net-total">
            <p className="inv-net-label">NET À PAYER</p>
            <p className="inv-net-amount">{formatCurrency(total)}</p>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <table className="inv-table">
        <thead>
          <tr>
            <th className="inv-th inv-th--center" style={{ width: '50px' }}>N°</th>
            <th className="inv-th inv-th--left">Désignation</th>
            <th className="inv-th inv-th--center" style={{ width: '80px' }}>Qté</th>
            <th className="inv-th inv-th--right" style={{ width: '120px' }}>Prix Unitaire</th>
            <th className="inv-th inv-th--right" style={{ width: '120px' }}>Prix Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={item.id} className={i % 2 === 0 ? 'inv-row-even' : 'inv-row-odd'}>
              <td className="inv-td inv-td--center">{i + 1}</td>
              <td className="inv-td inv-td--bold">{item.name}</td>
              <td className="inv-td inv-td--center">{item.quantity}</td>
              <td className="inv-td inv-td--right">{formatCurrency(item.unitPrice)}</td>
              <td className="inv-td inv-td--right">{formatCurrency(item.total)}</td>
            </tr>
          ))}
          {items.length === 0 && (
            <tr className="inv-row-even">
              <td colSpan={5} className="inv-td inv-td--empty">Aucun article ajouté</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Totals */}
      <div className="inv-totals-wrapper">
        <div className="inv-totals">
          <div className="inv-totals-row">
            <span className="inv-totals-row-label">SOUS-TOTAL</span>
            <span className="inv-totals-row-value">{formatCurrency(subTotal)}</span>
          </div>
          {additionalFees.map(fee => (
            <div key={fee.id} className="inv-totals-row">
              <span className="inv-totals-row-label">{fee.name.toUpperCase()}</span>
              <span className="inv-totals-row-value">{formatCurrency(fee.amount)}</span>
            </div>
          ))}
          {discount > 0 && (
            <div className="inv-totals-row">
              <span className="inv-totals-row-label">REMISE</span>
              <span className="inv-totals-row-value">-{formatCurrency(discount)}</span>
            </div>
          )}
          <div className="inv-totals-final">
            <span>TOTAL</span>
            <span>{formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="inv-footer">
        <div className="inv-terms">
          <h4 className="inv-terms-title">Termes et Conditions:</h4>
          <p className="inv-terms-text">
            Veuillez régler cette facture dans les délais convenus. En cas de retard de paiement,
            des pénalités de retard pourront être appliquées conformément à la législation en vigueur.
          </p>
          <p className="inv-thanks">Merci pour votre confiance</p>
          {company.qrCodeUrl && (
            <img src={company.qrCodeUrl} alt="QR Code" className="inv-qr" />
          )}
        </div>

        <div className="inv-signature">
          {company.signatureUrl ? (
            <img src={company.signatureUrl} alt="Signature" className="inv-signature-img" />
          ) : (
            <div className="inv-signature-placeholder" />
          )}
          <div className="inv-signature-line" />
          <p className="inv-signature-label">Signature Autorisée</p>
        </div>
      </div>

      {/* Bottom decorative corners */}
      <div className="inv-deco-br1" />
      <div className="inv-deco-br2" />

    </div>
  );
};
