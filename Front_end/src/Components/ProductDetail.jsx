import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MoreVertical, Minus, Plus, Star, Heart } from "lucide-react";
import { CircleIconButton } from "./UI/CircleIconButton";
import { PillButton } from "./UI/PillButton";
import axios from "axios";
import "../Css/ProductDetail.css";

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      const token = localStorage.getItem("profile_token");
      try {
        const res = await axios.get(`${API}/api/food/seek`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const found = res.data.food_info?.find(f => f._id === id);
        setProduct(found);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleOrder = async () => {
    const token = localStorage.getItem("profile_token");
    try {
      await axios.post(`${API}/api/food/order`, { foodId: product._id }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("Order placed successfully!");
      navigate('/seeker');
    } catch (err) {
      alert(err.response?.data?.message || "Failed to place order.");
    }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;
  if (!product) return <div style={{ padding: 40, textAlign: 'center' }}>Product not found.</div>;

  const imageUrl = product.food_img ? `${API}${product.food_img}` : 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80';

  return (
    <div className="product-detail-page">
      {/* Top Nav */}
      <header className="pd-header">
        <CircleIconButton icon={ArrowLeft} onClick={() => navigate(-1)} />
        <h2 className="heading-md" style={{ fontSize: '18px' }}>Product Details</h2>
        <CircleIconButton icon={MoreVertical} onClick={() => {}} />
      </header>

      {/* Main Image & Badges */}
      <div className="pd-image-section">
        <div className="badge-best-seller">⭐ Best Seller</div>
        <div className="badge-discount">20% Off</div>
        
        <div className="pd-image-wrapper">
          <img src={imageUrl} alt={product.food_type} className="pd-image" />
        </div>
      </div>

      {/* Bottom Sheet Card */}
      <div className="pd-sheet">
        <div className="pd-sheet-header">
          <h1 className="pd-title">
            <span className="text-accent-italic">{product.food_type}</span>
          </h1>
          
          <div className="quantity-stepper">
            <button className="stepper-btn" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
              <Minus size={16} color="#FFFFFF" />
            </button>
            <span className="stepper-value">{quantity}</span>
            <button className="stepper-btn" onClick={() => setQuantity(quantity + 1)}>
              <Plus size={16} color="#FFFFFF" />
            </button>
          </div>
        </div>

        <div className="pd-rating-row">
          <Star size={18} fill="#F5A623" color="#F5A623" />
          <span className="rating-text">4.8 (120 Reviews)</span>
        </div>

        <div className="pd-price-row">
          <span className="price-tag">Free</span>
          <span className="price-strikethrough">$12.00</span>
        </div>

        <div className="pd-about-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h3 className="heading-md" style={{ fontSize: '20px' }}>About</h3>
            <button className="heart-btn">
              <Heart size={24} color="var(--highlight-red)" />
            </button>
          </div>
          <p className="text-subtext">
            Freshly prepared {product.food_type.toLowerCase()} available for pickup at {product.location}. 
            Prepared with quality ingredients. Contact {product.contact} for details.
            <span style={{ color: 'var(--accent-black)', fontWeight: 600, marginLeft: '4px', cursor: 'pointer' }}>See More...</span>
          </p>
        </div>

        <div className="pd-footer">
          <PillButton fullWidth onClick={handleOrder} style={{ padding: '20px' }}>
            Buy Now
          </PillButton>
        </div>
      </div>
    </div>
  );
};
