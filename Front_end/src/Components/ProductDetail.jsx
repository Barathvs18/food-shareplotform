import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Phone, Package, User, Clock } from "lucide-react";
import { CircleIconButton } from "./UI/CircleIconButton";
import axios from "axios";
import "../Css/ProductDetail.css";

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [ordering, setOrdering] = useState(false);
  const [ordered, setOrdered] = useState(false);
  const [error, setError] = useState("");

  const currentUserId = localStorage.getItem("user_id");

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
    setOrdering(true);
    setError("");
    try {
      await axios.post(`${API}/api/food/order`, { foodId: product._id }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrdered(true);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to place request.");
    } finally {
      setOrdering(false);
    }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-subtext)' }}>Loading...</div>;
  if (!product) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-subtext)' }}>Listing not found.</div>;

  const isOwnDonation = product.donorId && (
    String(product.donorId._id) === String(currentUserId) ||
    String(product.donorId) === String(currentUserId)
  );

  return (
    <div className="product-detail-page">
      {/* Top Nav */}
      <header className="pd-header">
        <CircleIconButton icon={ArrowLeft} onClick={() => navigate(-1)} />
        <h2 className="heading-md" style={{ fontSize: '18px' }}>Food Details</h2>
        <div style={{ width: 40 }} />
      </header>

      {/* Hero Image */}
      <div className="pd-image-section">
        <div className="pd-image-wrapper">
          <div style={{ 
            width: '100%', height: '100%', 
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'linear-gradient(135deg, #FBF2DD, #F9DCE0)',
            fontSize: '80px'
          }}>
            🍱
          </div>
        </div>
      </div>

      {/* Bottom Sheet Card */}
      <div className="pd-sheet">
        <div className="pd-sheet-header">
          <h1 className="pd-title">
            <span className="text-accent-italic">{product.food_type}</span>
          </h1>
          <span style={{
            background: 'var(--card-yellow)',
            color: 'var(--accent-black)',
            borderRadius: '999px',
            padding: '6px 16px',
            fontSize: '13px',
            fontWeight: 700,
            fontFamily: 'var(--font-heading)'
          }}>Free</span>
        </div>

        {/* Info rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', margin: '16px 0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-subtext)', fontSize: '15px' }}>
            <Package size={18} color="var(--accent-black)" />
            <span>Quantity: <strong style={{ color: 'var(--text-heading)' }}>{product.amount}</strong></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-subtext)', fontSize: '15px' }}>
            <MapPin size={18} color="var(--accent-black)" />
            <span>{product.location}</span>
          </div>
          {product.donorId?.name && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-subtext)', fontSize: '15px' }}>
              <User size={18} color="var(--accent-black)" />
              <span>Donated by <strong style={{ color: 'var(--text-heading)' }}>{product.donorId.name}</strong></span>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-subtext)', fontSize: '15px' }}>
            <Phone size={18} color="var(--accent-black)" />
            <span>Contact: <strong style={{ color: 'var(--text-heading)' }}>{product.contact}</strong></span>
          </div>
          {product.available_time && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-subtext)', fontSize: '15px' }}>
              <Clock size={18} color="var(--accent-black)" />
              <span>Available until: <strong style={{ color: 'var(--text-heading)' }}>{new Date(product.available_time).toLocaleString()}</strong></span>
            </div>
          )}
        </div>

        {/* Success State */}
        {ordered && (
          <div style={{ 
            background: 'rgba(34, 197, 94, 0.1)', color: '#16A34A',
            padding: '16px', borderRadius: '16px', textAlign: 'center',
            fontFamily: 'var(--font-heading)', fontWeight: 700, marginBottom: '16px'
          }}>
            ✓ Request sent! The donor will confirm your request.
          </div>
        )}

        {error && (
          <div style={{ 
            background: 'rgba(232, 84, 62, 0.1)', color: 'var(--highlight-red)',
            padding: '16px', borderRadius: '16px', textAlign: 'center', marginBottom: '16px', fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        <div className="pd-footer">
          {isOwnDonation ? (
            <div style={{
              width: '100%', padding: '18px',
              background: 'rgba(0,0,0,0.05)', borderRadius: '999px',
              textAlign: 'center', color: 'var(--text-subtext)',
              fontFamily: 'var(--font-heading)', fontWeight: 600, fontSize: '15px'
            }}>
              This is your donation
            </div>
          ) : ordered ? (
            <button onClick={() => navigate('/seeker')} style={{
              width: '100%', padding: '18px',
              background: 'var(--accent-black)', border: 'none', borderRadius: '999px',
              color: '#fff', fontFamily: 'var(--font-heading)', fontWeight: 700,
              fontSize: '16px', cursor: 'pointer'
            }}>
              Browse More
            </button>
          ) : (
            <button onClick={handleOrder} disabled={ordering} style={{
              width: '100%', padding: '18px',
              background: 'var(--accent-black)', border: 'none', borderRadius: '999px',
              color: '#fff', fontFamily: 'var(--font-heading)', fontWeight: 700,
              fontSize: '16px', cursor: 'pointer', opacity: ordering ? 0.7 : 1
            }}>
              {ordering ? "Sending Request…" : "Request This Food"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
