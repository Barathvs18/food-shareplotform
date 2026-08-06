import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PillButton } from "./UI/PillButton";
import { CircleIconButton } from "./UI/CircleIconButton";

export const Index = () => {
  const navigate = useNavigate();

  return (
    <div className="splash-page">
      {/* Background Hero Image */}
      <div className="splash-hero"></div>
      
      {/* Gradient Overlay for Text Readability */}
      <div className="splash-overlay"></div>

      {/* Content Container (Bottom Aligned) */}
      <div className="splash-content">
        <h1 className="splash-heading">
          Exceptional Food,<br />
          <span className="text-accent-italic">Delivered Fresh</span>
        </h1>
        <p className="splash-subtext">
          Join thousands sharing food in their community. Reduce waste and make every meal count.
        </p>
        
        <div className="splash-actions">
          <PillButton 
            onClick={() => navigate('/signup')} 
            style={{ flex: 1, padding: '20px 32px', fontSize: '18px' }}
          >
            Get Started
          </PillButton>
          <CircleIconButton 
            icon={ArrowRight} 
            onClick={() => navigate('/login')}
            size={64}
            iconSize={28}
          />
        </div>
      </div>
    </div>
  );
};
