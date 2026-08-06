import React from 'react';
import { Home, ShoppingBag, User, HandHeart } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

export const FloatingBottomNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const navItems = [
    { id: 'home', icon: Home, path: '/home' },
    { id: 'donate', icon: HandHeart, path: '/donor' },
    { id: 'orders', icon: ShoppingBag, path: '/seeker' },
    { id: 'profile', icon: User, path: '/dashboard' }
  ];

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      left: '50%',
      transform: 'translateX(-50%)',
      backgroundColor: '#1A1A1A',
      borderRadius: '999px',
      padding: '8px 24px',
      display: 'flex',
      gap: '32px',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
      zIndex: 100
    }}>
      {navItems.map(item => {
        const isActive = location.pathname.includes(item.path);
        const Icon = item.icon;
        
        return (
          <button
            key={item.id}
            onClick={() => navigate(item.path)}
            style={{
              background: isActive ? 'rgba(255,255,255,0.2)' : 'transparent',
              border: 'none',
              borderRadius: '50%',
              width: '48px',
              height: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#FFFFFF',
              transition: 'background-color 0.2s'
            }}
          >
            <Icon size={24} fill={isActive && item.id !== 'home' ? '#FFFFFF' : 'none'} />
          </button>
        );
      })}
    </div>
  );
};
