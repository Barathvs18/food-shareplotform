import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, RefreshCw, Inbox, Check, MapPin, Mail, Soup, Package, Phone
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const UserDashboard = () => {
  const [pendingOrders, setPendingOrders] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loadingDonor, setLoadingDonor] = useState(true);
  const [loadingSeeker, setLoadingSeeker] = useState(true);
  const [confirmingId, setConfirmingId] = useState(null);
  const [activeTab, setActiveTab] = useState("donor");
  const [toast, setToast] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("profile_token");
  const userName = localStorage.getItem("user_name") || "User";

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    fetchPendingOrders();
    fetchMyRequests();
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const fetchPendingOrders = async () => {
    setLoadingDonor(true);
    try {
      const res = await axios.get(`${API}/api/food/pending-orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPendingOrders(res.data.orders || []);
    } catch {
      setPendingOrders([]);
    } finally {
      setLoadingDonor(false);
    }
  };

  const fetchMyRequests = async () => {
    setLoadingSeeker(true);
    try {
      const res = await axios.get(`${API}/api/food/my-requests`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMyRequests(res.data.orders || []);
    } catch {
      setMyRequests([]);
    } finally {
      setLoadingSeeker(false);
    }
  };

  const handleConfirm = async (orderId) => {
    setConfirmingId(orderId);
    try {
      await axios.put(`${API}/api/food/confirm/${orderId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showToast("✓ Order confirmed! The seeker has been notified.");
      fetchPendingOrders();
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to confirm order.");
    } finally {
      setConfirmingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <LayoutDashboard size={24} /> Dashboard
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '14px', color: 'var(--text-subtext)', fontFamily: 'var(--font-body)' }}>
            Hi, <strong style={{ color: 'var(--text-heading)' }}>{userName}</strong>
          </span>
          <button
            onClick={handleLogout}
            style={{
              background: 'rgba(232, 84, 62, 0.1)', color: 'var(--highlight-red)',
              border: 'none', borderRadius: '999px', padding: '8px 16px',
              fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '14px', cursor: 'pointer'
            }}
          >
            Log Out
          </button>
        </div>
      </header>

      <div className="dashboard-layout">
        {/* Tabs */}
        <div className="dashboard-tabs">
          <button
            className={`tab-btn ${activeTab === "donor" ? "active" : ""}`}
            onClick={() => setActiveTab("donor")}
          >
            Approve Requests
            {pendingOrders.length > 0 && <span className="badge">{pendingOrders.length}</span>}
          </button>
          <button
            className={`tab-btn ${activeTab === "seeker" ? "active" : ""}`}
            onClick={() => setActiveTab("seeker")}
          >
            My Requests
          </button>
        </div>

        {/* Donor Tab: Pending Orders */}
        {activeTab === "donor" && (
          <div className="dashboard-section">
            <div className="section-head">
              <div>
                <h3 className="section-title">Pending Approvals</h3>
                <p className="section-desc">Approve food requests from seekers.</p>
              </div>
              <button
                onClick={fetchPendingOrders}
                style={{
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '6px',
                  color: 'var(--text-subtext)', fontFamily: 'var(--font-heading)',
                  fontWeight: 600, fontSize: '14px', padding: '8px 12px', borderRadius: '999px'
                }}
              >
                <RefreshCw size={14} /> Refresh
              </button>
            </div>

            {loadingDonor ? (
              <div className="spinner" />
            ) : pendingOrders.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon"><Inbox size={40} /></div>
                <h3>No pending requests</h3>
                <p>When seekers request your food, they'll appear here.</p>
              </div>
            ) : (
              <div className="orders-grid">
                {pendingOrders.map((order) => (
                  <div className="dash-card" key={order._id}>
                    <div className="dash-card-header">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '16px' }}>
                        <Soup size={20} /> {order.foodId?.food_type || "Food"}
                      </div>
                      <span className="status-badge pending">Pending</span>
                    </div>
                    <div className="dash-card-body">
                      <p><strong>{order.seekerName || order.seekerId?.name}</strong> requested your food.</p>
                      <p style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px' }}>
                        <Mail size={14} style={{ opacity: 0.6 }} /> {order.seekerEmail || order.seekerId?.email}
                      </p>
                      {order.foodId?.location && (
                        <p style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                          <MapPin size={14} style={{ opacity: 0.6 }} /> {order.foodId.location} ({order.foodId.amount})
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => handleConfirm(order._id)}
                      disabled={confirmingId === order._id}
                      style={{
                        width: '100%', padding: '14px',
                        background: 'var(--accent-black)', border: 'none', borderRadius: '999px',
                        color: '#fff', fontFamily: 'var(--font-heading)', fontWeight: 700,
                        fontSize: '15px', cursor: 'pointer', opacity: confirmingId === order._id ? 0.6 : 1,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                      }}
                    >
                      {confirmingId === order._id ? "Confirming…" : <><Check size={16} /> Approve & Confirm</>}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Seeker Tab: My Requests */}
        {activeTab === "seeker" && (
          <div className="dashboard-section">
            <div className="section-head">
              <div>
                <h3 className="section-title">My Placed Requests</h3>
                <p className="section-desc">Track the status of your food requests.</p>
              </div>
              <button
                onClick={fetchMyRequests}
                style={{
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '6px',
                  color: 'var(--text-subtext)', fontFamily: 'var(--font-heading)',
                  fontWeight: 600, fontSize: '14px', padding: '8px 12px', borderRadius: '999px'
                }}
              >
                <RefreshCw size={14} /> Refresh
              </button>
            </div>

            {loadingSeeker ? (
              <div className="spinner" />
            ) : myRequests.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon"><Package size={40} /></div>
                <h3>No requests yet</h3>
                <p>Browse available food and place your first request!</p>
              </div>
            ) : (
              <div className="orders-grid">
                {myRequests.map((order) => {
                  const isConfirmed = order.status === "confirmed" || order.foodId?.isConfirmed;
                  return (
                    <div className="dash-card" key={order._id}>
                      <div className="dash-card-header">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '16px' }}>
                          <Soup size={20} /> {order.foodId?.food_type || "Food"}
                        </div>
                        <span className={`status-badge ${isConfirmed ? 'confirmed' : 'pending'}`}>
                          {isConfirmed ? 'Approved ✓' : 'Pending'}
                        </span>
                      </div>
                      <div className="dash-card-body">
                        <p><strong>Donor:</strong> {order.donorId?.name || "Unknown"}</p>
                        {order.foodId?.location && (
                          <p style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px' }}>
                            <MapPin size={14} style={{ opacity: 0.6 }} /> {order.foodId.location}
                          </p>
                        )}
                        {isConfirmed && (
                          <div style={{
                            marginTop: '12px', background: '#E2F3F0', borderRadius: '12px', padding: '12px',
                            display: 'flex', alignItems: 'center', gap: '10px'
                          }}>
                            <Phone size={16} color="#16A34A" />
                            <div>
                              <div style={{ fontSize: '11px', fontWeight: 700, color: '#16A34A', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Donor Contact</div>
                              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--text-heading)', fontSize: '16px' }}>
                                {order.donorId?.contact || "Contact donor directly"}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                      <div style={{ marginTop: 12, fontSize: '13px', color: 'var(--text-subtext)', textAlign: 'center' }}>
                        {isConfirmed 
                          ? "✓ Approved — please go pick up your food!" 
                          : "⏳ Waiting for donor to approve your request..."}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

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
    </div>
  );
};
