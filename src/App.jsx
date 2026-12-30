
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
    id: 1, type: "मकान", title: "प्रीमियम 2 BHK फैमिली मकान",
    location: "सरस्वती कॉलोनी, आरोन",
    rent: 6500, deposit: 10000, area: "900 वर्गफुट",
    beds: "2 BHK",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1000",
    tag: "लोकप्रिय"
  },
  {
    id: 2, type: "कमरा", title: "सुंदर फर्निश्ड रूम",
    location: "बस स्टैंड के पास, आरोन",
    rent: 2500, deposit: 3000, area: "250 वर्गफुट",
    beds: "1 कमरा",
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1000",
    tag: "नया"
  },
  {
    id: 3, type: "दुकान", title: "मुख्य बाजार में शानदार दुकान",
    location: "मुख्य बाजार, आरोन",
    rent: 5000, deposit: 10000, area: "200 वर्गफुट",
    beds: "व्यावसायिक",
    image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000",
    tag: "बाजार"
  },
  {
    id: 4, type: "ऑफिस", title: "आधुनिक ऑफिस स्पेस",
    location: "गुना रोड, आरोन",
    rent: 7000, deposit: 12000, area: "400 वर्गफुट",
    beds: "ऑफिस",
    image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1000",
    tag: "नया"
  },
  {
    id: 5, type: "मकान", title: "खुला और सुंदर परिवारिक मकान",
    location: "आरोन, जिला गुना",
    rent: 8000, deposit: 15000, area: "1100 वर्गफुट",
    beds: "2 BHK",
    image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1000",
    tag: "लोकप्रिय"
  },
  {
    id: 6, type: "कमरा", title: "विद्यार्थियों के लिए कमरा",
    location: "कॉलेज के पास, आरोन",
    rent: 1500, deposit: 2000, area: "180 वर्गफुट",
    beds: "1 कमरा",
    image: "https://images.unsplash.com/photo-1631679706909-1844bbd07221?w=1000",
    tag: "बजट"
  }
];

const categories = [
  { name: "सभी", icon: Home, desc: "सभी प्रॉपर्टी" },
  { name: "कमरा", icon: BedDouble, desc: "सिंगल रूम और PG" },
  { name: "मकान", icon: Building2, desc: "परिवार के लिए मकान" },
  { name: "दुकान", icon: Store, desc: "व्यावसायिक दुकान" },
  { name: "ऑफिस", icon: Building, desc: "ऑफिस और गोदाम" }
];

function App() {
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [showPhotoViewer, setShowPhotoViewer] = useState(false);
  const [visitName, setVisitName] = useState('');
  const [visitPhone, setVisitPhone] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [visitTime, setVisitTime] = useState('');
  const [loadingProperties, setLoadingProperties] = useState(true);
  useEffect(() => {
    const loadProperties = async () => {
      const { data, error } = await supabase.from("public_properties").select("*").eq("status", "available").order("created_at", { ascending: false });
      if (error) { console.error("Property load error:", error); }
      else { setProperties((data || []).map(p => ({ id: p.id, owner_id: p.owner_id, type: ({ house: "\u092e\u0915\u093e\u0928", room: "\u0915\u092e\u0930\u093e", shop: "\u0926\u0941\u0915\u093e\u0928", office: "\u0911\u092b\u093f\u0938" })[p.property_type] || p.property_type, title: p.title, location: [p.address, p.city === "Aron" ? "\u0906\u0930\u094b\u0928" : p.city, p.district === "Guna" ? "\u0917\u0941\u0928\u093e" : p.district].filter(Boolean).join(", "), listing_type: p.listing_type || "rent", sale_price: p.sale_price, rent: Number(p.rent || 0), deposit: Number(p.deposit || 0), area: p.area || "",
    images: p.images || [], image: p.images?.[0] || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1000", tag: "\u0909\u092a\u0932\u092c\u094d\u0927", description: p.description }))); }
      setLoadingProperties(false);
    };
    loadProperties();
  }, []);
  const [category, setCategory] = useState("सभी");
  const [location, setLocation] = useState("");
  const [keyword, setKeyword] = useState("");
  const [minRent, setMinRent] = useState("0");
  const [maxRent, setMaxRent] = useState("सभी");
  const [favorites, setFavorites] = useState([]);
  const [mobileMenu, setMobileMenu] = useState(false);

  const filtered = properties.filter(p => {
    const typeMatch = category === "सभी" || p.type === category;
    const searchText = `${p.title} ${p.location} ${p.type}`.toLowerCase();
    const keywordMatch = searchText.includes(keyword.toLowerCase());
    const locationMatch = !location.trim() ||
      p.location.toLowerCase().includes(location.toLowerCase());
    const minRentMatch = p.rent >= Number(minRent || 0);
    const rentMatch = minRentMatch && (maxRent === "सभी" || p.rent <= Number(maxRent));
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

  async function submitBuyInquiry() {
    const customerPhone = visitPhone.replace(/\D/g, "").slice(-10);
    if (!visitName.trim() || !/^\d{10}$/.test(customerPhone)) { alert("Please enter your name and valid 10-digit mobile number."); return; }
    if (!selectedProperty?.id || !selectedProperty?.owner_id) { alert("Property information is incomplete."); return; }
    const { error } = await supabase.from("property_inquiries").insert({
      property_id: selectedProperty.id,
      owner_id: selectedProperty.owner_id,
      customer_id: null,
      customer_name: visitName.trim(),
      customer_phone: customerPhone,
      message: inquiryMessage.trim() || ("Interested in buying " + selectedProperty.title),
      inquiry_status: "pending"
    });
    if (error) { alert("Inquiry failed: " + error.message); return; }
    alert("Your buying inquiry has been submitted successfully!");
    setVisitName(""); setVisitPhone(""); setInquiryMessage("");
  }

  return (
    <main className="site">

      {/* Top bar */}
      <div className="topbar">
        <div className="wide-container topbar-inner">
          <span><MapPin size={14}/> आरोन, जिला गुना, मध्य प्रदेश</span>
          <span>आपकी प्रॉपर्टी, आपकी पसंद, आपका शहर!</span>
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
            <a href="#home" onClick={() => setMobileMenu(false)}>होम</a>
            <a href="#categories" onClick={() => setMobileMenu(false)}>कैटेगरी</a>
            <a href="#properties" onClick={() => setMobileMenu(false)}>प्रॉपर्टी</a>
            <a href="#owners" onClick={() => setMobileMenu(false)}>मालिकों के लिए</a>
            <a href="#about" onClick={() => setMobileMenu(false)}>हमारे बारे में</a>
            <a href="/booking-status" onClick={() => setMobileMenu(false)}>Booking Status</a>
                      <a href="/login" className="mobile-action-login" onClick={() => setMobileMenu(false)}>लॉगिन / रजिस्ट्रेशन</a>
            <a href="#owners" className="mobile-action-add" onClick={() => setMobileMenu(false)}>＋ प्रॉपर्टी जोड़ें</a></nav>

          <div className="nav-buttons">
            <button className="nav-login" onClick={() => window.location.href = "/login"}>
              लॉगिन
            </button>
            <button className="nav-add" onClick={() => scrollTo("owners")}>
              <Plus size={17}/> प्रॉपर्टी जोड़ें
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
              आपका नया घर,
              <br/>
              <span>आपकी नई शुरुआत।</span>
            </h1>
            <p>
              कमरा, मकान, दुकान या ऑफिस — अब किराये की तलाश
              होगी आसान। अपने शहर में सही जगह खोजें।
            </p>

            <div className="hero-trust">
              <span><ShieldCheck/> बेहतर जानकारी</span>
              <span><KeyRound/> आसान संपर्क</span>
            </div>
          </div>

          <div className="search-panel">
            <div className="search-title">
              <div>
                <small>अपनी पसंद की जगह खोजें</small>
                <h2>प्रॉपर्टी सर्च करें</h2>
              </div>
              <Search size={25}/>
            </div>

            <div className="search-inputs">
              <label className="search-control">
                <span><MapPin size={17}/> शहर या लोकेशन</span>
                <input value={location}
                  onChange={e => setLocation(e.target.value)}
                  placeholder="आरोन, गुना..."/>
              </label>

              <label className="search-control">
                <span><Home size={17}/> क्या चाहिए?</span>
                <select value={category} onChange={e => setCategory(e.target.value)}>
                  {categories.map(c => <option key={c.name}>{c.name}</option>)}
                </select>
              </label>

              <label className="search-control">
                <span>अधिकतम किराया</span>
                <select value={maxRent} onChange={e => setMaxRent(e.target.value)}>
                  <option value="सभी">कोई भी बजट</option>
                  <option value="2000">₹2,000 तक</option>
                  <option value="5000">₹5,000 तक</option>
                  <option value="10000">₹10,000 तक</option>
                  <option value="20000">₹20,000 तक</option>
                </select>
              </label>
            </div>

            <button className="hero-search-btn" onClick={() => scrollTo("properties")}>
              <Search size={20}/> प्रॉपर्टी खोजें
            </button>
            <div className="search-note">अपनी जरूरत के अनुसार सही प्रॉपर्टी चुनें।</div>
          </div>
        </div>
        <div className="hero-bottom">
          <div className="wide-container hero-bottom-inner">
            <span>घर हो या दुकान, तलाश यहीं पूरी होगी।</span>
            <span>ARON • GUNA • MADHYA PRADESH</span>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section-block" id="categories">
        <div className="wide-container">
          <div className="section-head">
            <div>
              <span className="section-kicker">EXPLORE CATEGORIES</span>
              <h2>आप क्या किराये पर ढूँढ रहे हैं?</h2>
              <p>अपनी जरूरत के अनुसार कैटेगरी चुनें।</p>
            </div>
            <button className="text-link" onClick={() => {
              setCategory("सभी"); scrollTo("properties");
            }}>सभी प्रॉपर्टी <ArrowRight size={17}/></button>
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
                  <strong>{c.name === "सभी" ? "सभी प्रॉपर्टी" : c.name}</strong>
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
              <h2>आपके शहर की प्रॉपर्टी</h2>
              <p>अपनी पसंद की जगह खोजें और जानकारी देखें।</p>
            </div>
            <span className="result-count">{filtered.length} प्रॉपर्टी मिलीं</span>
          </div>

          <div className="filter-bar">
            <input placeholder="नाम या कॉलोनी से खोजें..."
              value={keyword} onChange={e => setKeyword(e.target.value)}/>
            <select value={category} onChange={e => setCategory(e.target.value)}>
              {categories.map(c => <option key={c.name}>{c.name}</option>)}
            </select>
                        <select value={minRent} onChange={e => setMinRent(e.target.value)}>
              <option value="0">न्यूनतम किराया</option>
              <option value="1000">1,000 से</option>
              <option value="2000">2,000 से</option>
              <option value="5000">5,000 से</option>
            </select>
            <select value={maxRent} onChange={e => setMaxRent(e.target.value)}>
              <option value="सभी">अधिकतम किराया</option>
              <option value="2000">2,000 तक</option>
              <option value="5000">5,000 तक</option>
              <option value="10000">10,000 तक</option>
              <option value="15000">15,000 तक</option>
              <option value="20000">20,000 तक</option>
            </select><button onClick={() => {
              setKeyword(""); setCategory("सभी"); setMinRent("0"); setMaxRent("सभी");
              setLocation("");
            }}>फिल्टर हटाएँ</button>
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
                      <strong>₹{p.rent.toLocaleString("en-IN")}</strong>
                      <small>/ महीना</small>
                    </div>
                    <button className="details-btn" onClick={() => setSelectedProperty(p)}>
                      विवरण देखें <ChevronRight size={16}/>
                    </button>
                  </div>
                  <div className="deposit">एडवांस राशि: ₹{p.deposit.toLocaleString("en-IN")}</div>
                </div>
              </article>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="no-results">
              <Search size={38}/>
              <h3>कोई प्रॉपर्टी नहीं मिली</h3>
              <p>कृपया लोकेशन या फिल्टर बदलकर फिर खोजें।</p>
              <button onClick={() => {
                setKeyword(""); setCategory("सभी"); setMinRent("0"); setMaxRent("सभी");
              }}>सभी प्रॉपर्टी देखें</button>
            </div>
          )}
        </div>
      </section>

      {/* Owner CTA */}
      <section className="owner-section" id="owners">
        <div className="wide-container owner-banner">
          <div className="owner-text">
            <span className="section-kicker">FOR PROPERTY OWNERS</span>
            <h2>आपकी प्रॉपर्टी खाली है?</h2>
            <p>अपने कमरे, मकान या दुकान को Arya Rent House पर लिस्ट करें और नए किरायेदारों तक पहुँचें।</p>
            <button onClick={() => window.location.href = "/login"}>
              <Plus size={18}/> प्रॉपर्टी लिस्ट करें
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
              <h2>किराये की तलाश अब आसान</h2>
              <p>मालिक और किरायेदार को एक ही प्लेटफॉर्म पर जोड़ने का प्रयास।</p>
            </div>
          </div>
          <div className="benefit-grid">
            <div><ShieldCheck/><h3>बेहतर जानकारी</h3><p>प्रॉपर्टी की जानकारी और सत्यापन की व्यवस्था।</p></div>
            <div><Search/><h3>आसान खोज</h3><p>लोकेशन और बजट के अनुसार प्रॉपर्टी खोजें।</p></div>
            <div><Phone/><h3>सीधा संपर्क</h3><p>मालिक या अधिकृत एजेंट से संपर्क करें।</p></div>
            <div><Heart/><h3>पसंदीदा लिस्टिंग</h3><p>अपनी पसंद की प्रॉपर्टी सेव करें।</p></div>
          </div>
        </div>
      </section>

      {/* Login info */}
      <section className="login-section" id="login-info">
        <div className="wide-container login-banner">
          <div>
            <span className="section-kicker">JOIN ARYA RENT HOUSE</span>
            <h2>आज ही जुड़ें हमारे प्लेटफॉर्म से</h2>
            <p>मकान मालिक, किरायेदार और एजेंट के लिए अलग सुविधाएँ।</p>
          </div>
          <div className="login-roles">
            <span>मकान मालिक</span>
            <span>किरायेदार</span>
            <span>एजेंट</span>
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
            <p className="footer-description">किराये का कमरा, मकान, दुकान और ऑफिस खोजने का आपका अपना प्लेटफॉर्म।</p>
          </div>
          <div>
            <h3>Quick Links</h3>
            <a href="#home">होम</a>
            <a href="#categories">कैटेगरी</a>
            <a href="#properties">प्रॉपर्टी खोजें</a>
          </div>
          <div>
            <h3>हमसे जुड़ें</h3>
            <a href="#owners">प्रॉपर्टी लिस्ट करें</a>
            <a href="#login-info">लॉगिन / रजिस्ट्रेशन</a>
            <p>आरोन, जिला गुना, मध्य प्रदेश</p>
          </div>
        </div>
        <div className="footer-bottom">
          © 2026 Arya Rent House. All Rights Reserved.
        </div>
      </footer>
            {selectedProperty && (
        <div className="property-modal-overlay" onClick={() => setSelectedProperty(null)}>
          <div className="property-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="property-modal-close"
              onClick={() => setSelectedProperty(null)}
            >
              ×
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
              <h3>{selectedProperty.listing_type === "sale" ? "Sale Price: Rs. " + Number(selectedProperty.sale_price || 0).toLocaleString("en-IN") : "Rent: Rs. " + Number(selectedProperty.rent || 0).toLocaleString("en-IN") + " / month"}</h3>
              {selectedProperty.listing_type !== "sale" && <p>Deposit: Rs. {Number(selectedProperty.deposit || 0).toLocaleString("en-IN")}</p>}
              <p>क्षेत्रफल: {selectedProperty.area || "उपलब्ध नहीं"}</p>
              <p>{(selectedProperty.description || "अतिरिक्त विवरण उपलब्ध नहीं है।").replace(/(?:\+91[\s-]*)?\b\d[\d\s-]{8,}\d\b/g, "[मोबाइल नंबर छिपाया गया]")}</p>
              {selectedProperty.listing_type === "sale" ? (
                <div className="visit-booking" style={{marginTop:"22px",padding:"18px",border:"1px solid #dce5ed",borderRadius:"12px"}}>
                  <h3>Buy Inquiry - खरीदने की पूछताछ</h3>
                  <input type="text" placeholder="आपका नाम" value={visitName} onChange={e => setVisitName(e.target.value)} style={{width:"100%",padding:"11px",marginBottom:"10px",boxSizing:"border-box"}} />
                  <input type="tel" placeholder="मोबाइल नंबर" value={visitPhone} onChange={e => setVisitPhone(e.target.value)} style={{width:"100%",padding:"11px",marginBottom:"10px",boxSizing:"border-box"}} />
                  <textarea placeholder="संदेश (वैकल्पिक)" value={inquiryMessage} onChange={e => setInquiryMessage(e.target.value)} style={{width:"100%",padding:"11px",marginBottom:"10px",boxSizing:"border-box"}} />
                  <button type="button" onClick={submitBuyInquiry} style={{width:"100%",padding:"13px",background:"#087443",color:"#fff",border:"none",borderRadius:"8px",fontWeight:"700",cursor:"pointer"}}>Send Buy Inquiry</button>
                </div>
              ) : (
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
                  if (error) { console.error(error); const msg = String(error.message || ""); if (msg.includes("Booking limit reached")) { alert("\u0906\u092A \u0907\u0938 \u092A\u094D\u0930\u0949\u092A\u0930\u094D\u091F\u0940 \u0915\u0947 \u0932\u093F\u090F \u092A\u093F\u091B\u0932\u0947 24 \u0918\u0902\u091F\u0947 \u092E\u0947\u0902 2 \u092C\u093E\u0930 \u0935\u093F\u091C\u093C\u093F\u091F \u092C\u0941\u0915 \u0915\u0930 \u091A\u0941\u0915\u0947 \u0939\u0948\u0902\u0964 \u0915\u0943\u092A\u092F\u093E 24 \u0918\u0902\u091F\u0947 \u092C\u093E\u0926 \u092A\u0941\u0928\u0903 \u092A\u094D\u0930\u092F\u093E\u0938 \u0915\u0930\u0947\u0902\u0964"); } else { alert("Booking save failed: " + msg); } return; }
                  const timeLabel = { morning: "\u0938\u0941\u092C\u0939", afternoon: "\u0926\u094B\u092A\u0939\u0930", evening: "\u0936\u093E\u092E" }[visitTime] || visitTime;
                  const message = `\u0928\u092E\u0938\u094D\u0924\u0947, \u092E\u0948\u0902 ${visitName} \u0939\u0942\u0901\u0964 ${selectedProperty.title} \u0926\u0947\u0916\u0928\u0947 \u0915\u0947 \u0932\u093F\u090F \u0935\u093F\u091C\u093C\u093F\u091F \u092C\u0941\u0915 \u0915\u0930\u0928\u093E \u091A\u093E\u0939\u0924\u093E/\u091A\u093E\u0939\u0924\u0940 \u0939\u0942\u0901\u0964 \u092E\u0947\u0930\u093E \u092E\u094B\u092C\u093E\u0907\u0932: ${customerPhone}, \u0924\u093E\u0930\u0940\u0916: ${visitDate}, \u0938\u092E\u092F: ${timeLabel}\u0964 Booking ID: ${bookingId}`;
                  const contactResult = await supabase.from("property_contact_requests").insert({ property_id: propertyId, owner_id: selectedProperty.owner_id, customer_name: visitName.trim(), customer_phone: customerPhone, message: message });
                  if (contactResult.error) { console.error(contactResult.error); alert("Booking saved, but contact request failed: " + contactResult.error.message); return; }
                  alert("बुकिंग सफलतापूर्वक सेव हो गई। आपकी Booking ID: " + bookingId);
                }} style={{width:"100%",padding:"13px",background:"#087443",color:"#fff",border:"none",borderRadius:"8px",fontWeight:"700",cursor:"pointer"}}>{"\u0935\u093F\u091C\u093C\u093F\u091F \u092C\u0941\u0915\u093F\u0902\u0917 \u0915\u0930\u0947\u0902"}</button>
              </div>
              )}
            </div>
          </div>
        </div>
      )}
      {showPhotoViewer && selectedProperty && (
        <div className="photo-viewer-overlay" onClick={() => setShowPhotoViewer(false)}>
          <button className="photo-viewer-close" onClick={() => setShowPhotoViewer(false)}>×</button>
          <button className="photo-viewer-prev" onClick={(e) => { e.stopPropagation(); setSelectedPhotoIndex(i => (i - 1 + (selectedProperty.images?.length || 1)) % (selectedProperty.images?.length || 1)); }}>❮</button>
          <img
            className="photo-viewer-image"
            src={(selectedProperty.images?.length ? selectedProperty.images : [selectedProperty.image])[selectedPhotoIndex]}
            onClick={(e) => e.stopPropagation()}
            alt="Property photo"
          />
          <button className="photo-viewer-next" onClick={(e) => { e.stopPropagation(); setSelectedPhotoIndex(i => (i + 1) % (selectedProperty.images?.length || 1)); }}>❯</button>
          <div className="photo-viewer-count">{selectedPhotoIndex + 1} / {selectedProperty.images?.length || 1}</div>
        </div>
      )}
    </main>
  );
}

export default App;

