// src/types.ts

export interface Currency {
  code: string;     // e.g. MGA, USD
  symbol: string;   // e.g. Ar, $
  name: string;     // e.g. Ariary
}

export interface CompanyInfo {
  name: string;
  logoUrl: string; // Base64 or URL
  slogan: string;
  address: string;
  contactInfo: string;
  additionalInfo: string;
  signatureUrl?: string; // Base64 or URL for the authorized signature
  qrCodeUrl?: string; // Base64 or URL for a QR code (payment/link)
}

export interface CatalogItem {
  id: string;
  name: string;
  defaultPrice: number;
}

export interface InvoiceItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface AdditionalFee {
  id: string;
  name: string;
  amount: number;
}

export interface InvoiceDetails {
  invoiceNumber: string;
  date: string;
  clientName: string;
  clientAddress: string;
  clientContact: string;
  clientAdditionalInfo: string;
  items: InvoiceItem[];
  additionalFees: AdditionalFee[];
  discount: number; // Flat amount or percentage (implemented as flat amount for simplicity)
  currency: Currency;
  theme: 'red' | 'blue' | 'green' | 'purple' | 'orange';
}

export interface AppState {
  settings: {
    company: CompanyInfo;
    currencies: Currency[];
    catalog: CatalogItem[];
    favoriteCurrencies: string[]; // List of currency codes
  };
  currentInvoice: InvoiceDetails;
}

export const DEFAULT_CATALOG: CatalogItem[] = [
  { id: 'cat-1', name: 'Pack Microsoft Office Pro Plus', defaultPrice: 0 },
  { id: 'cat-2', name: 'Kaspersky Antivirus', defaultPrice: 0 },
  { id: 'cat-3', name: 'Pack Système', defaultPrice: 0 },
  { id: 'cat-4', name: '25 Logiciels Pro', defaultPrice: 0 },
  { id: 'cat-5', name: 'Pack Système+ Antivirus', defaultPrice: 0 },
  { id: 'cat-6', name: 'Pack Office Pro + Antivirus', defaultPrice: 0 },
];

export const DEFAULT_CURRENCIES: Currency[] = [
  { code: 'MGA', symbol: 'Ar', name: 'Ariary' },
  { code: 'XOF', symbol: 'CFA', name: 'Franc CFA (XOF)' },
  { code: 'XAF', symbol: 'CFA', name: 'Franc CFA (XAF)' },
  { code: 'GNF', symbol: 'FG', name: 'Franc guinéen' },
  { code: 'USD', symbol: '$', name: 'Dollar (USD)' },
  { code: 'EUR', symbol: '€', name: 'Euro (EUR)' },
  { code: 'CVE', symbol: '$', name: 'Escudo cap-verdien' },
];

export const DEFAULT_COMPANY: CompanyInfo = {
  name: 'VOTRE ENTREPRISE',
  logoUrl: '',
  slogan: 'Votre slogan ici',
  address: '123 Avenue de la Paix, Ville, Pays',
  contactInfo: '+000-123-456-789\ncontact@mail.com',
  additionalInfo: 'Bank Name: Exemple Bank\nAccount No: 00123456789'
};

export const THEME_COLORS: Record<InvoiceDetails['theme'], string> = {
  red: '#e6194b',
  blue: '#0088cc',
  green: '#10b981',
  purple: '#8b5cf6',
  orange: '#f59e0b',
};

export const DEFAULT_INVOICE: InvoiceDetails = {
  invoiceNumber: '00123456789',
  date: new Date().toISOString().split('T')[0],
  clientName: 'NOM DU CLIENT',
  clientAddress: 'Adresse du client, Ville, Pays',
  clientContact: '+000-123-456-789',
  clientAdditionalInfo: '',
  items: [
    { id: '1', name: 'Lorem ipsum dolor', quantity: 12, unitPrice: 50, total: 600 } // total is derived (quantity * unitPrice)
  ],
  additionalFees: [],
  discount: 0,
  currency: DEFAULT_CURRENCIES.find(c => c.code === 'USD') ?? DEFAULT_CURRENCIES[0],
  theme: 'red'
};
