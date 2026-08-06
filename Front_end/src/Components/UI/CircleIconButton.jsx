import React from 'react';

export const CircleIconButton = ({ icon: Icon, onClick, className = '', style = {}, size = 48, iconSize = 24 }) => {
  return (
    <button
      onClick={onClick}
      className={`circle-icon-btn ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        backgroundColor: '#FFFFFF',
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
        color: '#1A1A1A',
        transition: 'transform 0.2s, box-shadow 0.2s',
        ...style
      }}
      onMouseOver={(e) => { 
        e.currentTarget.style.transform = 'translateY(-2px)'; 
        e.currentTarget.style.boxShadow = '0 6px 16px rgba(0,0,0,0.1)';
      }}
      onMouseOut={(e) => { 
        e.currentTarget.style.transform = 'translateY(0)'; 
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.06)';
      }}
    >
      <Icon size={iconSize} />
    </button>
  );
};
