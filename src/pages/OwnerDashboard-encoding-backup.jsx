import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { Home, Plus, LogOut, Building2, RefreshCw, X, ImagePlus } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function OwnerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [visits, setVisits] = useState([]);
  const [notification, setNotification] = useState("");
  const [visitUpdatingId, setVisitUpdatingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  const [form, setForm] = useState({
    title: "",
    property_type: "house",
    description: "",
    rent: "",
    deposit: "",
    area: "",
    address: "",
    city: "Aron",
    district: "Guna",
    state: "Madhya Pradesh",
    phone: ""
  });

  useEffect(() => {
    loadOwnerData();
  }, []);

  useEffect(() => {
    const urls = selectedFiles.map(file => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, [selectedFiles]);

  useEffect(() => {
    if (!user || properties.length === 0) return;

    const channel = supabase.channel("owner-visits-" + user.id);

    properties.forEach(property => {
      channel.on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "property_visits",
          filter: "property_id=eq." + property.id
        },
        payload => {
          const booking = payload.new;
          setVisits(prev => [booking, ...prev]);
          setNotification("à¤¨à¤ˆ à¤¬à¥à¤•à¤¿à¤‚à¤—: " + booking.customer_name + " - " + booking.property_title);
        }
      );
    });

    channel.subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, properties]);

  async function loadOwnerData() {
    setLoading(true);
    const { data: auth, error: authError } = await supabase.auth.getUser();

    if (authError || !auth.user) {
      navigate("/login");
      return;
    }

    setUser(auth.user);

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", auth.user.id)
      .maybeSingle();

    if (profileError || profile?.role !== "owner") {
      setMessage("à¤¯à¤¹ à¤ªà¥‡à¤œ à¤•à¥‡à¤µà¤² à¤®à¤•à¤¾à¤¨ à¤®à¤¾à¤²à¤¿à¤• à¤•à¥‡ à¤²à¤¿à¤ à¤¹à¥ˆà¥¤ à¤•à¥ƒà¤ªà¤¯à¤¾ Owner à¤…à¤•à¤¾à¤‰à¤‚à¤Ÿ à¤¸à¥‡ à¤²à¥‰à¤—à¤¿à¤¨ à¤•à¤°à¥‡à¤‚à¥¤");
      setLoading(false);
      return;
    }

    await loadProperties(auth.user.id);
    setLoading(false);
  }

  async function loadProperties(ownerId) {
    const { data, error } = await supabase
      .from("properties")
      .select("*")
      .eq("owner_id", ownerId)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    setProperties(data || []);

    const propertyIds = (data || []).map(p => p.id);
    if (propertyIds.length === 0) {
      setVisits([]);
    } else {
      const { data: visitData, error: visitError } = await supabase
        .from("property_visits")
        .select("*")
        .in("property_id", propertyIds)
        .order("created_at", { ascending: false });
      if (visitError) setMessage(visitError.message);
      else setVisits(visitData || []);
    }
  }

  async function updateVisitStatus(id, status) {
    setVisitUpdatingId(id);
    setMessage("");
    const { error } = await supabase.from("property_visits").update({ status }).eq("id", id);
    if (error) {
      setMessage("Booking update failed: " + error.message);
    } else {
      setVisits(prev => prev.map(v => v.id === id ? { ...v, status } : v));
      setMessage("à¤¬à¥à¤•à¤¿à¤‚à¤— à¤•à¤¾ à¤¸à¥à¤Ÿà¥‡à¤Ÿà¤¸ à¤…à¤ªà¤¡à¥‡à¤Ÿ à¤¹à¥‹ à¤—à¤¯à¤¾à¥¤");
    }
    setVisitUpdatingId(null);
  }

  function updateField(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handlePhotoSelect(e) {
    const files = Array.from(e.target.files || []);
    const validTypes = ["image/jpeg", "image/png", "image/webp"];

    if (selectedFiles.length + files.length > 10) {
      setMessage("à¤…à¤§à¤¿à¤•à¤¤à¤® 10 à¤«à¥‹à¤Ÿà¥‹ à¤¹à¥€ à¤šà¥à¤¨ à¤¸à¤•à¤¤à¥‡ à¤¹à¥ˆà¤‚à¥¤");
      e.target.value = "";
      return;
    }

    for (const file of files) {
      if (!validTypes.includes(file.type)) {
        setMessage("à¤•à¥‡à¤µà¤² JPG, PNG à¤”à¤° WEBP à¤«à¥‹à¤Ÿà¥‹ à¤šà¥à¤¨à¥‡à¤‚à¥¤");
        e.target.value = "";
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setMessage("à¤¹à¤° à¤«à¥‹à¤Ÿà¥‹ à¤•à¤¾ à¤†à¤•à¤¾à¤° 5 MB à¤¸à¥‡ à¤•à¤® à¤¹à¥‹à¤¨à¤¾ à¤šà¤¾à¤¹à¤¿à¤à¥¤");
        e.target.value = "";
        return;
      }
    }

    setSelectedFiles(previous => [...previous, ...files]);
    setMessage("");
    e.target.value = "";
  }

  function removePhoto(index) {
    setSelectedFiles(previous => previous.filter((_, i) => i !== index));
  }

  async function addProperty(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const { data: auth, error: authError } = await supabase.auth.getUser();
      if (authError || !auth.user) throw new Error("à¤•à¥ƒà¤ªà¤¯à¤¾ à¤¦à¥‹à¤¬à¤¾à¤°à¤¾ Login à¤•à¤°à¥‡à¤‚à¥¤");

      const { data: property, error: insertError } = await supabase
        .from("properties")
        .insert({
          ...form,
          rent: Number(form.rent),
          deposit: Number(form.deposit || 0),
          owner_id: auth.user.id,
          status: "pending",
          is_verified: false,
          is_premium: false,
          images: []
        })
        .select("id")
        .single();

      if (insertError) throw insertError;

      const imageUrls = [];

      for (let i = 0; i < selectedFiles.length; i++) {
        const file = selectedFiles[i];
        const extension = file.name.split(".").pop().toLowerCase();
        const filePath = `${auth.user.id}/${property.id}/${Date.now()}-${i}.${extension}`;

        const { data: uploaded, error: uploadError } = await supabase.storage
          .from("property-images")
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type
          });

        if (uploadError) throw uploadError;

        const { data: publicUrl } = supabase.storage
          .from("property-images")
          .getPublicUrl(uploaded.path);

        imageUrls.push(publicUrl.publicUrl);
      }

      if (imageUrls.length > 0) {
        const { error: updateError } = await supabase
          .from("properties")
          .update({ images: imageUrls })
          .eq("id", property.id)
          .eq("owner_id", auth.user.id);

        if (updateError) throw updateError;
      }

      setMessage("à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤”à¤° à¤«à¥‹à¤Ÿà¥‹ à¤¸à¤«à¤²à¤¤à¤¾à¤ªà¥‚à¤°à¥à¤µà¤• à¤œà¤®à¤¾ à¤¹à¥‹ à¤—à¤à¥¤ Admin Verification à¤•à¥‡ à¤¬à¤¾à¤¦ à¤¦à¤¿à¤–à¤¾à¤ˆ à¤¦à¥‡à¤‚à¤—à¥‡à¥¤");
      setForm({
        title: "",
        property_type: "house",
        description: "",
        rent: "",
        deposit: "",
        area: "",
        address: "",
        city: "Aron",
        district: "Guna",
        state: "Madhya Pradesh",
        phone: ""
      });
      setSelectedFiles([]);
      await loadProperties(auth.user.id);
    } catch (err) {
      setMessage("à¤¤à¥à¤°à¥à¤Ÿà¤¿: " + (err.message || "à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤œà¤®à¤¾ à¤¨à¤¹à¥€à¤‚ à¤¹à¥‹ à¤¸à¤•à¥€à¥¤"));
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  if (loading) {
    return <div className="owner-loading">ARYA RENT HOUSE<br/>à¤²à¥‹à¤¡ à¤¹à¥‹ à¤°à¤¹à¤¾ à¤¹à¥ˆ...</div>;
  }

  return (
    <div className="owner-page">
      <header className="owner-header">
        <h2><Home/> ARYA RENT HOUSE <small>OWNER PANEL</small></h2>
        <button onClick={logout}><LogOut size={17}/> Logout</button>
      </header>

      <main className="owner-main">
        <section className="owner-welcome">
          <div>
            <span>PROPERTY OWNER DASHBOARD</span>
            <h1>à¤¨à¤®à¤¸à¥à¤¤à¥‡, {user?.email}</h1>
            <p>à¤…à¤ªà¤¨à¥€ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤•à¤¿à¤°à¤¾à¤¯à¥‡ à¤ªà¤° à¤¦à¥‡à¤¨à¥‡ à¤•à¥‡ à¤²à¤¿à¤ à¤¯à¤¹à¤¾à¤ à¤œà¤¾à¤¨à¤•à¤¾à¤°à¥€ à¤­à¤°à¥‡à¤‚à¥¤</p>
          </div>
          <Building2 size={55}/>
        </section>

        {message && <div className="owner-message">{message}</div>}
        {notification && <div className="owner-message" style={{background:"#e0f2fe", color:"#075985", padding:"14px", borderRadius:"10px", marginBottom:"15px"}}>ðŸ”” {notification}</div>}

        <section className="owner-form-card">
          <h2><Plus size={22}/> à¤¨à¤ˆ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤œà¥‹à¤¡à¤¼à¥‡à¤‚ / Add Property</h2>

          <form onSubmit={addProperty} className="owner-form">
            <label>
              à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤•à¤¾ à¤¨à¤¾à¤® *
              <input name="title" value={form.title} onChange={updateField}
                placeholder="à¤œà¥ˆà¤¸à¥‡: 2 à¤•à¤®à¤°à¥‡ à¤•à¤¾ à¤®à¤•à¤¾à¤¨" required/>
            </label>

            <label>
              à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤•à¤¾ à¤ªà¥à¤°à¤•à¤¾à¤° *
              <select name="property_type" value={form.property_type} onChange={updateField}>
                <option value="house">à¤®à¤•à¤¾à¤¨ / House</option>
                <option value="room">à¤•à¤®à¤°à¤¾ / Room</option>
                <option value="shop">à¤¦à¥à¤•à¤¾à¤¨ / Shop</option>
                <option value="office">à¤‘à¤«à¤¿à¤¸ / Office</option>
              </select>
            </label>

            <label>
              à¤®à¤¾à¤¸à¤¿à¤• à¤•à¤¿à¤°à¤¾à¤¯à¤¾ () *
              <input type="number" min="1" name="rent" value={form.rent}
                onChange={updateField} placeholder="à¤œà¥ˆà¤¸à¥‡ 5000" required/>
            </label>

            <label>
              à¤à¤¡à¤µà¤¾à¤‚à¤¸ / Deposit ()
              <input type="number" min="0" name="deposit" value={form.deposit}
                onChange={updateField} placeholder="à¤œà¥ˆà¤¸à¥‡ 10000"/>
            </label>

            <label>
              à¤•à¥à¤·à¥‡à¤¤à¥à¤°à¤«à¤² / Area
              <input name="area" value={form.area} onChange={updateField}
                placeholder="à¤œà¥ˆà¤¸à¥‡ 600 sq ft"/>
            </label>

            <label>
              à¤®à¥‹à¤¬à¤¾à¤‡à¤² à¤¨à¤‚à¤¬à¤° *
              <input type="tel" name="phone" value={form.phone}
                onChange={updateField} placeholder="10 à¤…à¤‚à¤•à¥‹à¤‚ à¤•à¤¾ à¤®à¥‹à¤¬à¤¾à¤‡à¤² à¤¨à¤‚à¤¬à¤°" required/>
            </label>

            <label className="owner-full">
              à¤ªà¥‚à¤°à¤¾ à¤ªà¤¤à¤¾ *
              <input name="address" value={form.address} onChange={updateField}
                placeholder="à¤•à¥‰à¤²à¥‹à¤¨à¥€, à¤—à¤²à¥€ à¤”à¤° à¤®à¤•à¤¾à¤¨ à¤¨à¤‚à¤¬à¤°" required/>
            </label>

            <label>
              à¤¶à¤¹à¤° *
              <input name="city" value={form.city} onChange={updateField} required/>
            </label>

            <label>
              à¤œà¤¿à¤²à¤¾ *
              <input name="district" value={form.district} onChange={updateField} required/>
            </label>

            <label className="owner-full">
              à¤µà¤¿à¤µà¤°à¤£ / Description
              <textarea name="description" value={form.description}
                onChange={updateField} placeholder="à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤•à¥€ à¤ªà¥‚à¤°à¥€ à¤œà¤¾à¤¨à¤•à¤¾à¤°à¥€ à¤²à¤¿à¤–à¥‡à¤‚..."/>
            </label>

            <div className="owner-full">
              <label htmlFor="property-photos">
                <ImagePlus size={18}/> à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤•à¥€ à¤«à¥‹à¤Ÿà¥‹ à¤šà¥à¤¨à¥‡à¤‚ (à¤…à¤§à¤¿à¤•à¤¤à¤® 10 à¤«à¥‹à¤Ÿà¥‹)
              </label>
              <input
                id="property-photos"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handlePhotoSelect}
                disabled={saving}
              />
              <small>JPG, PNG à¤¯à¤¾ WEBP | à¤¹à¤° à¤«à¥‹à¤Ÿà¥‹ à¤…à¤§à¤¿à¤•à¤¤à¤® 5 MB</small>

              {previews.length > 0 && (
                <>
                  <p style={{fontWeight:"700", color:"#087443", marginTop:"14px"}}>
                    à¤šà¥à¤¨à¥€ à¤—à¤ˆ à¤«à¥‹à¤Ÿà¥‹: {previews.length} / 10
                  </p>
                <div style={{display:"flex", flexWrap:"wrap", gap:"12px", marginTop:"14px"}}>
                  {previews.map((src, index) => (
                    <div key={index} style={{position:"relative", width:"110px"}}>
                      <img src={src} alt={`Property ${index + 1}`}
                        style={{width:"110px", height:"90px", objectFit:"cover", borderRadius:"9px"}}/>
                      <button type="button" onClick={() => removePhoto(index)}
                        disabled={saving}
                        style={{position:"absolute", top:"4px", right:"4px", border:"none",
                          borderRadius:"50%", background:"#dc2626", color:"#fff",
                          width:"25px", height:"25px", cursor:"pointer"}}>
                        <X size={15}/>
                      </button>
                    </div>
                  ))}
                </div>
                </>
              )}
            </div>

            <button className="owner-submit" disabled={saving}>
              {saving ? "à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤”à¤° à¤«à¥‹à¤Ÿà¥‹ à¤œà¤®à¤¾ à¤¹à¥‹ à¤°à¤¹à¥‡ à¤¹à¥ˆà¤‚..." : "à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤œà¤®à¤¾ à¤•à¤°à¥‡à¤‚ / Submit Property"}
            </button>
          </form>
        </section>

        <section className="owner-list-card">
          <div className="owner-list-heading">
            <h2>à¤®à¥‡à¤°à¥€ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ / My Listings</h2>
            <button onClick={() => user && loadProperties(user.id)}>
              <RefreshCw size={15}/> Refresh
            </button>
          </div>

          {properties.length === 0 ? (
            <p className="owner-no-list">à¤…à¤­à¥€ à¤†à¤ªà¤¨à¥‡ à¤•à¥‹à¤ˆ à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€ à¤¨à¤¹à¥€à¤‚ à¤œà¥‹à¤¡à¤¼à¥€ à¤¹à¥ˆà¥¤</p>
          ) : (
            <div className="owner-property-list">
              {properties.map(p => (
                <article key={p.id} className="owner-property-item">
                  <div>
                    {p.images?.[0] && (
                      <img src={p.images[0]} alt={p.title}
                        style={{width:"100px", height:"75px", objectFit:"cover", borderRadius:"8px", marginBottom:"8px"}}/>
                    )}
                    <strong>{p.title}</strong>
                    <p>{p.address}, {p.city}</p>
                    <b>{Number(p.rent).toLocaleString("en-IN")} / à¤®à¤¹à¥€à¤¨à¤¾</b>
                    <p>{p.images?.length || 0} à¤«à¥‹à¤Ÿà¥‹</p>
                  </div>
                  <span className={`owner-status ${p.status}`}>
                    {p.status === "pending" ? "à¤œà¤¾à¤à¤š à¤²à¤‚à¤¬à¤¿à¤¤" :
                     p.status === "available" ? "à¤‰à¤ªà¤²à¤¬à¥à¤§" :
                     p.status === "rented" ? "à¤•à¤¿à¤°à¤¾à¤¯à¥‡ à¤ªà¤°" : "à¤…à¤¸à¥à¤µà¥€à¤•à¥ƒà¤¤"}
                  </span>
                </article>
              ))}
            </div>
          )}
        </section>
        <section className="owner-list-card">
          <div className="owner-list-heading">
            <h2>à¤®à¥‡à¤°à¥€ à¤¬à¥à¤•à¤¿à¤‚à¤— / My Bookings</h2>
            <strong>{visits.length} à¤¬à¥à¤•à¤¿à¤‚à¤—</strong>
          </div>
          {visits.length === 0 ? (
            <p className="owner-no-list">à¤…à¤­à¥€ à¤†à¤ªà¤•à¥€ à¤•à¥‹à¤ˆ à¤¬à¥à¤•à¤¿à¤‚à¤— à¤¨à¤¹à¥€à¤‚ à¤†à¤ˆ à¤¹à¥ˆà¥¤</p>
          ) : (
            <div className="owner-property-list">
              {visits.map(v => (
                <article key={v.id} className="owner-property-item">
                  <div>
                    <strong>{v.customer_name}</strong>
                    <p>à¤®à¥‹à¤¬à¤¾à¤‡à¤²: {v.customer_phone}</p>
                    <p>à¤ªà¥à¤°à¥‰à¤ªà¤°à¥à¤Ÿà¥€: {v.property_title}</p>
                    <p>à¤®à¥à¤²à¤¾à¤•à¤¾à¤¤: {v.visit_date} | à¤¸à¤®à¤¯: {v.visit_time === "morning" ? "à¤¸à¥à¤¬à¤¹" : v.visit_time === "afternoon" ? "à¤¦à¥‹à¤ªà¤¹à¤°" : "à¤¶à¤¾à¤®"}</p>
                    <a href={`tel:${v.customer_phone}`}>à¤•à¥‰à¤² à¤•à¤°à¥‡à¤‚</a>
                    {" | "}
                    <a href={`https://wa.me/91${v.customer_phone}`} target="_blank" rel="noreferrer">WhatsApp</a>
                  </div>
                  <select
                    value={v.status}
                    disabled={visitUpdatingId === v.id}
                    onChange={e => updateVisitStatus(v.id, e.target.value)}
                  >
                    <option value="pending">à¤²à¤‚à¤¬à¤¿à¤¤</option>
                    <option value="confirmed">à¤•à¤¨à¥à¤«à¤°à¥à¤®</option>
                    <option value="completed">à¤ªà¥‚à¤°à¥€ à¤¹à¥à¤ˆ</option>
                    <option value="cancelled">à¤°à¤¦à¥à¤¦</option>
                  </select>
                <div style={{display:"flex",gap:"8px",flexWrap:"wrap",marginTop:"10px"}}><button type="button" disabled={visitUpdatingId===v.id || v.status==="confirmed"} onClick={()=>updateVisitStatus(v.id,"confirmed")}>कन्फर्म करें</button><button type="button" disabled={visitUpdatingId===v.id || v.status==="cancelled"} onClick={()=>updateVisitStatus(v.id,"cancelled")}>रद्द करें</button><button type="button" disabled={visitUpdatingId===v.id || v.status==="completed"} onClick={()=>updateVisitStatus(v.id,"completed")}>पूरी हुई</button></div></article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

