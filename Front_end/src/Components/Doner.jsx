import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  HandHeart, ArrowLeft, Check, AlertTriangle, Inbox, Soup, Mail, MapPin, RefreshCw
} from "lucide-react";
import { CircleIconButton } from "./UI/CircleIconButton";

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const Donor = () => {
  // Form state
  const [food_type, setFoodType] = useState("");
  const [amount, setAmount] = useState("");
  const [location, setLocation] = useState("");
  const [contact, setContact] = useState("");
  const [available_time, setAvailableTime] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formMsg, setFormMsg] = useState({ type: "", text: "" });

  // Pending orders state
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [confirmingId, setConfirmingId] = useState(null);
  const [toast, setToast] = useState("");

  const navigate = useNavigate();
  const token = localStorage.getItem("profile_token");

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    fetchOrders();
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const res = await axios.get(`${API}/api/food/pending-orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data.orders || []);
    } catch {
      setOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  };

  // Submit donation form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormMsg({ type: "", text: "" });
    setSubmitting(true);

    try {
      const payload = {
        food_type,
        amount,
        location,
        contact,
        available_time
      };

      await axios.post(`${API}/api/food/donate`, payload, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      });

      setFormMsg({ type: "success", text: "Food donation posted successfully!" });
      setFoodType(""); setAmount(""); setLocation("");
      setContact(""); setAvailableTime("");
    } catch (err) {
      setFormMsg({ type: "error", text: err.response?.data?.message || "Failed to post donation." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirm = async (orderId) => {
    setConfirmingId(orderId);
    try {
      await axios.put(`${API}/api/food/confirm/${orderId}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      showToast("✓ Order confirmed! The seeker has been notified.");
      fetchOrders();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to confirm order.");
    } finally {
      setConfirmingId(null);
    }
  };

  return (
    <div className="donor-page">
      {/* Header */}
      <header className="donor-header">
        <CircleIconButton icon={ArrowLeft} onClick={() => navigate(-1)} size={40} />
        <h2><HandHeart size={24} /> Donate Food</h2>
        <div style={{ width: 40 }} /> {/* Spacer */}
      </header>

      <div className="donor-main" style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
        {/* Left: Form */}
        <div className="donor-form-card" style={{ flex: '1 1 400px' }}>
          <h2 className="donor-form-title">Share Your Food</h2>
          <p className="donor-form-sub">Fill in the details about the food you'd like to donate.</p>

          <form className="donor-form" onSubmit={handleSubmit}>
            
            <div className="form-row">
              <div className="input-group">
                <label>Food Type</label>
                <select value={food_type} onChange={(e) => setFoodType(e.target.value)} required>
                  <option value="">Select type…</option>
                  <option value="Veg">Veg</option>
                  <option value="Non-Veg">Non-Veg</option>
                  <option value="Vegan">Vegan</option>
                  <option value="Mixed">Mixed</option>
                </select>
              </div>
              <div className="input-group">
                <label>Quantity</label>
                <input
                  type="text"
                  placeholder="e.g. 10 plates"
                  value={amount}
                  required
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>

            <div className="input-group">
              <label>Location / Address</label>
              <input
                type="text"
                placeholder="Where can seekers pick it up?"
                value={location}
                required
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Contact Number</label>
                <input
                  type="text"
                  placeholder="Your phone number"
                  value={contact}
                  required
                  onChange={(e) => setContact(e.target.value)}
                />
              </div>
              <div className="input-group">
                <label>Available Until</label>
                <input
                  type="datetime-local"
                  value={available_time}
                  required
                  min={new Date().toISOString().slice(0, 16)}
                  onChange={(e) => setAvailableTime(e.target.value)}
                />
              </div>
            </div>

            {formMsg.text && (
              <div style={{
                background: formMsg.type === "success" ? "rgba(34, 197, 94, 0.1)" : "rgba(232, 84, 62, 0.1)",
                color: formMsg.type === "success" ? "#16A34A" : "var(--highlight-red)",
                padding: "12px 16px",
                borderRadius: "999px",
                fontSize: "14px",
                display: 'flex', alignItems: 'center', gap: '8px'
              }}>
                {formMsg.type === "success" ? <Check size={18} /> : <AlertTriangle size={18} />} {formMsg.text}
              </div>
            )}

            <button type="submit" className="submit-btn" disabled={submitting}>
              {submitting ? "Posting…" : "Post Donation"}
            </button>
          </form>
        </div>

        {/* Right: Orders */}
        <div className="donor-form-card" style={{ flex: '1 1 300px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <h2 className="donor-form-title" style={{ fontSize: '20px' }}>Pending Orders</h2>
              <p className="donor-form-sub" style={{ marginBottom: 0 }}>Confirm requests to hand over food.</p>
            </div>
            <button className="remove-file" onClick={fetchOrders} style={{ color: 'var(--text-heading)' }}>
              <RefreshCw size={20} />
            </button>
          </div>

          {loadingOrders ? (
            <p style={{ textAlign: 'center', padding: 20 }}>Loading...</p>
          ) : orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-subtext)' }}>
              <Inbox size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
              <p>No pending orders right now.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {orders.map((order) => (
                <div key={order._id} style={{ 
                  background: 'rgba(0,0,0,0.02)', 
                  border: '1px dashed rgba(0,0,0,0.1)', 
                  borderRadius: '16px', 
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, color: 'var(--text-heading)' }}>
                    <Soup size={18} /> {order.foodId?.food_type || "Food"}
                  </div>
                  <div style={{ fontSize: '14px', color: 'var(--text-subtext)' }}>
                    <strong>{order.seekerName || order.seekerId?.name}</strong> wants this food
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: 4 }}>
                      <Mail size={14} /> {order.seekerEmail || order.seekerId?.email}
                    </div>
                    {order.foodId?.location && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: 4 }}>
                        <MapPin size={14} /> {order.foodId.location} · {order.foodId.amount}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => handleConfirm(order._id)}
                    disabled={confirmingId === order._id}
                    className="submit-btn"
                    style={{ padding: '12px', fontSize: '14px', marginTop: 0 }}
                  >
                    {confirmingId === order._id ? "Confirming..." : "Confirm Handover"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {toast && (
        <div style={{
          position: "fixed", bottom: 100, left: "50%", transform: "translateX(-50%)",
          background: "var(--accent-black)", color: "var(--text-white)",
          padding: "14px 28px", borderRadius: "999px", fontSize: "15px", fontWeight: 600,
          boxShadow: "0 12px 24px rgba(0,0,0,0.15)", zIndex: 9999, whiteSpace: "nowrap",
        }}>
          {toast}
        </div>
      )}
    </div>
  );
};
