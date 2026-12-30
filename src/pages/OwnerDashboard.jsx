import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { Home, Plus, LogOut, Building2, RefreshCw, X, ImagePlus, KeyRound } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function OwnerDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [visits, setVisits] = useState([]);
  const [bookingSearch, setBookingSearch] = useState('');
  const [notification, setNotification] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all');
  const [bookingDateFilter, setBookingDateFilter] = useState('');
  const [visitUpdatingId, setVisitUpdatingId] = useState(null);
  const [rentRequests, setRentRequests] = useState([]);
  const [contactRequests, setContactRequests] = useState([]);
  const [rentRequestSavingId, setRentRequestSavingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previews, setPreviews] = useState([]);

  const [form, setForm] = useState({
    listing_type: "rent",
    title: "",
    property_type: "house",
    description: "",
    rent: "",
    sale_price: "",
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


    const rentChannel = supabase
      .channel("owner-rent-request-status-" + user.id)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "property_rent_requests",
          filter: "owner_id=eq." + user.id
        },
        payload => {
          const updatedRequest = payload.new;

          setRentRequests(prev =>
            prev.map(request =>
              request.id === updatedRequest.id
                ? { ...request, ...updatedRequest }
                : request
            )
          );

          if (updatedRequest.request_status === "approved") {
            setNotification(
              "Rent Request Approved: Admin ने आपका अनुरोध स्वीकार कर लिया है।"
            );
          } else if (updatedRequest.request_status === "rejected") {
            setNotification(
              "Rent Request Rejected: Admin ने आपका अनुरोध अस्वीकार कर दिया है।"
            );
          }

          loadProperties(user.id);
        }
      )
      .subscribe();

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
          setNotification("नई बुकिंग: " + booking.customer_name + " - " + booking.property_title);
        }
      );
    });

    channel.subscribe();

    return () => {
      supabase.removeChannel(rentChannel);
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
      setMessage("यह पेज केवल मकान मालिक के लिए है। कृपया Owner अकाउंट से लॉगिन करें।");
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

    const { data: requestData, error: requestError } = await supabase
      .from("property_rent_requests")
      .select("*")
      .eq("owner_id", ownerId);

    if (requestError) {
      setMessage(requestError.message);
    } else {
      setRentRequests(requestData || []);
    }

    const { data: contactData, error: contactError } = await supabase
      .from("property_contact_requests")
      .select("*")
      .eq("owner_id", ownerId)
      .order("created_at", { ascending: false });
    if (contactError) setMessage(contactError.message);
    else setContactRequests(contactData || []);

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

  async function handleForgotPassword() {
    setMessage("");
    if (!email.trim()) {
      setMessage("पहले अपना Registered Email भरें।");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`
    });
    setLoading(false);
    if (error) {
      setMessage("Reset Link भेजने में समस्या: " + error.message);
    } else {
      setMessage("यदि यह Registered Email है, तो Password Reset Link भेज दिया गया है। अपना Inbox और Spam Folder देखें।");
    }
  }
  async function handleForgotPassword() {
    setMessage("");
    if (!email.trim()) {
      setMessage("पहले अपना Registered Email भरें।");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`
    });
    setLoading(false);
    if (error) {
      setMessage("Reset Link भेजने में समस्या: " + error.message);
    } else {
      setMessage("यदि यह Registered Email है, तो Password Reset Link भेज दिया गया है। अपना Inbox और Spam Folder देखें।");
    }
  }
  async function requestPropertyRented(property) {
    if (rentRequests.some(r => r.property_id === property.id && r.request_status === "pending")) return;
    if (!window.confirm("Submit request to mark this property as rented?")) return;
    setRentRequestSavingId(property.id);
    const { data, error } = await supabase.from("property_rent_requests").insert({ property_id: property.id, owner_id: user.id }).select().single();
    if (error) setMessage("Request failed: " + error.message);
    else { setRentRequests(prev => [data, ...prev]); setMessage("Request sent to admin for approval."); }
    setRentRequestSavingId(null);
  }
  async function updateContactStatus(id, status) {
    const { error } = await supabase
      .from("property_contact_requests")
      .update({ request_status: status })
      .eq("id", id)
      .eq("owner_id", user.id);
    if (error) {
      setMessage("Contact update failed: " + error.message);
      return;
    }
    setContactRequests(prev => prev.map(r => r.id === id ? { ...r, request_status: status } : r));
    setMessage("Contact request status updated.");
  }
  async function updateVisitStatus(id, status) {
    setVisitUpdatingId(id);
    setMessage("");
    const { error } = await supabase.from("property_visits").update({ status }).eq("id", id);
    if (error) {
      setMessage("Booking update failed: " + error.message);
    } else {
      setVisits(prev => prev.map(v => v.id === id ? { ...v, status } : v));
      setMessage("बुकिंग का स्टेटस अपडेट हो गया।");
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
      setMessage("अधिकतम 10 फोटो ही चुन सकते हैं।");
      e.target.value = "";
      return;
    }

    for (const file of files) {
      if (!validTypes.includes(file.type)) {
        setMessage("केवल JPG, PNG और WEBP फोटो चुनें।");
        e.target.value = "";
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setMessage("हर फोटो का आकार 5 MB से कम होना चाहिए।");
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
      if (authError || !auth.user) throw new Error("कृपया दोबारा Login करें।");

      const { data: property, error: insertError } = await supabase
        .from("properties")
        .insert({
          ...form,
          sale_price: form.listing_type === "sale" ? Number(form.sale_price) : null,
          rent: form.listing_type === "rent" ? Number(form.rent) : null,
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

      setMessage("प्रॉपर्टी और फोटो सफलतापूर्वक जमा हो गए। Admin Verification के बाद दिखाई देंगे।");
      setForm({
        listing_type: "rent",
        title: "",
        property_type: "house",
        description: "",
        rent: "",
    sale_price: "",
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
      setMessage("त्रुटि: " + (err.message || "प्रॉपर्टी जमा नहीं हो सकी।"));
    } finally {
      setSaving(false);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  const filteredVisits = visits.filter(v => ((v.customer_name || "").toLowerCase().includes(bookingSearch.toLowerCase().trim()) || (v.customer_phone || "").includes(bookingSearch.trim())) && (bookingStatusFilter === "all" || v.status === bookingStatusFilter) && (!bookingDateFilter || v.visit_date === bookingDateFilter));
  if (loading) {
    return <div className="owner-loading">ARYA RENT HOUSE<br/>लोड हो रहा है...</div>;
  }

  return (
    <div className="owner-page">
      <header className="owner-header">
        <h2><Home/> ARYA RENT HOUSE <small>OWNER PANEL</small></h2>
        <button onClick={() => navigate("/change-password")}><KeyRound size={17}/> Change Password</button>
        <button onClick={logout}><LogOut size={17}/> Logout</button>
      </header>

      <main className="owner-main">
        <section className="owner-welcome">
          <div>
            <span>PROPERTY OWNER DASHBOARD</span>
            <h1>नमस्ते, {user?.email}</h1>
            <p>अपनी प्रॉपर्टी किराये पर देने के लिए यहाँ जानकारी भरें।</p>
          </div>
          <Building2 size={55}/>
        </section>

        {message && <div className="owner-message">{message}</div>}
        {notification && <div className="owner-message" style={{background:"#e0f2fe", color:"#075985", padding:"14px", borderRadius:"10px", marginBottom:"15px"}}>🔔 {notification}</div>}

        <section className="owner-form-card">
          <h2><Plus size={22}/> नई प्रॉपर्टी जोड़ें / Add Property</h2>

          <form onSubmit={addProperty} className="owner-form">
            <label>
              प्रॉपर्टी का नाम *
              <input name="title" value={form.title} onChange={updateField}
                placeholder="जैसे: 2 कमरे का मकान" required/>
            </label>

            <label>
              Listing Purpose
              <select name="listing_type" value={form.listing_type} onChange={updateField}>
                <option value="rent">किराये पर देना / Rent</option>
                <option value="sale">बिक्री करना / Sale</option>
              </select>
            </label>

            <label>
              प्रॉपर्टी का प्रकार *
              <select name="property_type" value={form.property_type} onChange={updateField}>
                <option value="house">मकान / House</option>
                <option value="room">कमरा / Room</option>
                <option value="shop">दुकान / Shop</option>
                <option value="office">ऑफिस / Office</option>
                              <option value="plot">प्लॉट / Plot</option>
                <option value="land">कृषि भूमि / Agricultural Land</option>
                <option value="warehouse">गोदाम / Warehouse</option>
</select>
            </label>

            {form.listing_type === "rent" && (
              <label>
                Monthly Rent (Rs.) *
                <input type="number" min="1" name="rent" value={form.rent} onChange={updateField} placeholder="e.g. 5000" required/>
              </label>
            )}
            {form.listing_type === "sale" && (
              <label>
                Sale Price (Rs.) *
                <input type="number" min="1" name="sale_price" value={form.sale_price} onChange={updateField} placeholder="e.g. 2500000" required/>
              </label>
            )}

            {form.listing_type === "rent" && (
              <label>
                Deposit (Rs.)
                <input type="number" min="0" name="deposit" value={form.deposit} onChange={updateField} placeholder="e.g. 10000"/>
              </label>
            )}

            <label>
              क्षेत्रफल / Area
              <input name="area" value={form.area} onChange={updateField}
                placeholder="जैसे 600 sq ft"/>
            </label>

            <label>
              मोबाइल नंबर *
              <input type="tel" name="phone" value={form.phone}
                onChange={updateField} placeholder="10 अंकों का मोबाइल नंबर" required/>
            </label>

            <label className="owner-full">
              पूरा पता *
              <input name="address" value={form.address} onChange={updateField}
                placeholder="कॉलोनी, गली और मकान नंबर" required/>
            </label>

            <label>
              शहर *
              <input name="city" value={form.city} onChange={updateField} required/>
            </label>

            <label>
              जिला *
              <input name="district" value={form.district} onChange={updateField} required/>
            </label>

            <label className="owner-full">
              विवरण / Description
              <textarea name="description" value={form.description}
                onChange={updateField} placeholder="प्रॉपर्टी की पूरी जानकारी लिखें..."/>
            </label>

            <div className="owner-full">
              <label htmlFor="property-photos">
                <ImagePlus size={18}/> प्रॉपर्टी की फोटो चुनें (अधिकतम 10 फोटो)
              </label>
              <input
                id="property-photos"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handlePhotoSelect}
                disabled={saving}
              />
              <small>JPG, PNG या WEBP | हर फोटो अधिकतम 5 MB</small>

              {previews.length > 0 && (
                <>
                  <p style={{fontWeight:"700", color:"#087443", marginTop:"14px"}}>
                    चुनी गई फोटो: {previews.length} / 10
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
              {saving ? "प्रॉपर्टी और फोटो जमा हो रहे हैं..." : "प्रॉपर्टी जमा करें / Submit Property"}
            </button>
          </form>
        </section>

        <section className="owner-list-card">
          <div className="owner-list-heading">
            <h2>मेरी प्रॉपर्टी / My Listings</h2>
            <button onClick={() => user && loadProperties(user.id)}>
              <RefreshCw size={15}/> Refresh
            </button>
          </div>

          {properties.length === 0 ? (
            <p className="owner-no-list">अभी आपने कोई प्रॉपर्टी नहीं जोड़ी है।</p>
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
                    <b>{Number(p.rent).toLocaleString("en-IN")} / महीना</b>
                    <p>{p.images?.length || 0} फोटो</p>
                  </div>
                  <span className={`owner-status ${p.status}`}>
                    {p.status === "pending" ? "जाँच लंबित" :
                     p.status === "available" ? "उपलब्ध" :
                     p.status === "rented" ? "किराये पर" : "अस्वीकृत"}
                  </span>
                                    {p.status === "available" && (
                    <button
                      type="button"
                      disabled={
                        rentRequestSavingId === p.id ||
                        rentRequests.some(
                          r => r.property_id === p.id && r.request_status === "pending"
                        )
                      }
                      onClick={() => requestPropertyRented(p)}
                    >
                      {rentRequestSavingId === p.id
                        ? "कृपया प्रतीक्षा करें..."
                        : rentRequests.some(
                            r => r.property_id === p.id && r.request_status === "pending"
                          )
                          ? "अनुरोध लंबित"
                          : "किराये पर दें"}
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
        
        {/* RENT_REQUEST_HISTORY_SECTION */}
        <section className="owner-list-card">
          <div className="owner-list-heading">
            <h2>Rent Request History / किराया अनुरोध इतिहास</h2>
            <strong>{rentRequests.length} Requests</strong>
          </div>

          <div className="booking-summary-grid">
            <div className="booking-summary total">
              <strong>{rentRequests.length}</strong>
              <span>Total Requests</span>
            </div>
            <div className="booking-summary pending">
              <strong>{rentRequests.filter(r => r.request_status === "pending").length}</strong>
              <span>Pending</span>
            </div>
            <div className="booking-summary confirmed">
              <strong>{rentRequests.filter(r => r.request_status === "approved").length}</strong>
              <span>Approved</span>
            </div>
            <div className="booking-summary completed">
              <strong>{rentRequests.filter(r => r.request_status === "rejected").length}</strong>
              <span>Rejected</span>
            </div>
          </div>

          {rentRequests.length === 0 ? (
            <p className="owner-no-list">अभी कोई किराया अनुरोध नहीं है।</p>
          ) : (
            <div className="owner-property-list">
              {[...rentRequests]
                .sort((a, b) => new Date(b.requested_at) - new Date(a.requested_at))
                .map(r => {
                  const property = properties.find(p => p.id === r.property_id);
                  const statusColor =
                    r.request_status === "approved" ? "#16834b" :
                    r.request_status === "rejected" ? "#dc2626" : "#b7791f";

                  return (
                    <article key={r.id} className="owner-property-item">
                      <div>
                        <strong>{property?.title || "Property"}</strong>
                        <p>Request Date: {r.requested_at ? new Date(r.requested_at).toLocaleString("en-IN") : "-"}</p>
                        <p>Admin Decision Date: {r.reviewed_at ? new Date(r.reviewed_at).toLocaleString("en-IN") : "Waiting for admin"}</p>
                      </div>
                      <span style={{
                        background: statusColor,
                        color: "#fff",
                        padding: "7px 12px",
                        borderRadius: "20px",
                        fontWeight: "700"
                      }}>
                        {r.request_status.toUpperCase()}
                      </span>
                    </article>
                  );
                })}
            </div>
          )}
        </section>

<section className="owner-list-card">
<div className="owner-list-heading"><h2>Customer Contact Requests</h2><strong>{contactRequests.length} Requests</strong></div>
{contactRequests.length === 0 ? <p className="owner-no-list">No contact requests yet.</p> : <div className="owner-property-list">
{contactRequests.map(r => <article key={r.id} className="owner-property-item">
<div><strong>{r.customer_name}</strong>
<p>Mobile: <a href={"tel:" + r.customer_phone}>{r.customer_phone}</a></p>
<p>Property: {properties.find(p => p.id === r.property_id)?.title || "Property"}</p>
<p>Message: {r.message || "-"}</p>
<p>Date: {new Date(r.created_at).toLocaleString("en-IN")}</p></div>
<select value={r.request_status} onChange={e => updateContactStatus(r.id, e.target.value)}><option value="pending">Pending</option><option value="contacted">Contacted</option><option value="closed">Closed</option><option value="rejected">Rejected</option></select></article>)}</div>}</section>
<section className="owner-list-card">
          <div className="owner-list-heading">
            <h2>मेरी बुकिंग / My Bookings</h2>
            <strong>{visits.length} बुकिंग</strong>
          </div>
<div className="booking-filter-panel"><input type="text" placeholder="Search name or mobile" value={bookingSearch} onChange={e => setBookingSearch(e.target.value)} /><select value={bookingStatusFilter} onChange={e => setBookingStatusFilter(e.target.value)}><option value="all">All Status</option><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select><input type="date" value={bookingDateFilter} onChange={e => setBookingDateFilter(e.target.value)} /><button type="button" onClick={() => {setBookingSearch("");setBookingStatusFilter("all");setBookingDateFilter("");}}>Reset</button></div>
<div className="booking-summary-grid">
  <div className="booking-summary total">
    <strong>{filteredVisits.length}</strong>
    <span>कुल बुकिंग</span>
  </div>
  <div className="booking-summary pending">
    <strong>{filteredVisits.filter(v => v.status === "pending").length}</strong>
    <span>लंबित</span>
  </div>
  <div className="booking-summary confirmed">
    <strong>{filteredVisits.filter(v => v.status === "confirmed").length}</strong>
    <span>कन्फर्म</span>
  </div>
  <div className="booking-summary completed">
    <strong>{filteredVisits.filter(v => v.status === "completed").length}</strong>
    <span>पूरी हुई</span>
  </div>
</div>
          {filteredVisits.length === 0 ? (
            <p className="owner-no-list">अभी आपकी कोई बुकिंग नहीं आई है।</p>
          ) : (
            <div className="owner-property-list">
              {[...filteredVisits].sort((a,b) => ({pending:0,confirmed:1,completed:2,cancelled:3}[a.status] - ({pending:0,confirmed:1,completed:2,cancelled:3}[b.status]))).map(v => (
                <article key={v.id} className="owner-property-item">
                  <div>
                    <strong>{v.customer_name}</strong><span className={"booking-status " + v.status}>{({pending:"\u0932\u0902\u092c\u093f\u0924",confirmed:"\u0915\u0928\u094d\u092b\u0930\u094d\u092e",completed:"\u092a\u0942\u0930\u0940 \u0939\u0941\u0908",cancelled:"\u0930\u0926\u094d\u0926"}[v.status] || v.status)}</span>
                    <p>मोबाइल: {v.customer_phone}</p>
                    <p>प्रॉपर्टी: {v.property_title}</p>
                    <p>मुलाकात: {v.visit_date} | समय: {v.visit_time === "morning" ? "सुबह" : v.visit_time === "afternoon" ? "दोपहर" : "शाम"}</p>
                    <a href={`tel:${v.customer_phone}`}>कॉल करें</a>


                  </div>
                  <select
                    value={v.status}
                    disabled={visitUpdatingId === v.id}
                    onChange={e => updateVisitStatus(v.id, e.target.value)}
                  >
                    <option value="pending">लंबित</option>
                    <option value="confirmed">कन्फर्म</option>
                    <option value="completed">पूरी हुई</option>
                    <option value="cancelled">रद्द</option>
                  </select><div style={{display:"flex",gap:"8px",flexWrap:"wrap",marginTop:"10px"}}><button type="button" disabled={visitUpdatingId===v.id || v.status==="confirmed"} onClick={()=>updateVisitStatus(v.id,"confirmed")}>कन्फर्म करें</button><button type="button" disabled={visitUpdatingId===v.id || v.status==="cancelled"} onClick={()=>updateVisitStatus(v.id,"cancelled")}>रद्द करें</button><button type="button" disabled={visitUpdatingId===v.id || v.status==="completed"} onClick={()=>updateVisitStatus(v.id,"completed")}>पूरी हुई</button></div></article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}












