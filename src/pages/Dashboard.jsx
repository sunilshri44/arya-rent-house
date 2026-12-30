import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import OwnerDashboard from "./OwnerDashboard";
import { useNavigate } from "react-router-dom";
import {
  Home, LogOut, UserCircle, Search, MapPin, Heart,
  Building2, BedDouble, Store, BriefcaseBusiness,
  Languages, Phone, RefreshCw, KeyRound, Trees, Warehouse
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lang, setLang] = useState("hi");
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("Aron");
  const [type, setType] = useState("all");
  const [listingType, setListingType] = useState("rent");
  const [maxRent, setMaxRent] = useState("");
  const [maxSalePrice, setMaxSalePrice] = useState("");
  const [favorites, setFavorites] = useState([]);
  const [inquirySavingId, setInquirySavingId] = useState(null);
  const [inquiryNotice, setInquiryNotice] = useState("");

  const hi = lang === "hi";

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("arya-rent-favorites") || "[]");
    setFavorites(saved);
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;

      if (!authData.user) {
        navigate("/login");
        return;
      }

      setUser(authData.user);

      const { data: p, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authData.user.id)
        .maybeSingle();

      if (profileError) throw profileError;
      setProfile(p);

      if (p?.role === "admin") {
        navigate("/admin", { replace: true });
        return;
      }

      const { data: list, error: propertyError } = await supabase
        .from("public_properties")
        .select("*")
        .eq("status", "available")
        .eq("is_verified", true)
        .order("created_at", { ascending: false });

      if (propertyError) throw propertyError;
      setProperties(list || []);
    } catch (err) {
      setError(err.message || "जानकारी लोड नहीं हो सकी।");
    } finally {
      setLoading(false);
    }
  }

  async function submitBuyInquiry(property) {
    if (!user?.id) return;
    if (!profile?.phone) {
      setInquiryNotice("Please add your mobile number in your profile first.");
      return;
    }
    setInquirySavingId(property.id);
    setInquiryNotice("");
    const { error } = await supabase.from("property_inquiries").insert({
      property_id: property.id,
      owner_id: property.owner_id,
      customer_id: user.id,
      customer_name: profile.full_name || user.email?.split("@")[0] || "Customer",
      customer_phone: profile.phone,
      message: "Interested in buying " + property.title + " in " + property.city
    });
    if (error) setInquiryNotice("Inquiry failed: " + error.message);
    else setInquiryNotice("Your buying inquiry has been submitted successfully.");
    setInquirySavingId(null);
  }
  async function submitContactRequest(property) {
    if (!user?.id || !profile?.phone) { setInquiryNotice("Please add your mobile number in your profile first."); return; }
    setInquirySavingId(property.id); setInquiryNotice("");
    const { error } = await supabase.from("property_contact_requests").insert({ property_id: property.id, owner_id: property.owner_id, customer_id: user.id, customer_name: profile.full_name || "Customer", customer_phone: profile.phone, message: "Interested in " + property.title + " in " + property.city });
    setInquiryNotice(error ? "Contact request failed: " + error.message : "Your contact request has been sent to the owner.");
    setInquirySavingId(null);
  }
  async function logout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  function toggleFavorite(id) {
    const updated = favorites.includes(id)
      ? favorites.filter(x => x !== id)
      : [...favorites, id];

    setFavorites(updated);
    localStorage.setItem("arya-rent-favorites", JSON.stringify(updated));
  }

  const filtered = useMemo(() => {
    return properties.filter(p => {
      const term = search.toLowerCase();
      const matchesSearch =
        !term ||
        [p.title, p.address, p.city, p.description, p.area]
          .some(v => String(v || "").toLowerCase().includes(term));

      const matchesCity =
        !city || [p.city, p.district].some(v =>
          String(v || "").toLowerCase().includes(city.toLowerCase())
        );

      const matchesType = type === "all" || p.property_type === type;
      const matchesListing = (p.listing_type || "rent") === listingType;
      const matchesRent = listingType !== "rent" || !maxRent || Number(p.rent) <= Number(maxRent);
      const matchesSale = listingType !== "sale" || !maxSalePrice || Number(p.sale_price) <= Number(maxSalePrice);

      return matchesSearch && matchesCity && matchesType && matchesListing && matchesRent && matchesSale;
    });
  }, [properties, search, city, type, listingType, maxRent, maxSalePrice]);

  const categories = [
    { id: "house", hi: "मकान", en: "House", Icon: Home },
    { id: "room", hi: "कमरा", en: "Room", Icon: BedDouble },
    { id: "shop", hi: "दुकान", en: "Shop", Icon: Store },
    { id: "office", hi: "ऑफिस", en: "Office", Icon: BriefcaseBusiness },
    { id: "plot", hi: "प्लॉट", en: "Plot", Icon: Building2 },
    { id: "land", hi: "कृषि भूमि", en: "Agricultural Land", Icon: Trees },
    { id: "warehouse", hi: "गोदाम", en: "Warehouse", Icon: Warehouse }
  ];

  if (loading) {
    return <div className="tenant-loading">ARYA RENT HOUSE<br/>Dashboard लोड हो रहा है...</div>;
  }

  if (profile?.role === "owner") return <OwnerDashboard />;

  return (
    <div className="tenant-page">
      <header className="tenant-header">
        <div className="tenant-brand">
          <div className="tenant-brand-icon"><Home size={25}/></div>
          <div>
            <strong>ARYA RENT HOUSE</strong>
            <small>{hi ? "आपका अपना रेंटल प्लेटफॉर्म" : "Your Rental Platform"}</small>
          </div>
        </div>

        <div className="tenant-header-actions">
          <button className="tenant-language" onClick={() => setLang(hi ? "en" : "hi")}>
            <Languages size={17}/> {hi ? "English" : "हिंदी"}
          </button>
          <button className="tenant-language" onClick={() => navigate("/change-password")}>
            <KeyRound size={17}/> {hi ? "पासवर्ड बदलें" : "Change Password"}
          </button>
          <button className="tenant-logout" onClick={logout}>
            <LogOut size={17}/> {hi ? "लॉगआउट" : "Logout"}
          </button>
        </div>
      </header>

      <section className="tenant-welcome">
        <div>
          <span className="tenant-eyebrow">{hi ? "किरायेदार डैशबोर्ड" : "TENANT DASHBOARD"}</span>
          <h1>{hi ? "नमस्ते" : "Welcome"}, {profile?.full_name || user?.email?.split("@")[0]}!</h1>
          <p>{hi ? "अपनी जरूरत के अनुसार किराये की प्रॉपर्टी खोजें।" : "Find a rental property that suits your needs."}</p>
        </div>
        <UserCircle size={54}/>
      </section>

      <main className="tenant-main">
        <section className="tenant-search-panel">
          <h2>{hi ? "अपनी पसंद की प्रॉपर्टी खोजें" : "Find Your Property"}</h2>
          <div className="tenant-listing-switch">
            <button type="button" className={listingType === "rent" ? "selected" : ""} onClick={() => {setListingType("rent"); setMaxSalePrice("");}}>Rent / किराये पर</button>
            <button type="button" className={listingType === "sale" ? "selected" : ""} onClick={() => {setListingType("sale"); setMaxRent("");}}>Buy / खरीदें</button>
          </div>
          <div className="tenant-search-grid">
            <label>
              <span><Search size={15}/> {hi ? "क्या खोज रहे हैं?" : "What are you looking for?"}</span>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder={hi ? "मकान, क्षेत्र या पता..." : "House, area or address..."}/>
            </label>
            <label>
              <span><MapPin size={15}/> {hi ? "शहर / क्षेत्र" : "City / Area"}</span>
              <input value={city} onChange={e => setCity(e.target.value)}
                placeholder={hi ? "शहर का नाम" : "City name"}/>
            </label>
            {listingType === "rent" ? (
              <label>
                <span>Maximum Monthly Rent</span>
                <input type="number" min="0" value={maxRent} onChange={e => setMaxRent(e.target.value)} placeholder="e.g. 5000"/>
              </label>
            ) : (
              <label>
                <span>Maximum Sale Price</span>
                <input type="number" min="0" value={maxSalePrice} onChange={e => setMaxSalePrice(e.target.value)} placeholder="e.g. 2500000"/>
              </label>
            )}
          </div>
        </section>

        <section className="tenant-categories">
          <div className="tenant-section-heading">
            <h2>{hi ? "प्रॉपर्टी का प्रकार" : "Property Type"}</h2>
            <button onClick={() => setType("all")}>{hi ? "सभी देखें" : "View All"}</button>
          </div>
          <div className="tenant-category-grid">
            {categories.map(({id, hi: hindi, en, Icon}) => (
              <button key={id} className={type === id ? "selected" : ""}
                onClick={() => setType(type === id ? "all" : id)}>
                <Icon size={27}/>
                <strong>{hi ? hindi : en}</strong>
              </button>
            ))}
          </div>
        </section>

        <section className="tenant-listings">
          <div className="tenant-section-heading">
            <div>
              <h2>{hi ? "उपलब्ध प्रॉपर्टी" : "Available Properties"}</h2>
              <p>{hi ? `${filtered.length} प्रॉपर्टी मिलीं` : `${filtered.length} properties found`}</p>
            </div>
            <button onClick={loadDashboard}><RefreshCw size={15}/> {hi ? "रिफ्रेश" : "Refresh"}</button>
          </div>

          {error && <div className="tenant-error">{error}</div>}

          {!error && filtered.length === 0 && (
            <div className="tenant-empty">
              <Building2 size={42}/>
              <h3>{hi ? "अभी कोई प्रॉपर्टी उपलब्ध नहीं है" : "No properties available yet"}</h3>
              <p>{hi ? "नई लिस्टिंग जुड़ने पर यहाँ दिखाई देगी।" : "New listings will appear here when available."}</p>
            </div>
          )}

          <div className="tenant-property-grid">
            {filtered.map(p => (
              <article className="tenant-property-card" key={p.id}>
                <div className="tenant-property-photo">
                  {p.images?.[0]
                    ? <img src={p.images[0]} alt={p.title}/>
                    : <div className="tenant-no-photo"><Home size={42}/><span>ARYA RENT HOUSE</span></div>}
                  <button className="tenant-favorite" onClick={() => toggleFavorite(p.id)}>
                    <Heart size={19} fill={favorites.includes(p.id) ? "#e34d65" : "none"}
                      color={favorites.includes(p.id) ? "#e34d65" : "currentColor"}/>
                  </button>
                </div>
                <div className="tenant-property-info">
                  <span className="tenant-property-type">{p.property_type} | {p.listing_type} | Sale: {String(p.sale_price)}</span>
                  <h3>{p.title}</h3>
                  <p className="tenant-location"><MapPin size={15}/> {p.address}, {p.city}</p>
                  {p.listing_type === "sale" ? (
                    <strong className="tenant-rent">Rs. {Number(p.sale_price || 0).toLocaleString("en-IN")} <small>{hi ? "कुल कीमत" : "Total Price"}</small></strong>
                  ) : (
                    <strong className="tenant-rent">Rs. {Number(p.rent || 0).toLocaleString("en-IN")} <small>/{hi ? "महीना" : "month"}</small></strong>
                  )}
                  {p.listing_type !== "sale" && <p>{hi ? "एडवांस" : "Deposit"}: Rs. {Number(p.deposit || 0).toLocaleString("en-IN")}</p>}

                  {p.listing_type === "sale" && (
                    <button className="tenant-contact" type="button" disabled={inquirySavingId === p.id} onClick={() => submitBuyInquiry(p)}>
                      {inquirySavingId === p.id ? "Submitting..." : "Submit Buy Inquiry"}
                    </button>
                  )}
                  {inquiryNotice && <p className="tenant-inquiry-notice">{inquiryNotice}</p>}
                  {p.listing_type !== "sale" && (
                    <button className="tenant-contact" type="button" disabled={inquirySavingId === p.id} onClick={() => submitContactRequest(p)}>
                      {inquirySavingId === p.id ? "Submitting..." : "Contact Owner"}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="tenant-account">
          <h2>{hi ? "मेरी जानकारी" : "My Account"}</h2>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>{hi ? "मोबाइल" : "Phone"}:</strong> {profile?.phone || (hi ? "अभी उपलब्ध नहीं" : "Not available")}</p>
          <p><strong>{hi ? "भूमिका" : "Role"}:</strong> {hi ? "किरायेदार" : "Tenant"}</p>
          <p><strong>{hi ? "पसंदीदा प्रॉपर्टी" : "Favorites"}:</strong> {favorites.length}</p>
        </section>
      </main>

      <footer className="tenant-footer">© {new Date().getFullYear()} ARYA RENT HOUSE · {hi ? "किराये की तलाश अब आसान" : "Finding Rentals Made Easy"}</footer>
    </div>
  );
}


