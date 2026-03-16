import React, { useState } from 'react';
import { X, Delete, Copy, Check } from 'lucide-react';

interface StandardCalculatorProps {
  onClose: () => void;
}

/**
 * Safe math parser — replaces eval() with a recursive descent parser.
 * Supports: +, -, *, /, parentheses, decimals, negatives.
 */
function safeMathEval(expression: string): number {
  const tokens = expression.match(/(\d+\.?\d*|[+\-*/()])/g);
  if (!tokens) throw new Error('Expression invalide');

  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const parseNumber = (): number => {
    const token = consume();
    if (token === '(') {
      const result = parseExpression();
      if (peek() === ')') consume();
      return result;
    }
    const num = parseFloat(token);
    if (isNaN(num)) throw new Error('Expression invalide');
    return num;
  };

  const parseFactor = (): number => {
    if (peek() === '-') {
      consume();
      return -parseNumber();
    }
    return parseNumber();
  };

  const parseTerm = (): number => {
    let result = parseFactor();
    while (pos < tokens.length && (peek() === '*' || peek() === '/')) {
      const op = consume();
      const right = parseFactor();
      if (op === '*') result *= right;
      else {
        if (right === 0) throw new Error('Division par zéro');
        result /= right;
      }
    }
    return result;
  };

  const parseExpression = (): number => {
    let result = parseTerm();
    while (pos < tokens.length && (peek() === '+' || peek() === '-')) {
      const op = consume();
      const right = parseTerm();
      if (op === '+') result += right;
      else result -= right;
    }
    return result;
  };

  return parseExpression();
}

export const StandardCalculator: React.FC<StandardCalculatorProps> = ({ onClose }) => {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  const handleNumber = (num: string) => {
    if (display === '0') {
      setDisplay(num);
    } else {
      setDisplay(display + num);
    }
  };

  const handleOperator = (op: string) => {
    setEquation(display + ' ' + op + ' ');
    setDisplay('0');
  };

  const calculate = () => {
    try {
      const expr = equation + display;
      const result = safeMathEval(expr);
      setDisplay(String(Number(result.toFixed(8))));
      setEquation('');
    } catch {
      setDisplay('Erreur');
      setEquation('');
    }
  };

  const clear = () => {
    setDisplay('0');
    setEquation('');
  };

  const backspace = () => {
    if (display.length > 1) {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(display);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const btnStyle: React.CSSProperties = {
    width: '100%',
    height: '48px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s'
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '1rem',
      right: '1rem',
      left: '1rem',
      maxWidth: '300px',
      marginLeft: 'auto',
      backgroundColor: 'var(--panel-bg)',
      borderRadius: '16px',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.1)',
      border: '1px solid var(--border-color)',
      zIndex: 1000,
      overflow: 'hidden',
      animation: 'slideUp 0.3s ease-out'
    }}>
      <div style={{ padding: '1rem', backgroundColor: 'var(--primary-color)', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: 700 }}>Calculatrice Standard</span>
        <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer' }} aria-label="Fermer la calculatrice">
          <X size={20} />
        </button>
      </div>

      <div style={{ padding: '1.5rem' }}>
        <div style={{ textAlign: 'right', marginBottom: '1rem' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', height: '1.2rem', marginBottom: '0.2rem' }}>{equation}</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', wordBreak: 'break-all' }}>{display}</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
          <button onClick={clear} style={{ ...btnStyle, backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }} aria-label="Effacer tout">C</button>
          <button onClick={backspace} style={{ ...btnStyle, backgroundColor: 'var(--inv-table-row-even)', color: 'var(--text-main)' }} aria-label="Effacer le dernier caractère"><Delete size={18} /></button>
          <button onClick={() => handleOperator('/')} style={{ ...btnStyle, backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)' }} aria-label="Division">/</button>
          <button onClick={() => handleOperator('*')} style={{ ...btnStyle, backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)' }} aria-label="Multiplication">×</button>

          {[7, 8, 9].map(n => (
            <button key={n} onClick={() => handleNumber(String(n))} style={{ ...btnStyle, backgroundColor: 'var(--inv-table-row-even)', color: 'var(--text-main)' }} aria-label={String(n)}>{n}</button>
          ))}
          <button onClick={() => handleOperator('-')} style={{ ...btnStyle, backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)' }} aria-label="Soustraction">-</button>

          {[4, 5, 6].map(n => (
            <button key={n} onClick={() => handleNumber(String(n))} style={{ ...btnStyle, backgroundColor: 'var(--inv-table-row-even)', color: 'var(--text-main)' }} aria-label={String(n)}>{n}</button>
          ))}
          <button onClick={() => handleOperator('+')} style={{ ...btnStyle, backgroundColor: 'rgba(59, 130, 246, 0.1)', color: 'var(--primary-color)' }} aria-label="Addition">+</button>

          {[1, 2, 3].map(n => (
            <button key={n} onClick={() => handleNumber(String(n))} style={{ ...btnStyle, backgroundColor: 'var(--inv-table-row-even)', color: 'var(--text-main)' }} aria-label={String(n)}>{n}</button>
          ))}
          <button onClick={calculate} style={{ ...btnStyle, backgroundColor: 'var(--primary-color)', color: 'white', gridRow: 'span 2' }} aria-label="Calculer le résultat">=</button>

          <button onClick={() => handleNumber('0')} style={{ ...btnStyle, backgroundColor: 'var(--inv-table-row-even)', color: 'var(--text-main)', gridColumn: 'span 2' }} aria-label="0">0</button>
          <button onClick={() => handleNumber('.')} style={{ ...btnStyle, backgroundColor: 'var(--inv-table-row-even)', color: 'var(--text-main)' }} aria-label="Point décimal">.</button>
        </div>

        <button 
          onClick={copyToClipboard}
          style={{ width: '100%', marginTop: '1rem', border: '1px solid var(--border-color)', background: 'transparent', padding: '0.6rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: isCopied ? '#10b981' : 'var(--text-secondary)', fontSize: '0.85rem' }}
          aria-label="Copier le résultat"
        >
          {isCopied ? <Check size={16} /> : <Copy size={16} />}
          {isCopied ? 'Copié !' : 'Copier le résultat'}
        </button>
      </div>
    </div>
  );
};
