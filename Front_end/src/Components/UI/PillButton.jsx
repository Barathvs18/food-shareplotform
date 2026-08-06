import React from 'react';

export const PillButton = ({ children, onClick, className = '', type = 'button', disabled = false, fullWidth = false, style = {} }) => {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`pill-btn ${className}`}
      style={{
        backgroundColor: '#1A1A1A',
        color: '#FFFFFF',
        borderRadius: '999px',
        padding: '16px 32px',
        fontFamily: "'Urbanist', sans-serif",
        fontWeight: '700',
        fontSize: '16px',
        border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        width: fullWidth ? '100%' : 'auto',
        transition: 'transform 0.2s, opacity 0.2s',
        opacity: disabled ? 0.7 : 1,
        ...style
      }}
      onMouseOver={(e) => { if (!disabled) e.currentTarget.style.transform = 'scale(1.02)'; }}
      onMouseOut={(e) => { if (!disabled) e.currentTarget.style.transform = 'scale(1)'; }}
    >
      {children}
    </button>
  );
};
