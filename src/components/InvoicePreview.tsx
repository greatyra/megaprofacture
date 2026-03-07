import React from 'react';
import { useInvoice } from '../context/InvoiceContext';

export const InvoicePreview: React.FC = () => {
  const { settings, currentInvoice } = useInvoice();
  const { company } = settings;
  const { invoiceNumber, date, clientName, clientAddress, clientContact, clientAdditionalInfo, items, additionalFees, discount, currency, theme } = currentInvoice;

  const subTotal = items.reduce((acc, item) => acc + item.total, 0);
  const totalFees = additionalFees.reduce((acc, fee) => acc + fee.amount, 0);
  const total = subTotal + totalFees - discount;

  // Render text with newlines (like addresses/contacts)
  const renderText = (text: string) => text.split('\n').map((line, i) => <span key={i} style={{ display: 'block' }}>{line}</span>);

  const formatCurrency = (amount: number) => {
    const formatted = amount.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return `${currency.symbol} ${formatted}`;
  };

  return (
    <div className={`invoice-font theme-${theme}`} style={{ width: '100%', height: '100%', padding: '40px', position: 'relative', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Left decorative polygon */}
      <div style={{
        position: 'absolute', top: 0, left: 0,
        width: 0, height: 0,
        borderTop: '150px solid var(--inv-primary)',
        borderRight: '150px solid transparent'
      }}></div>

      {/* Top Right smaller decorative polygon */}
      <div style={{
        position: 'absolute', top: '20px', right: 0,
        width: 0, height: 0,
        borderTop: '0px solid transparent',
        borderRight: '50px solid var(--inv-secondary)',
        borderBottom: '50px solid transparent'
      }}></div>

      {/* Header Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', zIndex: 1, marginTop: '20px', marginBottom: '40px' }}>
        <div style={{ paddingLeft: '20px' }}>
           <h1 style={{ fontSize: '3rem', fontWeight: 800, color: 'var(--inv-text-dark)', letterSpacing: '2px', marginTop: '20px' }}>FACTURE</h1>
        </div>
        <div style={{ textAlign: 'center', zIndex: 1, maxWidth: '250px' }}>
          {company.logoUrl ? (
            <img src={company.logoUrl} alt="Logo" style={{ maxHeight: '60px', marginBottom: '10px' }} />
          ) : (
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '60px', height: '60px', borderRadius: '50%', backgroundColor: 'var(--inv-primary)', color: 'white', fontWeight: 'bold', fontSize: '24px', marginBottom: '10px' }}>
              {company.name.charAt(0)}
            </div>
          )}
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>{company.name}</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--inv-text-light)', marginTop: '4px' }}>{company.slogan}</p>
          <div style={{ fontSize: '0.75rem', color: 'var(--inv-text-light)', marginTop: '8px', lineHeight: 1.4 }}>
            {renderText(company.address)}
            <div style={{ marginTop: '4px', fontWeight: 600 }}>
              {renderText(company.additionalInfo)}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '40px', zIndex: 1 }}>
        <div>
          <p style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--inv-text-dark)' }}>Facturer à :</p>
          <p style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--inv-primary)', marginTop: '4px' }}>{clientName || 'NOM DU CLIENT ICI'}</p>
          <div style={{ fontSize: '0.85rem', color: 'var(--inv-text-light)', marginTop: '8px', lineHeight: 1.6 }}>
            <div>{clientAddress}</div>
            <div>contactez ici par mail</div>
            <div>{clientContact}</div>
            {clientAdditionalInfo && <div style={{ marginTop: '4px', fontStyle: 'italic' }}>{renderText(clientAdditionalInfo)}</div>}
          </div>
        </div>
        <div style={{ textAlign: 'right', fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginBottom: '4px' }}>
            <span style={{ fontWeight: 700, width: '80px', textAlign: 'left' }}>N° Facture:</span>
            <span style={{ color: 'var(--inv-text-light)' }}>{invoiceNumber}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginBottom: '4px' }}>
            <span style={{ fontWeight: 700, width: '80px', textAlign: 'left' }}>Date:</span>
            <span style={{ color: 'var(--inv-text-light)' }}>{date}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginBottom: '16px' }}>
             {/* Additional Info moved to header */}
          </div>
          
          <div style={{ marginTop: '20px' }}>
            <p style={{ color: 'var(--inv-primary)', fontWeight: 700, fontSize: '0.9rem', marginBottom: '4px' }}>NET À PAYER</p>
            <p style={{ color: 'var(--inv-primary)', fontSize: '2rem', fontWeight: 800 }}>{formatCurrency(total)}</p>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px', zIndex: 1 }}>
        <thead>
          <tr style={{ backgroundColor: 'var(--inv-primary)', color: 'white' }}>
            <th style={{ padding: '12px', textAlign: 'center', width: '50px', fontSize: '0.85rem', textTransform: 'uppercase' }}>N°</th>
            <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.85rem', textTransform: 'uppercase' }}>Désignation</th>
            <th style={{ padding: '12px', textAlign: 'center', width: '80px', fontSize: '0.85rem', textTransform: 'uppercase' }}>Qté</th>
            <th style={{ padding: '12px', textAlign: 'right', width: '120px', fontSize: '0.85rem', textTransform: 'uppercase' }}>Prix Unitaire</th>
            <th style={{ padding: '12px', textAlign: 'right', width: '120px', fontSize: '0.85rem', textTransform: 'uppercase' }}>Prix Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={item.id} style={{ backgroundColor: i % 2 === 0 ? 'var(--inv-table-row-even)' : 'white', borderBottom: '1px solid #e5e7eb' }}>
              <td style={{ padding: '12px', textAlign: 'center', fontSize: '0.85rem', color: 'var(--inv-text-dark)' }}>{i + 1}</td>
              <td style={{ padding: '12px', fontSize: '0.85rem', color: 'var(--inv-text-dark)', fontWeight: 500 }}>{item.name}</td>
              <td style={{ padding: '12px', textAlign: 'center', fontSize: '0.85rem', color: 'var(--inv-text-dark)' }}>{item.quantity}</td>
              <td style={{ padding: '12px', textAlign: 'right', fontSize: '0.85rem', color: 'var(--inv-text-dark)' }}>{formatCurrency(item.unitPrice)}</td>
              <td style={{ padding: '12px', textAlign: 'right', fontSize: '0.85rem', color: 'var(--inv-text-dark)' }}>{formatCurrency(item.total)}</td>
            </tr>
          ))}
          {items.length === 0 && (
             <tr style={{ backgroundColor: 'var(--inv-table-row-even)' }}>
                <td colSpan={5} style={{ padding: '12px', textAlign: 'center', color: 'var(--inv-text-light)' }}>Aucun article ajouté</td>
             </tr>
          )}
        </tbody>
      </table>

      {/* Totals Section */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', zIndex: 1 }}>
        <div style={{ width: '350px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: 'var(--inv-table-row-even)', borderBottom: '1px solid #e5e7eb' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--inv-primary)', fontWeight: 600 }}>SOUS-TOTAL</span>
            <span style={{ fontSize: '0.85rem', color: 'var(--inv-text-dark)', fontWeight: 500 }}>{formatCurrency(subTotal)}</span>
          </div>
          {additionalFees.map(fee => (
            <div key={fee.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: 'var(--inv-table-row-even)', borderBottom: '1px solid #e5e7eb' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--inv-primary)', fontWeight: 600 }}>{fee.name.toUpperCase()}</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--inv-text-dark)', fontWeight: 500 }}>{formatCurrency(fee.amount)}</span>
            </div>
          ))}
          {discount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', backgroundColor: 'var(--inv-table-row-even)', borderBottom: '1px solid #e5e7eb' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--inv-primary)', fontWeight: 600 }}>REMISE</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--inv-text-dark)', fontWeight: 500 }}>-{formatCurrency(discount)}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 10px', backgroundColor: 'var(--inv-primary)', color: 'white' }}>
            <span style={{ fontSize: '1rem', fontWeight: 700 }}>TOTAL</span>
            <span style={{ fontSize: '1rem', fontWeight: 700 }}>{formatCurrency(total)}</span>
          </div>
        </div>
      </div>

      {/* Footer / Terms */}
      <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', zIndex: 1 }}>
        <div style={{ maxWidth: '250px' }}>
          <h4 style={{ color: 'var(--inv-primary)', fontSize: '0.85rem', fontWeight: 700, marginBottom: '6px' }}>Termes et Conditions:</h4>
          <p style={{ fontSize: '0.75rem', color: 'var(--inv-text-dark)', lineHeight: 1.5 }}>
            Veuillez régler cette facture dans les délais convenus. En cas de retard de paiement, des pénalités de retard pourront être appliquées conformément à la législation en vigueur.
          </p>

          <div style={{ marginTop: '30px' }}>
            {/* Additional Info moved to header */}
          </div>
          <p style={{ fontWeight: 700, fontSize: '0.85rem', marginTop: '30px', marginBottom: '10px' }}>Merci pour votre confiance</p>
          {company.qrCodeUrl && (
            <img src={company.qrCodeUrl} alt="QR Code" style={{ width: '80px', height: '80px', objectFit: 'contain' }} />
          )}
        </div>

        <div style={{ textAlign: 'center', width: '200px' }}>
          {company.signatureUrl ? (
            <img src={company.signatureUrl} alt="Signature" style={{ maxHeight: '60px', marginBottom: '8px', maxWidth: '100%', objectFit: 'contain' }} />
          ) : (
            <div style={{ height: '60px', marginBottom: '8px' }}></div>
          )}
          <div style={{ borderBottom: '1px solid var(--inv-text-dark)', width: '100%', marginBottom: '8px' }}></div>
          <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--inv-text-dark)' }}>Signature Autorisée</p>
        </div>
      </div>

      {/* Bottom Right decorative triangles */}
      <div style={{
        position: 'absolute', bottom: 0, right: 0,
        width: 0, height: 0,
        borderBottom: '120px solid var(--inv-primary)',
        borderLeft: '120px solid transparent'
      }}></div>
      <div style={{
        position: 'absolute', bottom: '0px', right: '40px',
        width: 0, height: 0,
        borderBottom: '80px solid var(--inv-text-dark)',
        borderLeft: '80px solid transparent',
        opacity: 0.8
      }}></div>

    </div>
  );
};
