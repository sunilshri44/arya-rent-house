import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import {
  Home, Users, Building2, Clock, CheckCircle,
  XCircle, LogOut, RefreshCw, MapPin, Phone,
  IndianRupee, Image as ImageIcon
} from "lucide-react";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [visits, setVisits] = useState([]);
  const [rentRequests, setRentRequests] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [contactRequests, setContactRequests] = useState([]);
  const [inquiryUpdatingId, setInquiryUpdatingId] = useState(null);
  const [visitLoading, setVisitLoading] = useState(false);
  const [visitUpdatingId, setVisitUpdatingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    loadAdmin();
  }, []);

  async function loadAdmin(clearMessage = true) {
    setLoading(true);
    if (clearMessage) setMessage("");
    setAccessDenied(false);

    const { data: authData, error: authError } = await supabase.auth.getUser();

    if (authError || !authData.user) {
      navigate("/login");
      return;
    }

    setUser(authData.user);

    const { data: adminCheck, error: adminError } =
      await supabase.rpc("is_admin");

    if (adminError || adminCheck !== true) {
      setAccessDenied(true);
      setMessage("You are not authorized to access Admin Panel.");
      setLoading(false);
      return;
    }

    const [propertyResult, profileResult, visitResult, rentRequestResult, inquiryResult, contactResult] = await Promise.all([
      supabase.from("properties").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("property_visits").select("*").order("created_at", { ascending: false }),
      supabase.from("property_rent_requests").select("*").order("requested_at", { ascending: false }),
      supabase.from("property_inquiries").select("*").order("created_at", { ascending: false }),
      supabase.from("property_contact_requests").select("*").order("created_at", { ascending: false })
    ]);

    if (propertyResult.error) {
      setMessage(propertyResult.error.message);
    } else {
      setProperties(propertyResult.data || []);
    }

    if (profileResult.error) {
      setMessage(profileResult.error.message);
    } else {
      setProfiles(profileResult.data || []);
    }

    if (visitResult.error) {
      setMessage(visitResult.error.message);
    } else {
      setVisits(visitResult.data || []);
    }

    if (rentRequestResult.error) {
      setMessage(rentRequestResult.error.message);
    } else {
      setRentRequests(rentRequestResult.data || []);
    }

    if (contactResult.error) setMessage(contactResult.error.message);
    else setContactRequests(contactResult.data || []);

    if (inquiryResult.error) {
      setMessage(inquiryResult.error.message);
    } else {
      setInquiries(inquiryResult.data || []);
    }
    setLoading(false);
  }

  async function updateContactRequestStatus(id, status) {
  setContactRequests(prev => prev.map(r => r.id === id ? { ...r, request_status: status } : r));
  const { error } = await supabase.from("property_contact_requests").update({ request_status: status }).eq("id", id);
  if (error) { setMessage("Contact status update failed: " + error.message); await loadAdmin(false); }
  else setMessage("Contact request status updated.");
}
async function updateInquiryStatus(id, status) {
    setInquiryUpdatingId(id);
    setMessage("");
    const { error } = await supabase
      .from("property_inquiries")
      .update({ inquiry_status: status })
      .eq("id", id);
    if (error) {
      setMessage("Inquiry update failed: " + error.message);
    } else {
      setInquiries(prev => prev.map(item =>
        item.id === id ? { ...item, inquiry_status: status } : item
      ));
      setMessage("Inquiry status updated successfully!");
    }
    setInquiryUpdatingId(null);
  }
  async function updateVisitStatus(id, status) {
    setVisitUpdatingId(id);
    setMessage("");

    const { error } = await supabase
      .from("property_visits")
      .update({ status })
      .eq("id", id);

    if (error) {
      setMessage("Booking update failed: " + error.message);
    } else {
      setVisits(prev => prev.map(v =>
        v.id === id ? { ...v, status } : v
      ));
      setMessage("Booking status updated successfully!");
    }

    setVisitUpdatingId(null);
  }
  async function approveRentRequest(id) {
    setUpdatingId(id);
    setMessage("");

    const { error } = await supabase.rpc("approve_property_rent_request", {
      p_request_id: id
    });

    if (error) {
      setMessage("Approval failed: " + error.message);
    } else {
      setMessage("Property marked as rented successfully!");
      await loadAdmin(false);
    }

    setUpdatingId(null);
  }

  async function rejectRentRequest(id) {
    setUpdatingId(id);
    setMessage("");

    const { error } = await supabase
      .from("property_rent_requests")
      .update({
        request_status: "rejected",
        reviewed_at: new Date().toISOString(),
        reviewed_by: user.id
      })
      .eq("id", id)
      .eq("request_status", "pending");

    if (error) {
      setMessage("Rejection failed: " + error.message);
    } else {
      setMessage("Rent request rejected.");
      await loadAdmin(false);
    }

    setUpdatingId(null);
  }

  async function updateStatus(id, status) {
    setUpdatingId(id);
    setMessage("");

    const { error } = await supabase
      .from("properties")
      .update({
        status,
        is_verified: status === "available"
      })
      .eq("id", id);

    if (error) {
      setMessage("Update failed: " + error.message);
      setUpdatingId(null);
      return;
    }

    setMessage(
      status === "available"
        ? "Property approved successfully!"
        : "Property rejected successfully!"
    );

    await loadAdmin(false);
    setUpdatingId(null);
  }

  async function logout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  if (loading) {
    return <div style={{ padding: 40 }}>Loading Admin Panel...</div>;
  }

  if (accessDenied) {
    return (
      <div style={{ padding: 40 }}>
        <h2>{message}</h2>
        <button onClick={() => navigate("/dashboard")}>Back to Dashboard</button>
      </div>
    );
  }

  const pending = properties.filter(p => p.status === "pending").length;
  const approved = properties.filter(p => p.status === "available").length;
  const rejected = properties.filter(p => p.status === "rejected").length;

  const cardStyle = {
    background: "white",
    padding: 22,
    borderRadius: 12,
    boxShadow: "0 3px 15px #183b5d10"
  };

  const buttonStyle = {
    padding: "11px 16px",
    border: 0,
    borderRadius: 8,
    color: "white",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    fontWeight: 600
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f1f5f9",
      color: "#18324b",
      fontFamily: "Arial,sans-serif"
    }}>
      <header style={{
        background: "#102e4d",
        color: "white",
        padding: "18px 5%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 12
      }}>
        <h2 style={{ margin: 0 }}>
          <Home size={23} style={{ verticalAlign: "middle" }} />
          {" "}ARYA RENT HOUSE · ADMIN
        </h2>
        <button onClick={logout} style={{
          padding: "10px 15px",
          border: 0,
          borderRadius: 8,
          cursor: "pointer"
        }}>
          <LogOut size={15} /> Logout
        </button>
      </header>

      <main style={{ maxWidth: 1200, width: "92%", margin: "28px auto" }}>
        <h1>
          Welcome, {profiles.find(p => p.id === user?.id)?.full_name || user?.email}
        </h1>
        <p>Website Administration and Property Verification</p>

        {message && (
          <div style={{
            background: "#e7f5eb",
            color: "#166534",
            padding: 14,
            borderRadius: 8,
            margin: "15px 0"
          }}>
            {message}
          </div>
        )}

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))",
          gap: 15,
          margin: "22px 0"
        }}>
          {[
            ["Total Properties", properties.length, Building2],
            ["Pending Review", pending, Clock],
            ["Approved", approved, CheckCircle],
            ["Rejected", rejected, XCircle],
            ["Total Users", profiles.length, Users]
          ].map(([label, value, Icon]) => (
            <div key={label} style={cardStyle}>
              <Icon size={25} />
              <h2 style={{ fontSize: 28, margin: "12px 0 5px" }}>{value}</h2>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <section style={{ ...cardStyle, marginTop: 20 }}>
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 10
          }}>
            <h2>Property Verification & Approval</h2>
            <button onClick={() => loadAdmin()} style={{
              padding: "10px 14px",
              border: 0,
              borderRadius: 8,
              cursor: "pointer"
            }}>
              <RefreshCw size={15} /> Refresh
            </button>
          </div>

          {properties.length === 0 && (
            <p>No properties submitted yet.</p>
          )}

          {properties.map(p => (
            <article key={p.id} style={{
              border: "1px solid #dce5ed",
              borderRadius: 12,
              padding: 18,
              marginTop: 16,
              background: "#fff"
            }}>
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
                gap: 18
              }}>
                <div>
                  <h2 style={{ marginTop: 0 }}>{p.title}</h2>

                  {p.images?.length > 0 ? (
                    <div style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fill,minmax(110px,1fr))",
                      gap: 9
                    }}>
                      {p.images.map((src, index) => (
                        <a key={index} href={src} target="_blank" rel="noreferrer">
                          <img
                            src={src}
                            alt={`${p.title} ${index + 1}`}
                            style={{
                              width: "100%",
                              height: 125,
                              objectFit: "cover",
                              borderRadius: 8
                            }}
                          />
                        </a>
                      ))}
                    </div>
                  ) : (
                    <div style={{
                      background: "#f1f5f9",
                      padding: 25,
                      borderRadius: 8,
                      textAlign: "center",
                      color: "#64748b"
                    }}>
                      <ImageIcon size={35} />
                      <p>No photos uploaded</p>
                    </div>
                  )}
                </div>

                <div>
                  <p><MapPin size={16} style={{ verticalAlign: "middle" }} />
                    {" "}{p.address}, {p.city}, {p.district}, {p.state}
                  </p>

                  <h2 style={{ color: "#12658a" }}>
                    <IndianRupee size={19} style={{ verticalAlign: "middle" }} />
                    {p.listing_type === "sale" ? "Sale Price: " + Number(p.sale_price || 0).toLocaleString("en-IN") : "Rent: " + Number(p.rent || 0).toLocaleString("en-IN") + " / month"}
                  </h2>

                  <p><b>Property Type:</b> {p.property_type}</p>
                  <p><b>Deposit:</b> {Number(p.deposit || 0).toLocaleString("en-IN")}</p>
                  <p><b>Area:</b> {p.area || "Not provided"}</p>
                  <p><b>Mobile:</b> <Phone size={15} style={{ verticalAlign: "middle" }} /> {p.phone || "Not provided"}</p>
                  <p><b>Description:</b></p>
                  <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
                    {p.description || "No description provided."}
                  </p>
                  <p><b>Photos:</b> {p.images?.length || 0}</p>
                  <p><b>Status:</b> <strong>{p.status}</strong></p>
                  <p><b>Property ID:</b> {p.id}</p>
                </div>
              </div>

              <div style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                marginTop: 18,
                borderTop: "1px solid #e5e7eb",
                paddingTop: 15
              }}>
                <button
                  disabled={updatingId === p.id || p.status === "available"}
                  onClick={() => updateStatus(p.id, "available")}
                  style={{
                    ...buttonStyle,
                    background: "#16834b",
                    opacity: p.status === "available" ? 0.55 : 1
                  }}
                >
                  <CheckCircle size={16} />
                  {updatingId === p.id ? "Please wait..." : "Approve"}
                </button>

                <button
                  disabled={updatingId === p.id || p.status === "rejected"}
                  onClick={() => updateStatus(p.id, "rejected")}
                  style={{
                    ...buttonStyle,
                    background: "#bd3542",
                    opacity: p.status === "rejected" ? 0.55 : 1
                  }}
                >
                  <XCircle size={16} /> Reject
                </button>

                {p.status === "rented" && (
                  <button
                    disabled={updatingId === p.id}
                    onClick={() => updateStatus(p.id, "available")}
                    style={{
                      ...buttonStyle,
                      background: "#16834b"
                    }}
                  >
                    <CheckCircle size={16} />
                    {updatingId === p.id ? "Please wait..." : "Mark as Available"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>

        <section style={{ ...cardStyle, marginTop: 20 }}>
          <h2>Registered Users</h2>
          {profiles.map(p => (
            <div key={p.id} style={{
              padding: 13,
              borderBottom: "1px solid #e7edf2"
            }}>
              <strong>{p.full_name || "Name not available"}</strong>
              <span style={{ marginLeft: 12, color: "#557087" }}>
                {p.role}
              </span>
            </div>
          ))}
        </section>

        <section style={{ ...cardStyle, marginTop: 20 }}>
          <h2>Rent Requests / किराये के अनुरोध</h2>
          <p>Total Requests: {rentRequests.length}</p>

          {rentRequests.length === 0 ? (
            <p>No rent requests available.</p>
          ) : rentRequests.map(r => {
            const property = properties.find(p => p.id === r.property_id);
            return (
              <div key={r.id} style={{
                padding: 16,
                marginTop: 12,
                border: "1px solid #ddd",
                borderRadius: 10
              }}>
                <h3>{property?.title || "Property"}</h3>
                <p>Address: {property?.address || "Not available"}</p>
                <p>Owner ID: {r.owner_id}</p>
                <p>Request Status: <b>{r.request_status}</b></p>
                <p>Requested: {new Date(r.requested_at).toLocaleString("en-IN")}</p>

                {r.request_status === "pending" && (
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <button
                      disabled={updatingId === r.id}
                      onClick={() => approveRentRequest(r.id)}
                      style={{ ...buttonStyle, background: "#15803d", color: "#fff" }}
                    >
                      Approve - किराये पर दें
                    </button>
                    <button
                      disabled={updatingId === r.id}
                      onClick={() => rejectRentRequest(r.id)}
                      style={{ ...buttonStyle, background: "#dc2626", color: "#fff" }}
                    >
                      Reject - अस्वीकार
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </section>

        <section style={{ ...cardStyle, marginTop: 20 }}>
          <h2>Buy Inquiry Management</h2>
          <p>Total Inquiries: {inquiries.length}</p>
          {inquiries.map(item => (
            <div key={item.id} style={{ padding: 15, marginTop: 10, border: "1px solid #ddd", borderRadius: 8 }}>
              <h3>{properties.find(p => p.id === item.property_id)?.title || "Property"}</h3>
              <p>Customer: {item.customer_name}</p>
              <p>Mobile: {item.customer_phone}</p>
              <a href={`tel:${item.customer_phone}`} style={buttonStyle}>Call Customer</a>
              <a href={`https://wa.me/91${item.customer_phone}`} target="_blank" rel="noreferrer" style={buttonStyle}>WhatsApp</a>
              <p>Status: {item.inquiry_status}</p>
              <select value={item.inquiry_status} disabled={inquiryUpdatingId === item.id} onChange={e => updateInquiryStatus(item.id, e.target.value)}>
                <option value="pending">Pending</option>
                <option value="contacted">Contacted</option>
                <option value="closed">Closed</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          ))}
        </section>
        <section style={{ ...cardStyle, marginTop: 20 }}>
          <h2>Customer Contact Requests</h2>
          <p>Total Requests: {contactRequests.length}</p>
          {contactRequests.map(r => (
            <div key={r.id} style={{ padding: 15, marginTop: 10, border: "1px solid #ddd", borderRadius: 8 }}>
              <h3>{properties.find(p => p.id === r.property_id)?.title || "Property"}</h3>
              <p>Customer: {r.customer_name}</p>
              <p>Mobile: {r.customer_phone}</p>
              <p>Message: {r.message || "-"}</p>
              <p>Date: {new Date(r.created_at).toLocaleString("en-IN")}</p>
              <a href={`tel:${r.customer_phone}`} style={buttonStyle}>Call Customer</a>
              <select value={r.request_status} onChange={e => updateContactRequestStatus(r.id, e.target.value)}>
                <option value="pending">Pending</option>
                <option value="contacted">Contacted</option>
                <option value="closed">Closed</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          ))}
        </section>
              <section style={{ ...cardStyle, marginTop: 20 }}><h2>Booking Management</h2><p>Total Bookings: {visits.length}</p>{visits.map(v => <div key={v.id} style={{ padding: 15, marginTop: 10, border: "1px solid #ddd", borderRadius: 8 }}><h3>{v.customer_name}</h3><p>Mobile: {v.customer_phone}</p><p>Property: {v.property_title}</p><p>Date: {v.visit_date} | Time: {v.visit_time}</p><p>Status: {v.status}</p><a href={`tel:${v.customer_phone}`} style={buttonStyle}>Call</a> <a href={`https://wa.me/91${v.customer_phone}`} target="_blank" rel="noreferrer" style={buttonStyle}>WhatsApp</a> <select value={v.status} disabled={visitUpdatingId === v.id} onChange={e => updateVisitStatus(v.id,e.target.value)}><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></div>)}</section>
</main>
    </div>
  );
}
