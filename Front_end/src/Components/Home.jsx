import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Grid, Bell, Search, SlidersHorizontal, LogOut } from "lucide-react";
import { CircleIconButton } from "./UI/CircleIconButton";
import { ProductCard } from "./UI/ProductCard";
import { FloatingBottomNav } from "./UI/FloatingBottomNav";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const Home = () => {
  const [userName, setUserName] = useState("");
  const [foods, setFoods] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("profile_token");
    if (!token) {
      navigate("/login");
      return;
    }
    setUserName(localStorage.getItem("user_name") || "User");
    fetchFoods(token);
  }, [navigate]);

  const fetchFoods = async (token) => {
    try {
      const res = await axios.get(`${API}/api/food/seek`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFoods(res.data.food_info || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("profile_token");
    localStorage.removeItem("user_name");
    localStorage.removeItem("user_email");
    navigate("/login");
  };

  const initials = userName
    ? userName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "U";

  const categories = ["All", "Groceries", "Breakfast", "Dinner", "Dessert"];
  const colors = ['var(--card-yellow)', 'var(--card-pink)', '#E2F3F0', '#E5E0F5'];

  return (
    <div className="discover-page">
      {/* Top Bar */}
      <header className="discover-header">
        <CircleIconButton icon={Grid} onClick={() => {}} size={48} iconSize={20} />
        <div className="header-right">
          <CircleIconButton icon={LogOut} onClick={handleLogout} size={48} iconSize={20} />
          <CircleIconButton icon={Bell} onClick={() => {}} size={48} iconSize={20} />
          <button className="avatar-btn" onClick={() => navigate('/dashboard')}>
            {initials}
          </button>
        </div>
      </header>

      <main className="discover-main">
        {/* Heading */}
        <h1 className="discover-heading">
          What's Your <br />
          <span className="text-accent-italic">Craving Today</span>
        </h1>

        {/* Search Row */}
        <div className="search-row">
          <div className="search-bar">
            <Search size={20} color="var(--text-subtext)" />
            <input type="text" placeholder="Search Your Item" />
          </div>
          <button className="filter-btn">
            <SlidersHorizontal size={20} color="#FFFFFF" />
          </button>
        </div>

        {/* Categories */}
        <div className="category-section">
          <div className="section-header">
            <h2 className="heading-md">Category</h2>
            <button className="see-all-btn">See All</button>
          </div>
          <div className="category-tabs">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`category-tab ${activeCategory === cat ? 'active' : ''}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product List */}
        <div className="product-list">
          {foods.length === 0 ? (
            <p className="text-subtext" style={{ textAlign: 'center', marginTop: '24px' }}>No food available right now.</p>
          ) : (
            foods.map((food, idx) => (
              <ProductCard 
                key={food._id} 
                product={food} 
                bgColor={colors[idx % colors.length]} 
              />
            ))
          )}
        </div>
      </main>

    </div>
  );
};
