
import React, { useState, useEffect } from "react";
import {
  Home, Search, MapPin, Heart, Menu, X, ArrowRight,
  Building2, Store, BedDouble, Building, Phone,
  ShieldCheck, KeyRound, Plus, ChevronRight, Star
} from "lucide-react";
import "./style.css";
import { supabase } from "./lib/supabase";

const properties = [
  {
    id: 1, type: "à¤®à¤•à¤¾à¤¨", title: "à¤ªà¥à¤°à¥€à¤®à¤¿à¤¯à¤® 2 BHK à¤«à¥ˆà¤®à¤¿à¤²à¥€ à¤®à¤•à¤¾à¤¨",
    location: "à¤¸à¤°à¤¸à¥à¤µà¤¤à¥€ à¤•à¥‰à¤²à¥‹à¤¨à¥€, à¤†à¤°à¥‹à¤¨",
    rent: 6500, deposit: 10000, area: "900 à¤µà¤°à¥à¤—à¤«à¥à¤Ÿ",
    beds: "2 BHK",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1000",
    tag: "à¤²à¥‹à¤•à¤ªà¥à¤°à¤¿à¤¯"
  },
  {
    id: 2, type: "à¤•à¤®à¤°à¤¾", title: "à¤¸à¥à¤‚à¤¦à¤° à¤«à¤°à¥à¤¨à¤¿à¤¶à¥à¤¡ à¤°à¥‚à¤®",
    location: "à¤¬à¤¸ à¤¸à¥à¤Ÿà¥ˆà¤‚à¤¡ à¤•à¥‡ à¤ªà¤¾à¤¸, à¤†à¤°à¥‹à¤¨",
    rent: 2500, deposit: 3000, area: "250 à¤µà¤°à¥à¤—à¤«à¥à¤Ÿ",
    beds: "1 à¤•à¤®à¤°à¤¾",
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1000",
    tag: "à¤¨à¤¯à¤¾"
  },
  {
    id: 3, type: "à¤¦à¥à¤•à¤¾à¤¨", title: "à¤®à¥à¤–à¥à¤¯ à¤¬à¤¾à¤œà¤¾à¤° à¤®à¥‡à¤‚ à¤¶à¤¾à¤¨à¤¦à¤¾à¤° à¤¦à¥à¤•à¤¾à¤¨",
    location: "à¤®à¥à¤–à¥à¤¯ à¤¬à¤¾à¤œà¤¾à¤°, à¤†à¤°à¥‹à¤¨",
    rent: 5000, deposit: 10000, area: "200 à¤µà¤°à¥à¤—à¤«à¥à¤Ÿ",
    beds: "à¤µà¥à¤¯à¤¾à¤µà¤¸à¤¾à¤¯à¤¿à¤•",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000",
    tag: "à¤¬à¤¾à¤œà¤¾à¤°"
  },
  {
    id: 4, type: "à¤‘à¤«à¤¿à¤¸", title: "à¤†à¤§à¥à¤¨à¤¿à¤• à¤‘à¤«à¤¿à¤¸ à¤¸à¥à¤ªà¥‡à¤¸",
    location: "à¤—à¥à¤¨à¤¾ à¤°à¥‹à¤¡, à¤†à¤°à¥‹à¤¨",
    rent: 7000, deposit: 12000, area: "400 à¤µà¤°à¥à¤—à¤«à¥à¤Ÿ",
    beds: "à¤‘à¤«à¤¿à¤¸",
    image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1000",
    tag: "à¤¨à¤¯à¤¾"
  },
  {
    id: 5, type: "à¤®à¤•à¤¾à¤¨", title: "à¤–à¥à¤²à¤¾ à¤”à¤° à¤¸à¥à¤‚à¤¦à¤° à¤ªà¤°à¤¿à¤µà¤¾à¤°à¤¿à¤• à¤®à¤•à¤¾à¤¨",
    location: "à¤†à¤°à¥‹à¤¨, à¤œà¤¿à¤²à¤¾ à¤—à¥à¤¨à¤¾",
    rent: 8000, deposit: 15000, area: "1100 à¤µà¤°à¥à¤—à¤«à¥à¤Ÿ",
    beds: "2 BHK",
    image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1000",
    tag: "à¤²à¥‹à¤•à¤ªà¥à¤°à¤¿à¤¯"
  },
  {
    id: 6, type: "à¤•à¤®à¤°à¤¾", title: "à¤µà¤¿à¤¦à¥à¤¯à¤¾à¤°à¥à¤¥à¤¿à¤¯à¥‹à¤‚ à¤•à¥‡ à¤²à¤¿à¤ à¤•à¤®à¤°à¤¾",
    location: "à¤•à¥‰à¤²à¥‡à¤œ à¤•à¥‡ à¤ªà¤¾à¤¸, à¤†à¤°à¥‹à¤¨",
    rent: 1500, deposit: 2000, area: "180 à¤µà¤°à¥à¤—à¤«à¥à¤Ÿ",
    beds: "1 à¤•à¤®à¤°à¤¾",
    image: "https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=1000",
    tag: "à¤¬à¤œà¤Ÿ"
  }
];

const categories = [
  { name: "à¤¸à¤­à¥€", icon: Home, desc: "à¤¸à¤­à¥€ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€" },
  { name: "à¤•à¤®à¤°à¤¾", icon: BedDouble, desc: "à¤¸à¤¿à¤‚à¤—à¤² à¤°à¥‚à¤® à¤”à¤° PG" },
  { name: "à¤®à¤•à¤¾à¤¨", icon: Building2, desc: "à¤ªà¤°à¤¿à¤µà¤¾à¤° à¤•à¥‡ à¤²à¤¿à¤ à¤®à¤•à¤¾à¤¨" },
  { name: "à¤¦à¥à¤•à¤¾à¤¨", icon: Store, desc: "à¤µà¥à¤¯à¤¾à¤µà¤¸à¤¾à¤¯à¤¿à¤• à¤¦à¥à¤•à¤¾à¤¨" },
  { name: "à¤‘à¤«à¤¿à¤¸", icon: Building, desc: "à¤‘à¤«à¤¿à¤¸ à¤”à¤° à¤—à¥‹à¤¦à¤¾à¤®" }
];

function App() {
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [showPhotoViewer, setShowPhotoViewer] = useState(false);
  const [visitName, setVisitName] = useState('');
  const [visitPhone, setVisitPhone] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [visitTime, setVisitTime] = useState('');
  const [loadingProperties, setLoadingProperties] = useState(true);
  useEffect(() => {
    const loadProperties = async () => {
      const { data, error } = await supabase.from("properties").select("*").eq("status", "available").order("created_at", { ascending: false });
      if (error) { console.error("Property load error:", error); }
      else { setProperties((data || []).map(p => ({ id: p.id, type: ({ house: "\u092e\u0915\u093e\u0928", room: "\u0915\u092e\u0930\u093e", shop: "\u0926\u0941\u0915\u093e\u0928", office: "\u0911\u092b\u093f\u0938" })[p.property_type] || p.property_type, title: p.title, location: [p.address, p.city === "Aron" ? "\u0906\u0930\u094b\u0928" : p.city, p.district === "Guna" ? "\u0917\u0941\u0928\u093e" : p.district].filter(Boolean).join(", "), rent: Number(p.rent || 0), deposit: Number(p.deposit || 0), area: p.area || "",
    images: p.images || [], image: p.images?.[0] || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1000", tag: "\u0909\u092a\u0932\u092c\u094d\u0927", phone: p.phone, description: p.description }))); }
      setLoadingProperties(false);
    };
    loadProperties();
  }, []);
  const [category, setCategory] = useState("à¤¸à¤­à¥€");
  const [location, setLocation] = useState("");
  const [keyword, setKeyword] = useState("");
  const [minRent, setMinRent] = useState("0");
  const [maxRent, setMaxRent] = useState("à¤¸à¤­à¥€");
  const [favorites, setFavorites] = useState([]);
  const [mobileMenu, setMobileMenu] = useState(false);

  const filtered = properties.filter(p => {
    const typeMatch = category === "à¤¸à¤­à¥€" || p.type === category;
    const searchText = `${p.title} ${p.location} ${p.type}`.toLowerCase();
    const keywordMatch = searchText.includes(keyword.toLowerCase());
    const locationMatch = !location.trim() ||
      p.location.toLowerCase().includes(location.toLowerCase());
    const minRentMatch = p.rent >= Number(minRent || 0);
    const rentMatch = minRentMatch && (maxRent === "à¤¸à¤­à¥€" || p.rent <= Number(maxRent));
    return typeMatch && keywordMatch && locationMatch && rentMatch;
  });

  const toggleFavorite = id => {
    setFavorites(old => old.includes(id)
      ? old.filter(x => x !== id)
      : [...old, id]);
  };

  const scrollTo = id => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMobileMenu(false);
  };

  return (
    <main className="site">

      {/* Top bar */}
      <div className="topbar">
        <div className="wide-container topbar-inner">
          <span><MapPin size={14}/> à¤†à¤°à¥‹à¤¨, à¤œà¤¿à¤²à¤¾ à¤—à¥à¤¨à¤¾, à¤®à¤§à¥à¤¯ à¤ªà¥à¤°à¤¦à¥‡à¤¶</span>
          <span>à¤†à¤ªà¤•à¥€ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€, à¤†à¤ªà¤•à¥€ à¤ªà¤¸à¤‚à¤¦, à¤†à¤ªà¤•à¤¾ à¤¶à¤¹à¤°!</span>
        </div>
      </div>

      {/* Navigation */}
      <header className="main-header">
        <div className="wide-container nav-inner">
          <a className="logo" href="#home">
            <div className="logo-symbol"><Home size={27}/></div>
            <div className="logo-copy">
              <strong>ARYA <span>RENT HOUSE</span></strong>
              <small>FIND YOUR PERFECT SPACE</small>
            </div>
          </a>

          <nav className={mobileMenu ? "nav-menu open" : "nav-menu"}>
            <a href="#home" onClick={() => setMobileMenu(false)}>à¤¹à¥‹à¤®</a>
            <a href="#categories" onClick={() => setMobileMenu(false)}>à¤•à¥ˆà¤Ÿà¥‡à¤—à¤°à¥€</a>
            <a href="#properties" onClick={() => setMobileMenu(false)}>à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€</a>
            <a href="#owners" onClick={() => setMobileMenu(false)}>à¤®à¤¾à¤²à¤¿à¤•à¥‹à¤‚ à¤•à¥‡ à¤²à¤¿à¤</a>
            <a href="/booking-status" onClick={() => setMobileMenu(false)}>Booking Status</a>
            <a href="#about" onClick={() => setMobileMenu(false)}>à¤¹à¤®à¤¾à¤°à¥‡ à¤¬à¤¾à¤°à¥‡ à¤®à¥‡à¤‚</a>
                      <a href="/login" className="mobile-action-login" onClick={() => setMobileMenu(false)}>à¤²à¥‰à¤—à¤¿à¤¨ / à¤°à¤œà¤¿à¤¸à¥à¤Ÿà¥à¤°à¥‡à¤¶à¤¨</a>
            <a href="#owners" className="mobile-action-add" onClick={() => setMobileMenu(false)}>ï¼‹ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤œà¥‹à¤¡à¤¼à¥‡à¤‚</a></nav>

          <div className="nav-buttons">
            <button className="nav-login" onClick={() => window.location.href = "/booking-status"}>Booking Status</button>
            <button className="nav-login" onClick={() => window.location.href = "/login"}>
              à¤²à¥‰à¤—à¤¿à¤¨
            </button>
            <button className="nav-add" onClick={() => scrollTo("owners")}>
              <Plus size={17}/> à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤œà¥‹à¤¡à¤¼à¥‡à¤‚
            </button>
          </div>

          <button className="menu-toggle" onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X/> : <Menu/>}
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="hero-full" id="home">
        <div className="hero-shade"/>
        <div className="wide-container hero-inner">
          <div className="hero-copy">
            <span className="hero-label">
              <Star size={14} fill="currentColor"/> ARYA RENT HOUSE
            </span>
            <h1>
              à¤†à¤ªà¤•à¤¾ à¤¨à¤¯à¤¾ à¤˜à¤°,
              <br/>
              <span>à¤†à¤ªà¤•à¥€ à¤¨à¤ˆ à¤¶à¥à¤°à¥à¤†à¤¤à¥¤</span>
            </h1>
            <p>
              à¤•à¤®à¤°à¤¾, à¤®à¤•à¤¾à¤¨, à¤¦à¥à¤•à¤¾à¤¨ à¤¯à¤¾ à¤‘à¤«à¤¿à¤¸ â€” à¤…à¤¬ à¤•à¤¿à¤°à¤¾à¤¯à¥‡ à¤•à¥€ à¤¤à¤²à¤¾à¤¶
              à¤¹à¥‹à¤—à¥€ à¤†à¤¸à¤¾à¤¨à¥¤ à¤…à¤ªà¤¨à¥‡ à¤¶à¤¹à¤° à¤®à¥‡à¤‚ à¤¸à¤¹à¥€ à¤œà¤—à¤¹ à¤–à¥‹à¤œà¥‡à¤‚à¥¤
            </p>

            <div className="hero-trust">
              <span><ShieldCheck/> à¤¬à¥‡à¤¹à¤¤à¤° à¤œà¤¾à¤¨à¤•à¤¾à¤°à¥€</span>
              <span><KeyRound/> à¤†à¤¸à¤¾à¤¨ à¤¸à¤‚à¤ªà¤°à¥à¤•</span>
            </div>
          </div>

          <div className="search-panel">
            <div className="search-title">
              <div>
                <small>à¤…à¤ªà¤¨à¥€ à¤ªà¤¸à¤‚à¤¦ à¤•à¥€ à¤œà¤—à¤¹ à¤–à¥‹à¤œà¥‡à¤‚</small>
                <h2>à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤¸à¤°à¥à¤š à¤•à¤°à¥‡à¤‚</h2>
              </div>
              <Search size={25}/>
            </div>

            <div className="search-inputs">
              <label className="search-control">
                <span><MapPin size={17}/> à¤¶à¤¹à¤° à¤¯à¤¾ à¤²à¥‹à¤•à¥‡à¤¶à¤¨</span>
                <input value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="à¤†à¤°à¥‹à¤¨, à¤—à¥à¤¨à¤¾..."/>
              </label>

              <label className="search-control">
                <span><Home size={17}/> à¤•à¥à¤¯à¤¾ à¤šà¤¾à¤¹à¤¿à¤?</span>
                <select value={category} onChange={e => setCategory(e.target.value)}>
                  {categories.map(c => <option key={c.name}>{c.name}</option>)}
                </select>
              </label>

              <label className="search-control">
                <span>à¤…à¤§à¤¿à¤•à¤¤à¤® à¤•à¤¿à¤°à¤¾à¤¯à¤¾</span>
                <select value={maxRent} onChange={e => setMaxRent(e.target.value)}>
                  <option value="à¤¸à¤­à¥€">à¤•à¥‹à¤ˆ à¤­à¥€ à¤¬à¤œà¤Ÿ</option>
                  <option value="2000">â‚¹2,000 à¤¤à¤•</option>
                  <option value="5000">â‚¹5,000 à¤¤à¤•</option>
                  <option value="10000">â‚¹10,000 à¤¤à¤•</option>
                  <option value="20000">â‚¹20,000 à¤¤à¤•</option>
                </select>
              </label>
            </div>

            <button className="hero-search-btn" onClick={() => scrollTo("properties")}>
              <Search size={20}/> à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤–à¥‹à¤œà¥‡à¤‚
            </button>
            <div className="search-note">à¤…à¤ªà¤¨à¥€ à¤œà¤°à¥‚à¤°à¤¤ à¤•à¥‡ à¤…à¤¨à¥à¤¸à¤¾à¤° à¤¸à¤¹à¥€ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤šà¥à¤¨à¥‡à¤‚à¥¤</div>
          </div>
        </div>
        <div className="hero-bottom">
          <div className="wide-container hero-bottom-inner">
            <span>à¤˜à¤° à¤¹à¥‹ à¤¯à¤¾ à¤¦à¥à¤•à¤¾à¤¨, à¤¤à¤²à¤¾à¤¶ à¤¯à¤¹à¥€à¤‚ à¤ªà¥‚à¤°à¥€ à¤¹à¥‹à¤—à¥€à¥¤</span>
            <span>ARON â€¢ GUNA â€¢ MADHYA PRADESH</span>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section-block" id="categories">
        <div className="wide-container">
          <div className="section-head">
            <div>
              <span className="section-kicker">EXPLORE CATEGORIES</span>
              <h2>à¤†à¤ª à¤•à¥à¤¯à¤¾ à¤•à¤¿à¤°à¤¾à¤¯à¥‡ à¤ªà¤° à¤¢à¥‚à¤à¤¢ à¤°à¤¹à¥‡ à¤¹à¥ˆà¤‚?</h2>
              <p>à¤…à¤ªà¤¨à¥€ à¤œà¤°à¥‚à¤°à¤¤ à¤•à¥‡ à¤…à¤¨à¥à¤¸à¤¾à¤° à¤•à¥ˆà¤Ÿà¥‡à¤—à¤°à¥€ à¤šà¥à¤¨à¥‡à¤‚à¥¤</p>
            </div>
            <button className="text-link" onClick={() => {
              setCategory("à¤¸à¤­à¥€"); scrollTo("properties");
            }}>à¤¸à¤­à¥€ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ <ArrowRight size={17}/></button>
          </div>

          <div className="category-list">
            {categories.map(c => {
              const Icon = c.icon;
              return (
                <button key={c.name}
                  className={`category-tile ${category === c.name ? "chosen" : ""}`}
                  onClick={() => {
                    setCategory(c.name);
                    scrollTo("properties");
                  }}>
                  <span className="tile-icon"><Icon size={28}/></span>
                  <strong>{c.name === "à¤¸à¤­à¥€" ? "à¤¸à¤­à¥€ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€" : c.name}</strong>
                  <small>{c.desc}</small>
                  <ArrowRight className="tile-arrow" size={18}/>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Properties */}
      <section className="listing-section" id="properties">
        <div className="wide-container">
          <div className="section-head">
            <div>
              <span className="section-kicker">FEATURED PROPERTIES</span>
              <h2>à¤†à¤ªà¤•à¥‡ à¤¶à¤¹à¤° à¤•à¥€ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€</h2>
              <p>à¤…à¤ªà¤¨à¥€ à¤ªà¤¸à¤‚à¤¦ à¤•à¥€ à¤œà¤—à¤¹ à¤–à¥‹à¤œà¥‡à¤‚ à¤”à¤° à¤œà¤¾à¤¨à¤•à¤¾à¤°à¥€ à¤¦à¥‡à¤–à¥‡à¤‚à¥¤</p>
            </div>
            <span className="result-count">{filtered.length} à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤®à¤¿à¤²à¥€à¤‚</span>
          </div>

          <div className="filter-bar">
            <input placeholder="à¤¨à¤¾à¤® à¤¯à¤¾ à¤•à¥‰à¤²à¥‹à¤¨à¥€ à¤¸à¥‡ à¤–à¥‹à¤œà¥‡à¤‚..."
              value={keyword} onChange={e => setKeyword(e.target.value)}/>
            <select value={category} onChange={e => setCategory(e.target.value)}>
              {categories.map(c => <option key={c.name}>{c.name}</option>)}
            </select>
                        <select value={minRent} onChange={e => setMinRent(e.target.value)}>
              <option value="0">à¤¨à¥à¤¯à¥‚à¤¨à¤¤à¤® à¤•à¤¿à¤°à¤¾à¤¯à¤¾</option>
              <option value="1000">1,000 à¤¸à¥‡</option>
              <option value="2000">2,000 à¤¸à¥‡</option>
              <option value="5000">5,000 à¤¸à¥‡</option>
            </select>
            <select value={maxRent} onChange={e => setMaxRent(e.target.value)}>
              <option value="à¤¸à¤­à¥€">à¤…à¤§à¤¿à¤•à¤¤à¤® à¤•à¤¿à¤°à¤¾à¤¯à¤¾</option>
              <option value="2000">2,000 à¤¤à¤•</option>
              <option value="5000">5,000 à¤¤à¤•</option>
              <option value="10000">10,000 à¤¤à¤•</option>
              <option value="15000">15,000 à¤¤à¤•</option>
              <option value="20000">20,000 à¤¤à¤•</option>
            </select><button onClick={() => {
              setKeyword(""); setCategory("à¤¸à¤­à¥€"); setMinRent("0"); setMaxRent("à¤¸à¤­à¥€");
              setLocation("");
            }}>à¤«à¤¿à¤²à¥à¤Ÿà¤° à¤¹à¤Ÿà¤¾à¤à¤</button>
          </div>

          <div className="listing-grid">
            {filtered.map(p => (
              <article className="listing-card" key={p.id} onClick={() => setSelectedProperty(p)} style={{cursor:"pointer"}}>
                <div className="listing-photo">
                  <img src={p.image} alt={p.title}/>
                  <span className="listing-tag">{p.tag}</span>
                  <button className={`heart-btn ${favorites.includes(p.id) ? "liked" : ""}`}
                    onClick={(e) => { e.stopPropagation(); toggleFavorite(p.id); }}>
                    <Heart size={19} fill={favorites.includes(p.id) ? "currentColor" : "none"}/>
                  </button>
                  <span className="photo-type">{p.type}</span>
                </div>

                <div className="listing-content">
                  <div className="listing-location"><MapPin size={15}/> {p.location}</div>
                  <h3>{p.title}</h3>
                  <div className="listing-specs">
                    <span><Home size={15}/>{p.beds}</span>
                    <span><Building size={15}/>{p.area}</span>
                  </div>
                  <div className="listing-price-row">
                    <div className="listing-price">
                      <strong>â‚¹{p.rent.toLocaleString("en-IN")}</strong>
                      <small>/ à¤®à¤¹à¥€à¤¨à¤¾</small>
                    </div>
                    <button className="details-btn" onClick={() => setSelectedProperty(p)}>
                      à¤µà¤¿à¤µà¤°à¤£ à¤¦à¥‡à¤–à¥‡à¤‚ <ChevronRight size={16}/>
                    </button>
                  </div>
                  <div className="deposit">à¤à¤¡à¤µà¤¾à¤‚à¤¸ à¤°à¤¾à¤¶à¤¿: â‚¹{p.deposit.toLocaleString("en-IN")}</div>
                </div>
              </article>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="no-results">
              <Search size={38}/>
              <h3>à¤•à¥‹à¤ˆ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤¨à¤¹à¥€à¤‚ à¤®à¤¿à¤²à¥€</h3>
              <p>à¤•à¥ƒà¤ªà¤¯à¤¾ à¤²à¥‹à¤•à¥‡à¤¶à¤¨ à¤¯à¤¾ à¤«à¤¿à¤²à¥à¤Ÿà¤° à¤¬à¤¦à¤²à¤•à¤° à¤«à¤¿à¤° à¤–à¥‹à¤œà¥‡à¤‚à¥¤</p>
              <button onClick={() => {
                setKeyword(""); setCategory("à¤¸à¤­à¥€"); setMinRent("0"); setMaxRent("à¤¸à¤­à¥€");
              }}>à¤¸à¤­à¥€ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤¦à¥‡à¤–à¥‡à¤‚</button>
            </div>
          )}
        </div>
      </section>

      {/* Owner CTA */}
      <section className="owner-section" id="owners">
        <div className="wide-container owner-banner">
          <div className="owner-text">
            <span className="section-kicker">FOR PROPERTY OWNERS</span>
            <h2>à¤†à¤ªà¤•à¥€ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤–à¤¾à¤²à¥€ à¤¹à¥ˆ?</h2>
            <p>à¤…à¤ªà¤¨à¥‡ à¤•à¤®à¤°à¥‡, à¤®à¤•à¤¾à¤¨ à¤¯à¤¾ à¤¦à¥à¤•à¤¾à¤¨ à¤•à¥‹ Arya Rent House à¤ªà¤° à¤²à¤¿à¤¸à¥à¤Ÿ à¤•à¤°à¥‡à¤‚ à¤”à¤° à¤¨à¤ à¤•à¤¿à¤°à¤¾à¤¯à¥‡à¤¦à¤¾à¤°à¥‹à¤‚ à¤¤à¤• à¤ªà¤¹à¥à¤à¤šà¥‡à¤‚à¥¤</p>
            <button onClick={() => window.location.href = "/login"}>
              <Plus size={18}/> à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤²à¤¿à¤¸à¥à¤Ÿ à¤•à¤°à¥‡à¤‚
            </button>
          </div>
          <div className="owner-graphic">
            <Building2 size={110}/>
            <span>YOUR SPACE. OUR PLATFORM.</span>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="benefit-section" id="about">
        <div className="wide-container">
          <div className="section-head centered">
            <div>
              <span className="section-kicker">WHY ARYA RENT HOUSE</span>
              <h2>à¤•à¤¿à¤°à¤¾à¤¯à¥‡ à¤•à¥€ à¤¤à¤²à¤¾à¤¶ à¤…à¤¬ à¤†à¤¸à¤¾à¤¨</h2>
              <p>à¤®à¤¾à¤²à¤¿à¤• à¤”à¤° à¤•à¤¿à¤°à¤¾à¤¯à¥‡à¤¦à¤¾à¤° à¤•à¥‹ à¤à¤• à¤¹à¥€ à¤ªà¥à¤²à¥‡à¤Ÿà¤«à¥‰à¤°à¥à¤® à¤ªà¤° à¤œà¥‹à¤¡à¤¼à¤¨à¥‡ à¤•à¤¾ à¤ªà¥à¤°à¤¯à¤¾à¤¸à¥¤</p>
            </div>
          </div>
          <div className="benefit-grid">
            <div><ShieldCheck/><h3>à¤¬à¥‡à¤¹à¤¤à¤° à¤œà¤¾à¤¨à¤•à¤¾à¤°à¥€</h3><p>à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤•à¥€ à¤œà¤¾à¤¨à¤•à¤¾à¤°à¥€ à¤”à¤° à¤¸à¤¤à¥à¤¯à¤¾à¤ªà¤¨ à¤•à¥€ à¤µà¥à¤¯à¤µà¤¸à¥à¤¥à¤¾à¥¤</p></div>
            <div><Search/><h3>à¤†à¤¸à¤¾à¤¨ à¤–à¥‹à¤œ</h3><p>à¤²à¥‹à¤•à¥‡à¤¶à¤¨ à¤”à¤° à¤¬à¤œà¤Ÿ à¤•à¥‡ à¤…à¤¨à¥à¤¸à¤¾à¤° à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤–à¥‹à¤œà¥‡à¤‚à¥¤</p></div>
            <div><Phone/><h3>à¤¸à¥€à¤§à¤¾ à¤¸à¤‚à¤ªà¤°à¥à¤•</h3><p>à¤®à¤¾à¤²à¤¿à¤• à¤¯à¤¾ à¤…à¤§à¤¿à¤•à¥ƒà¤¤ à¤à¤œà¥‡à¤‚à¤Ÿ à¤¸à¥‡ à¤¸à¤‚à¤ªà¤°à¥à¤• à¤•à¤°à¥‡à¤‚à¥¤</p></div>
            <div><Heart/><h3>à¤ªà¤¸à¤‚à¤¦à¥€à¤¦à¤¾ à¤²à¤¿à¤¸à¥à¤Ÿà¤¿à¤‚à¤—</h3><p>à¤…à¤ªà¤¨à¥€ à¤ªà¤¸à¤‚à¤¦ à¤•à¥€ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤¸à¥‡à¤µ à¤•à¤°à¥‡à¤‚à¥¤</p></div>
          </div>
        </div>
      </section>

      {/* Login info */}
      <section className="login-section" id="login-info">
        <div className="wide-container login-banner">
          <div>
            <span className="section-kicker">JOIN ARYA RENT HOUSE</span>
            <h2>à¤†à¤œ à¤¹à¥€ à¤œà¥à¤¡à¤¼à¥‡à¤‚ à¤¹à¤®à¤¾à¤°à¥‡ à¤ªà¥à¤²à¥‡à¤Ÿà¤«à¥‰à¤°à¥à¤® à¤¸à¥‡</h2>
            <p>à¤®à¤•à¤¾à¤¨ à¤®à¤¾à¤²à¤¿à¤•, à¤•à¤¿à¤°à¤¾à¤¯à¥‡à¤¦à¤¾à¤° à¤”à¤° à¤à¤œà¥‡à¤‚à¤Ÿ à¤•à¥‡ à¤²à¤¿à¤ à¤…à¤²à¤— à¤¸à¥à¤µà¤¿à¤§à¤¾à¤à¤à¥¤</p>
          </div>
          <div className="login-roles">
            <span>à¤®à¤•à¤¾à¤¨ à¤®à¤¾à¤²à¤¿à¤•</span>
            <span>à¤•à¤¿à¤°à¤¾à¤¯à¥‡à¤¦à¤¾à¤°</span>
            <span>à¤à¤œà¥‡à¤‚à¤Ÿ</span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="main-footer">
        <div className="wide-container footer-grid">
          <div>
            <a className="logo footer-logo" href="#home">
              <div className="logo-symbol"><Home size={25}/></div>
              <div className="logo-copy">
                <strong>ARYA <span>RENT HOUSE</span></strong>
                <small>FIND YOUR PERFECT SPACE</small>
              </div>
            </a>
            <p className="footer-description">à¤•à¤¿à¤°à¤¾à¤¯à¥‡ à¤•à¤¾ à¤•à¤®à¤°à¤¾, à¤®à¤•à¤¾à¤¨, à¤¦à¥à¤•à¤¾à¤¨ à¤”à¤° à¤‘à¤«à¤¿à¤¸ à¤–à¥‹à¤œà¤¨à¥‡ à¤•à¤¾ à¤†à¤ªà¤•à¤¾ à¤…à¤ªà¤¨à¤¾ à¤ªà¥à¤²à¥‡à¤Ÿà¤«à¥‰à¤°à¥à¤®à¥¤</p>
          </div>
          <div>
            <h3>Quick Links</h3>
            <a href="#home">à¤¹à¥‹à¤®</a>
            <a href="#categories">à¤•à¥ˆà¤Ÿà¥‡à¤—à¤°à¥€</a>
            <a href="#properties">à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤–à¥‹à¤œà¥‡à¤‚</a>
          </div>
          <div>
            <h3>à¤¹à¤®à¤¸à¥‡ à¤œà¥à¤¡à¤¼à¥‡à¤‚</h3>
            <a href="#owners">à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤²à¤¿à¤¸à¥à¤Ÿ à¤•à¤°à¥‡à¤‚</a>
            <a href="#login-info">à¤²à¥‰à¤—à¤¿à¤¨ / à¤°à¤œà¤¿à¤¸à¥à¤Ÿà¥à¤°à¥‡à¤¶à¤¨</a>
            <p>à¤†à¤°à¥‹à¤¨, à¤œà¤¿à¤²à¤¾ à¤—à¥à¤¨à¤¾, à¤®à¤§à¥à¤¯ à¤ªà¥à¤°à¤¦à¥‡à¤¶</p>
          </div>
        </div>
        <div className="footer-bottom">
          Â© 2026 Arya Rent House. All Rights Reserved.
        </div>
      </footer>
            {selectedProperty && (
        <div className="property-modal-overlay" onClick={() => setSelectedProperty(null)}>
          <div className="property-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="property-modal-close"
              onClick={() => setSelectedProperty(null)}
            >
              Ã—
            </button>

            <div className="property-modal-gallery">
              {(selectedProperty.images?.length
                ? selectedProperty.images
                : [selectedProperty.image]
              ).map((src, i) => (
                <img key={i} src={src} alt={selectedProperty.title} onClick={() => { setSelectedPhotoIndex(i); setShowPhotoViewer(true); }} />
              ))}
            </div>

            <div className="property-modal-content">
              <h2>{selectedProperty.title}</h2>
              <p>{selectedProperty.location}</p>
              <h3>â‚¹{selectedProperty.rent?.toLocaleString("en-IN")} / à¤®à¤¹à¥€à¤¨à¤¾</h3>
              <p>à¤à¤¡à¤µà¤¾à¤‚à¤¸: â‚¹{selectedProperty.deposit?.toLocaleString("en-IN")}</p>
              <p>à¤•à¥à¤·à¥‡à¤¤à¥à¤°à¤«à¤²: {selectedProperty.area || "à¤‰à¤ªà¤²à¤¬à¥à¤§ à¤¨à¤¹à¥€à¤‚"}</p>
              <p>{selectedProperty.description || "à¤…à¤¤à¤¿à¤°à¤¿à¤•à¥à¤¤ à¤µà¤¿à¤µà¤°à¤£ à¤‰à¤ªà¤²à¤¬à¥à¤§ à¤¨à¤¹à¥€à¤‚ à¤¹à¥ˆà¥¤"}</p>

              {selectedProperty.phone && (
                <div className="property-modal-actions">
                  <a href={`tel:${selectedProperty.phone}`}>
                    <Phone size={18} /> à¤•à¥‰à¤² à¤•à¤°à¥‡à¤‚
                  </a>
                  <a
                    href={`https://wa.me/91${String(selectedProperty.phone).replace(/\D/g, "").slice(-10)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    WhatsApp à¤ªà¤° à¤¸à¤‚à¤ªà¤°à¥à¤• à¤•à¤°à¥‡à¤‚
                  </a>
                </div>
              )}
              <div className="visit-booking" style={{marginTop:"22px",padding:"18px",border:"1px solid #dce5ed",borderRadius:"12px"}}>
                <h3>{"\u092E\u0915\u093E\u0928 \u0926\u0947\u0916\u0928\u0947 \u0915\u0940 \u0935\u093F\u091C\u093C\u093F\u091F \u092C\u0941\u0915 \u0915\u0930\u0947\u0902"}</h3>
                <input type="text" placeholder={"\u0906\u092A\u0915\u093E \u0928\u093E\u092E"} value={visitName} onChange={e => setVisitName(e.target.value)} style={{width:"100%",padding:"11px",marginBottom:"10px",boxSizing:"border-box"}} />
                <input type="tel" placeholder={"\u0906\u092A\u0915\u093E \u092E\u094B\u092C\u093E\u0907\u0932 \u0928\u0902\u092C\u0930"} value={visitPhone} onChange={e => setVisitPhone(e.target.value)} style={{width:"100%",padding:"11px",marginBottom:"10px",boxSizing:"border-box"}} />
                <label>{"\u0935\u093F\u091C\u093C\u093F\u091F \u0915\u0940 \u0924\u093E\u0930\u0940\u0916"}</label>
                <input type="date" value={visitDate} onChange={e => setVisitDate(e.target.value)} style={{width:"100%",padding:"11px",marginBottom:"10px",boxSizing:"border-box"}} />
                <label>{"\u0935\u093F\u091C\u093C\u093F\u091F \u0915\u093E \u0938\u092E\u092F"}</label>
                <select value={visitTime} onChange={e => setVisitTime(e.target.value)} style={{width:"100%",padding:"11px",marginBottom:"12px",boxSizing:"border-box"}}>
                  <option value="">{"\u0938\u092E\u092F \u091A\u0941\u0928\u0947\u0902"}</option>
                  <option value="morning">{"\u0938\u0941\u092C\u0939"}</option>
                  <option value="afternoon">{"\u0926\u094B\u092A\u0939\u0930"}</option>
                  <option value="evening">{"\u0936\u093E\u092E"}</option>
                </select>
                <button type="button" onClick={async () => {
                  const customerPhone = visitPhone.replace(/\D/g, "").slice(-10);
                  if (!visitName.trim() || !/^\d{10}$/.test(customerPhone) || !visitDate || !visitTime) { alert("\u0915\u0943\u092A\u092F\u093E \u0938\u092D\u0940 \u091C\u093E\u0928\u0915\u093E\u0930\u0940 \u0938\u0939\u0940 \u092D\u0930\u0947\u0902\u0964"); return; }
                  if (visitDate < new Date().toLocaleDateString("en-CA")) { alert("\u092A\u093F\u091B\u0932\u0940 \u0924\u093E\u0930\u0940\u0916 \u091A\u0941\u0928\u0928\u093E \u0938\u0902\u092D\u0935 \u0928\u0939\u0940\u0902 \u0939\u0948\u0964"); return; }
                  const ownerPhone = String(selectedProperty.phone || "").replace(/\D/g, "").slice(-10);
                  if (!/^\d{10}$/.test(ownerPhone)) { alert("\u092E\u0915\u093E\u0928 \u092E\u093E\u0932\u093F\u0915 \u0915\u093E \u0938\u0939\u0940 \u092E\u094B\u092C\u093E\u0907\u0932 \u0928\u0902\u092C\u0930 \u0909\u092A\u0932\u092C\u094D\u0927 \u0928\u0939\u0940\u0902 \u0939\u0948\u0964"); return; }
                  const whatsappWindow = window.open("about:blank", "_blank");
                  const propertyId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(selectedProperty.id)) ? selectedProperty.id : null;
                  const bookingId = crypto.randomUUID();
                  const { error } = await supabase.from("property_visits").insert({
                    id: bookingId,
                    property_id: propertyId,
                    property_title: selectedProperty.title,
                    customer_name: visitName.trim(),
                    customer_phone: customerPhone,
                    visit_date: visitDate,
                    visit_time: visitTime
                  });
                  if (error) { if (whatsappWindow) whatsappWindow.close(); console.error(error); alert("Booking save failed: " + error.message); return; }
                  const timeLabel = { morning: "\u0938\u0941\u092C\u0939", afternoon: "\u0926\u094B\u092A\u0939\u0930", evening: "\u0936\u093E\u092E" }[visitTime] || visitTime;
                  const message = `\u0928\u092E\u0938\u094D\u0924\u0947, \u092E\u0948\u0902 ${visitName} \u0939\u0942\u0901\u0964 ${selectedProperty.title} \u0926\u0947\u0916\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0935\u093F\u091C\u093C\u093F\u091F \u092C\u0941\u0915 \u0915\u0930\u0928\u093E \u091A\u093E\u0939\u0924\u093E/\u091A\u093E\u0939\u0924\u0940 \u0939\u0942\u0901\u0964 \u092E\u0947\u0930\u093E \u092E\u094B\u092C\u093E\u0907\u0932: ${customerPhone}, \u0924\u093E\u0930\u0940\u0916: ${visitDate}, \u0938\u092E\u092F: ${timeLabel}\u0964 Booking ID: ${bookingId}`;
                  if (whatsappWindow) whatsappWindow.location.href = `https://wa.me/91${ownerPhone}?text=${encodeURIComponent(message)}`;
                  alert("à¤¬à¥à¤•à¤¿à¤‚à¤— à¤¸à¤«à¤²à¤¤à¤¾à¤ªà¥‚à¤°à¥à¤µà¤• à¤¸à¥‡à¤µ à¤¹à¥‹ à¤—à¤ˆà¥¤ à¤†à¤ªà¤•à¥€ Booking ID: " + bookingId);
                }} style={{width:"100%",padding:"13px",background:"#087443",color:"#fff",border:"none",borderRadius:"8px",fontWeight:"700",cursor:"pointer"}}>{"WhatsApp \u092A\u0930 \u0935\u093F\u091C\u093C\u093F\u091F \u0930\u093F\u0915\u094D\u0935\u0947\u0938\u094D\u091F \u092D\u0947\u091C\u0947\u0902"}</button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showPhotoViewer && selectedProperty && (
        <div className="photo-viewer-overlay" onClick={() => setShowPhotoViewer(false)}>
          <button className="photo-viewer-close" onClick={() => setShowPhotoViewer(false)}>Ã—</button>
          <button className="photo-viewer-prev" onClick={(e) => { e.stopPropagation(); setSelectedPhotoIndex(i => (i - 1 + (selectedProperty.images?.length || 1)) % (selectedProperty.images?.length || 1)); }}>â®</button>
          <img
            className="photo-viewer-image"
            src={(selectedProperty.images?.length ? selectedProperty.images : [selectedProperty.image])[selectedPhotoIndex]}
            onClick={(e) => e.stopPropagation()}
            alt="Property photo"
          />
          <button className="photo-viewer-next" onClick={(e) => { e.stopPropagation(); setSelectedPhotoIndex(i => (i + 1) % (selectedProperty.images?.length || 1)); }}>â¯</button>
          <div className="photo-viewer-count">{selectedPhotoIndex + 1} / {selectedProperty.images?.length || 1}</div>
        </div>
      )}
    </main>
  );
}

export default App;



