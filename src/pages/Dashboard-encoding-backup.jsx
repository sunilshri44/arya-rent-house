import React, { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import OwnerDashboard from "./OwnerDashboard";
import { useNavigate } from "react-router-dom";
import {
  Home, LogOut, UserCircle, Search, MapPin, Heart,
  Building2, BedDouble, Store, BriefcaseBusiness,
  Languages, Phone, RefreshCw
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
  const [maxRent, setMaxRent] = useState("");
  const [favorites, setFavorites] = useState([]);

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
        .from("properties")
        .select("*")
        .eq("status", "available")
        .eq("is_verified", true)
        .order("created_at", { ascending: false });

      if (propertyError) throw propertyError;
      setProperties(list || []);
    } catch (err) {
      setError(err.message || "à¤œà¤¾à¤¨à¤•à¤¾à¤°à¥€ à¤²à¥‹à¤¡ à¤¨à¤¹à¥€à¤‚ à¤¹à¥‹ à¤¸à¤•à¥€à¥¤");
    } finally {
      setLoading(false);
    }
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
      const matchesRent = !maxRent || Number(p.rent) <= Number(maxRent);

      return matchesSearch && matchesCity && matchesType && matchesRent;
    });
  }, [properties, search, city, type, maxRent]);

  const categories = [
    { id: "house", hi: "à¤®à¤•à¤¾à¤¨", en: "House", Icon: Home },
    { id: "room", hi: "à¤•à¤®à¤°à¤¾", en: "Room", Icon: BedDouble },
    { id: "shop", hi: "à¤¦à¥à¤•à¤¾à¤¨", en: "Shop", Icon: Store },
    { id: "office", hi: "à¤‘à¤«à¤¿à¤¸", en: "Office", Icon: BriefcaseBusiness }
  ];

  if (loading) {
    return <div className="tenant-loading">ARYA RENT HOUSE<br/>Dashboard à¤²à¥‹à¤¡ à¤¹à¥‹ à¤°à¤¹à¤¾ à¤¹à¥ˆ...</div>;
  }

  if (profile?.role === "owner") return <OwnerDashboard />;

  return (
    <div className="tenant-page">
      <header className="tenant-header">
        <div className="tenant-brand">
          <div className="tenant-brand-icon"><Home size={25}/></div>
          <div>
            <strong>ARYA RENT HOUSE</strong>
            <small>{hi ? "à¤†à¤ªà¤•à¤¾ à¤…à¤ªà¤¨à¤¾ à¤°à¥‡à¤‚à¤Ÿà¤² à¤ªà¥à¤²à¥‡à¤Ÿà¤«à¥‰à¤°à¥à¤®" : "Your Rental Platform"}</small>
          </div>
        </div>

        <div className="tenant-header-actions">
          <button className="tenant-language" onClick={() => setLang(hi ? "en" : "hi")}>
            <Languages size={17}/> {hi ? "English" : "à¤¹à¤¿à¤‚à¤¦à¥€"}
          </button>
          <button className="tenant-logout" onClick={logout}>
            <LogOut size={17}/> {hi ? "à¤²à¥‰à¤—à¤†à¤‰à¤Ÿ" : "Logout"}
          </button>
        </div>
      </header>

      <section className="tenant-welcome">
        <div>
          <span className="tenant-eyebrow">{hi ? "à¤•à¤¿à¤°à¤¾à¤¯à¥‡à¤¦à¤¾à¤° à¤¡à¥ˆà¤¶à¤¬à¥‹à¤°à¥à¤¡" : "TENANT DASHBOARD"}</span>
          <h1>{hi ? "à¤¨à¤®à¤¸à¥à¤¤à¥‡" : "Welcome"}, {profile?.full_name || user?.email?.split("@")[0]}!</h1>
          <p>{hi ? "à¤…à¤ªà¤¨à¥€ à¤œà¤°à¥‚à¤°à¤¤ à¤•à¥‡ à¤…à¤¨à¥à¤¸à¤¾à¤° à¤•à¤¿à¤°à¤¾à¤¯à¥‡ à¤•à¥€ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤–à¥‹à¤œà¥‡à¤‚à¥¤" : "Find a rental property that suits your needs."}</p>
        </div>
        <UserCircle size={54}/>
      </section>

      <main className="tenant-main">
        <section className="tenant-search-panel">
          <h2>{hi ? "à¤…à¤ªà¤¨à¥€ à¤ªà¤¸à¤‚à¤¦ à¤•à¥€ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤–à¥‹à¤œà¥‡à¤‚" : "Find Your Property"}</h2>
          <div className="tenant-search-grid">
            <label>
              <span><Search size={15}/> {hi ? "à¤•à¥à¤¯à¤¾ à¤–à¥‹à¤œ à¤°à¤¹à¥‡ à¤¹à¥ˆà¤‚?" : "What are you looking for?"}</span>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder={hi ? "à¤®à¤•à¤¾à¤¨, à¤•à¥à¤·à¥‡à¤¤à¥à¤° à¤¯à¤¾ à¤ªà¤¤à¤¾..." : "House, area or address..."}/>
            </label>
            <label>
              <span><MapPin size={15}/> {hi ? "à¤¶à¤¹à¤° / à¤•à¥à¤·à¥‡à¤¤à¥à¤°" : "City / Area"}</span>
              <input value={city} onChange={e => setCity(e.target.value)}
                placeholder={hi ? "à¤¶à¤¹à¤° à¤•à¤¾ à¤¨à¤¾à¤®" : "City name"}/>
            </label>
            <label>
              <span>{hi ? "à¤…à¤§à¤¿à¤•à¤¤à¤® à¤®à¤¾à¤¸à¤¿à¤• à¤•à¤¿à¤°à¤¾à¤¯à¤¾" : "Maximum Monthly Rent"}</span>
              <input type="number" min="0" value={maxRent}
                onChange={e => setMaxRent(e.target.value)}
                placeholder={hi ? "à¤œà¥ˆà¤¸à¥‡ 5000" : "e.g. 5000"}/>
            </label>
          </div>
        </section>

        <section className="tenant-categories">
          <div className="tenant-section-heading">
            <h2>{hi ? "à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤•à¤¾ à¤ªà¥à¤°à¤•à¤¾à¤°" : "Property Type"}</h2>
            <button onClick={() => setType("all")}>{hi ? "à¤¸à¤­à¥€ à¤¦à¥‡à¤–à¥‡à¤‚" : "View All"}</button>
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
              <h2>{hi ? "à¤‰à¤ªà¤²à¤¬à¥à¤§ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€" : "Available Properties"}</h2>
              <p>{hi ? `${filtered.length} à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤®à¤¿à¤²à¥€à¤‚` : `${filtered.length} properties found`}</p>
            </div>
            <button onClick={loadDashboard}><RefreshCw size={15}/> {hi ? "à¤°à¤¿à¤«à¥à¤°à¥‡à¤¶" : "Refresh"}</button>
          </div>

          {error && <div className="tenant-error">{error}</div>}

          {!error && filtered.length === 0 && (
            <div className="tenant-empty">
              <Building2 size={42}/>
              <h3>{hi ? "à¤…à¤­à¥€ à¤•à¥‹à¤ˆ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤‰à¤ªà¤²à¤¬à¥à¤§ à¤¨à¤¹à¥€à¤‚ à¤¹à¥ˆ" : "No properties available yet"}</h3>
              <p>{hi ? "à¤¨à¤ˆ à¤²à¤¿à¤¸à¥à¤Ÿà¤¿à¤‚à¤— à¤œà¥à¤¡à¤¼à¤¨à¥‡ à¤ªà¤° à¤¯à¤¹à¤¾à¤ à¤¦à¤¿à¤–à¤¾à¤ˆ à¤¦à¥‡à¤—à¥€à¥¤" : "New listings will appear here when available."}</p>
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
                  <span className="tenant-property-type">{p.property_type}</span>
                  <h3>{p.title}</h3>
                  <p className="tenant-location"><MapPin size={15}/> {p.address}, {p.city}</p>
                  <strong className="tenant-rent">{Number(p.rent || 0).toLocaleString("en-IN")} <small>/{hi ? "à¤®à¤¹à¥€à¤¨à¤¾" : "month"}</small></strong>
                  <p>{hi ? "à¤à¤¡à¤µà¤¾à¤‚à¤¸" : "Deposit"}: {Number(p.deposit || 0).toLocaleString("en-IN")}</p>
                  {p.phone && (
                    <a className="tenant-contact" href={`https://wa.me/91${String(p.phone).replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent("à¤¨à¤®à¤¸à¥à¤¤à¥‡, à¤†à¤ªà¤•à¥€ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤•à¥‡ à¤¬à¤¾à¤°à¥‡ à¤®à¥‡à¤‚ à¤œà¤¾à¤¨à¤•à¤¾à¤°à¥€ à¤šà¤¾à¤¹à¤¿à¤à¥¤")}`} target="_blank" rel="noreferrer">
                      <Phone size={16}/> {hi ? "WhatsApp à¤¸à¤‚à¤ªà¤°à¥à¤•" : "Contact on WhatsApp"}
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="tenant-account">
          <h2>{hi ? "à¤®à¥‡à¤°à¥€ à¤œà¤¾à¤¨à¤•à¤¾à¤°à¥€" : "My Account"}</h2>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>{hi ? "à¤®à¥‹à¤¬à¤¾à¤‡à¤²" : "Phone"}:</strong> {profile?.phone || (hi ? "à¤…à¤­à¥€ à¤‰à¤ªà¤²à¤¬à¥à¤§ à¤¨à¤¹à¥€à¤‚" : "Not available")}</p>
          <p><strong>{hi ? "à¤­à¥‚à¤®à¤¿à¤•à¤¾" : "Role"}:</strong> {hi ? "à¤•à¤¿à¤°à¤¾à¤¯à¥‡à¤¦à¤¾à¤°" : "Tenant"}</p>
          <p><strong>{hi ? "à¤ªà¤¸à¤‚à¤¦à¥€à¤¦à¤¾ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€" : "Favorites"}:</strong> {favorites.length}</p>
        </section>
      </main>

      <footer className="tenant-footer">Â© {new Date().getFullYear()} ARYA RENT HOUSE Â· {hi ? "à¤•à¤¿à¤°à¤¾à¤¯à¥‡ à¤•à¥€ à¤¤à¤²à¤¾à¤¶ à¤…à¤¬ à¤†à¤¸à¤¾à¤¨" : "Finding Rentals Made Easy"}</footer>
    </div>
  );
}


