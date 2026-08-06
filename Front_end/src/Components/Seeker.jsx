import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  CookingPot, RefreshCw, UtensilsCrossed, Soup, Salad, 
  Drumstick, Package, MapPin, User, Clock, Phone, Check, X
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const getTimeLabel = (available_time) => {
  const diff = new Date(available_time) - new Date();
  if (diff <= 0) return { label: "Expired", expiring: true, expired: true };
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  if (hrs > 24) return { label: `${Math.floor(hrs / 24)}d ${hrs % 24}h left`, expiring: false, expired: false };
  if (hrs > 1) return { label: `${hrs}h ${mins}m left`, expiring: false, expired: false };
  return { label: `${hrs}h ${mins}m left`, expiring: true, expired: false };
};

export const Seeker = () => {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [orderModal, setOrderModal] = useState(null);
  const [ordering, setOrdering] = useState(false);
  const [toast, setToast] = useState("");
  const navigate = useNavigate();

  const token = localStorage.getItem("profile_token");
  const currentUserId = localStorage.getItem("user_id");

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    fetchFoods();
  }, []);

  const fetchFoods = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/api/food/seek`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFoods(res.data.food_info || []);
    } catch {
      showToast("Failed to load food listings.");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const handleOrder = (food) => {
    setOrderModal(food);
  };

  const handleConfirmOrder = async () => {
    if (!orderModal) return;
    setOrdering(true);
    try {
      await axios.post(
        `${API}/api/food/order`,
        { foodId: orderModal._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      showToast("✓ Request sent! The donor has been notified.");
      setOrderModal(null);
      fetchFoods();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to place request.");
    } finally {
      setOrdering(false);
    }
  };

  const isOwnDonation = (food) => {
    if (!food.donorId || !currentUserId) return false;
    const donorId = food.donorId._id || food.donorId;
    return String(donorId) === String(currentUserId);
  };

  return (
    <div className="seeker-page">
      {/* Header */}
      <header className="seeker-header">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CookingPot size={24} /> Available Food
        </h2>
        <button
          onClick={fetchFoods}
          style={{
            background: 'transparent', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '6px',
            color: 'var(--text-subtext)', fontFamily: 'var(--font-heading)',
            fontWeight: 600, fontSize: '14px', padding: '8px 12px',
            borderRadius: '999px', transition: 'background 0.2s'
          }}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </header>

      <main className="seeker-main">
        <div className="seeker-title-row">
          <div>
            <div className="seeker-title">Browse Food Donations</div>
            <div className="seeker-count">{foods.length} listings available</div>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-subtext)' }}>Loading...</div>
        ) : foods.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><UtensilsCrossed size={48} /></div>
            <h3>No food available right now</h3>
            <p>Check back later — donors post new listings throughout the day.</p>
          </div>
        ) : (
          <div className="food-grid">
            {foods.map((food) => {
              const timeInfo = getTimeLabel(food.available_time);
              const own = isOwnDonation(food);
              return (
                <div className="food-card" key={food._id}>
                  <div className="food-img-wrap">
                    <div className="food-no-img"><Soup size={40} /></div>
                  </div>

                  <div className="food-body">
                    <span className="food-type-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      {food.food_type.toLowerCase().includes("veg") ? <Salad size={14} /> : <Drumstick size={14} />} {food.food_type}
                    </span>

                    {own && (
                      <span style={{
                        background: 'rgba(0,0,0,0.06)', color: 'var(--text-subtext)',
                        borderRadius: '999px', padding: '4px 12px', fontSize: '12px',
                        fontWeight: 700, fontFamily: 'var(--font-heading)', alignSelf: 'flex-start'
                      }}>Your Donation</span>
                    )}

                    <div className="food-meta">
                      <div className="food-meta-item">
                        <Package size={14} style={{ opacity: 0.7 }} />
                        <span>Quantity: {food.amount}</span>
                      </div>
                      <div className="food-meta-item">
                        <MapPin size={14} style={{ opacity: 0.7 }} />
                        <span>{food.location}</span>
                      </div>
                      {food.donorId && (
                        <div className="food-meta-item">
                          <User size={14} style={{ opacity: 0.7 }} />
                          <span>By {food.donorId.name}</span>
                        </div>
                      )}
                    </div>

                    {timeInfo && (
                      <div className={`food-timer ${timeInfo.expired ? "expiring" : timeInfo.expiring ? "expiring" : "active"}`} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={12} /> {timeInfo.label}
                      </div>
                    )}

                    {own ? (
                      <button className="food-order-btn" disabled style={{ opacity: 0.4, cursor: 'not-allowed' }}>
                        Your Donation
                      </button>
                    ) : (
                      <button
                        className="food-order-btn"
                        onClick={() => handleOrder(food)}
                        disabled={timeInfo?.expired}
                        style={{ opacity: timeInfo?.expired ? 0.4 : 1, cursor: timeInfo?.expired ? 'not-allowed' : 'pointer' }}
                      >
                        {timeInfo?.expired ? "Expired" : "Request Food"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 100, left: "50%", transform: "translateX(-50%)",
          background: "var(--accent-black)", color: "#fff",
          padding: "14px 28px", borderRadius: "999px", fontSize: "15px", fontWeight: 600,
          boxShadow: "0 12px 24px rgba(0,0,0,0.15)", zIndex: 9999, whiteSpace: "nowrap",
          fontFamily: 'var(--font-heading)'
        }}>
          {toast}
        </div>
      )}

      {/* Order Confirmation Modal */}
      {orderModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 1000
        }} onClick={() => setOrderModal(null)}>
          <div style={{
            background: '#fff', borderRadius: '28px 28px 0 0', padding: '32px 24px 40px',
            width: '100%', maxWidth: '480px', boxShadow: '0 -8px 40px rgba(0,0,0,0.15)'
          }} onClick={e => e.stopPropagation()}>
            
            {/* Handle bar */}
            <div style={{ width: 48, height: 4, background: 'rgba(0,0,0,0.1)', borderRadius: 999, margin: '0 auto 24px' }} />
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '22px', color: 'var(--text-heading)' }}>
                Confirm Request
              </h3>
              <button onClick={() => setOrderModal(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                <X size={24} color="var(--text-subtext)" />
              </button>
            </div>

            <p style={{ color: 'var(--text-subtext)', fontSize: '15px', marginBottom: 24 }}>
              You're requesting <strong style={{ color: 'var(--text-heading)' }}>{orderModal.food_type}</strong> food. 
              Here are the pickup details:
            </p>

            {/* Info box */}
            <div style={{ 
              background: 'rgba(0,0,0,0.03)', borderRadius: '20px', padding: '20px',
              display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 36, height: 36, background: 'var(--card-yellow)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Phone size={16} color="var(--accent-black)" />
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-subtext)', fontWeight: 600 }}>DONOR CONTACT</div>
                  <div style={{ fontSize: '18px', fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-heading)' }}>{orderModal.contact}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 36, height: 36, background: '#F9DCE0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <MapPin size={16} color="var(--accent-black)" />
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--text-subtext)', fontWeight: 600 }}>PICKUP LOCATION</div>
                  <div style={{ fontSize: '15px', fontFamily: 'var(--font-heading)', fontWeight: 600, color: 'var(--text-heading)' }}>{orderModal.location}</div>
                </div>
              </div>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-subtext)', marginBottom: '24px', lineHeight: 1.6 }}>
              By confirming, the donor will be notified and they will confirm the handover. The listing will then be removed for others.
            </p>

            <button
              onClick={handleConfirmOrder}
              disabled={ordering}
              style={{
                width: '100%', padding: '18px',
                background: 'var(--accent-black)', border: 'none', borderRadius: '999px',
                color: '#fff', fontFamily: 'var(--font-heading)', fontWeight: 700,
                fontSize: '16px', cursor: 'pointer', opacity: ordering ? 0.7 : 1,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
              }}
            >
              {ordering ? "Sending Request…" : <><Check size={18} /> Confirm Request</>}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
