import React from 'react';
import { PillButton } from './PillButton';
import { useNavigate } from 'react-router-dom';

export const ProductCard = ({ product, bgColor = 'var(--card-yellow)' }) => {
  const navigate = useNavigate();
  
  return (
    <div 
      style={{
        backgroundColor: bgColor,
        borderRadius: 'var(--radius-card)',
        padding: '16px',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: '16px',
        boxShadow: 'var(--shadow-soft)',
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
        position: 'relative',
        overflow: 'hidden'
      }}
      onClick={() => navigate(`/product/${product._id}`)}
      onMouseOver={(e) => { 
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.12)';
      }}
      onMouseOut={(e) => { 
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'var(--shadow-soft)';
      }}
    >
      {/* Text Info */}
      <div style={{ flex: 1 }}>
        <h3 style={{ 
          fontFamily: 'var(--font-heading)', 
          fontSize: '18px', 
          fontWeight: '700',
          marginBottom: '4px',
          color: 'var(--text-heading)'
        }}>
          {product.food_type}
        </h3>
        <p style={{ 
          color: 'var(--text-subtext)', 
          fontSize: '13px',
          marginBottom: '12px'
        }}>
          {product.amount} • {product.location}
        </p>
        
        {/* Price/Order CTA Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <PillButton 
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/product/${product._id}`);
            }}
            style={{ padding: '8px 16px', fontSize: '14px' }}
          >
            Order Now
          </PillButton>
        </div>
      </div>

      {/* Image */}
      <div style={{
        width: '100px',
        height: '100px',
        borderRadius: '50%',
        backgroundColor: 'rgba(255,255,255,0.5)',
        backgroundImage: `url(${product.food_img ? `http://localhost:3000${product.food_img}` : 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80'})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        flexShrink: 0
      }} />
      
      {/* Price Badge (Top Right) */}
      <div style={{
        position: 'absolute',
        top: '16px',
        right: '16px',
        backgroundColor: '#FFFFFF',
        borderRadius: '999px',
        padding: '4px 10px',
        fontFamily: 'var(--font-heading)',
        fontWeight: '700',
        fontSize: '14px',
        color: 'var(--text-heading)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        Free
      </div>
    </div>
  );
};
