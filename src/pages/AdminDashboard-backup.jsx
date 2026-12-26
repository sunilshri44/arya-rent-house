import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import { Home, Users, Building2, Clock, CheckCircle, XCircle, LogOut, RefreshCw } from "lucide-react";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [properties, setProperties] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadAdmin();
  }, []);

  async function loadAdmin(clearMessage = true) {
    setLoading(true);
    setMessage("");

    const { data: authData, error: authError } = await supabase.auth.getUser();

    if (authError || !authData.user) {
      navigate("/login");
      return;
    }

    setUser(authData.user);

    const { data: adminCheck, error: adminError } = await supabase.rpc("is_admin");

    if (adminError || adminCheck !== true) {
      setMessage("आपको Admin Panel खोलने की अनुमति नहीं है।");
      setLoading(false);
      return;
    }

    const [propertyResult, profileResult] = await Promise.all([
      supabase.from("properties").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("*").order("created_at", { ascending: false })
    ]);

    if (propertyResult.error) setMessage(propertyResult.error.message);
    else setProperties(propertyResult.data || []);

    if (profileResult.error) setMessage(profileResult.error.message);
    else setProfiles(profileResult.data || []);

    setLoading(false);
  }

  async function updateStatus(id, status) {
    setMessage("");

    const { error } = await supabase
      .from("properties")
      .update({
        status,
        is_verified: status === "available"
      })
      .eq("id", id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage(status === "available" ? "Property approved successfully!" : "Property rejected.");
    await loadAdmin(false);
  }

  async function logout() {
    await supabase.auth.signOut();
    navigate("/login");
  }

  if (loading) return <div style={{padding:40}}>Admin Panel लोड हो रहा है...</div>;

  if (!user || message === "आपको Admin Panel खोलने की अनुमति नहीं है।") {
    return <div style={{padding:40}}><h2>{message}</h2><button onClick={() => navigate("/dashboard")}>वापस जाएँ</button></div>;
  }

  const pending = properties.filter(p => p.status === "pending").length;
  const approved = properties.filter(p => p.status === "available").length;

  return (
    <div style={{minHeight:"100vh",background:"#f3f6fb",color:"#18324b",fontFamily:"Arial,sans-serif"}}>
      <header style={{background:"#102e4d",color:"white",padding:"18px 5%",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        <h2 style={{margin:0}}>ARYA RENT HOUSE · ADMIN</h2>
        <button onClick={logout} style={{padding:"10px 15px",border:0,borderRadius:8,cursor:"pointer"}}><LogOut size={15}/> Logout</button>
      </header>

      <main style={{maxWidth:1150,width:"92%",margin:"28px auto"}}>
        <h1>नमस्ते, {profiles.find(p => p.id === user.id)?.full_name || user.email}</h1>
        <p>वेबसाइट का Admin Control Panel</p>

        {message && <div style={{background:"#e7f5eb",padding:12,borderRadius:8,margin:"15px 0"}}>{message}</div>}

        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:15,margin:"22px 0"}}>
          {[
            ["कुल प्रॉपर्टी",properties.length,Building2],
            ["जाँच लंबित",pending,Clock],
            ["स्वीकृत",approved,CheckCircle],
            ["कुल यूजर",profiles.length,Users]
          ].map(([label,value,Icon]) => (
            <div key={label} style={{background:"white",padding:22,borderRadius:12,boxShadow:"0 3px 15px #183b5d10"}}>
              <Icon size={25}/>
              <h2 style={{fontSize:28,margin:"12px 0 5px"}}>{value}</h2>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <section style={{background:"white",padding:22,borderRadius:12,marginTop:20}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}>
            <h2>प्रॉपर्टी जाँच एवं Approval</h2>
            <button onClick={loadAdmin}><RefreshCw size={15}/> Refresh</button>
          </div>

          {properties.length === 0 && <p>अभी कोई प्रॉपर्टी नहीं है।</p>}

          {properties.map(p => (
            <article key={p.id} style={{border:"1px solid #e1e8ef",borderRadius:10,padding:16,marginTop:13}}>
              <h3>{p.title}</h3>
              <p>{p.address}, {p.city}, {p.district}</p>
              <strong>{Number(p.rent || 0).toLocaleString("en-IN")} / महीना</strong>
              <p>प्रकार: {p.property_type} · स्थिति: {p.status}</p>
              <p>{p.description}</p>
              <p>मोबाइल: {p.phone || "उपलब्ध नहीं"}</p>

              <div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:12}}>
                <button onClick={() => updateStatus(p.id,"available")} style={{background:"#16834b",color:"white",padding:"10px 15px",border:0,borderRadius:7,cursor:"pointer"}}><CheckCircle size={15}/> Approve</button>
                <button onClick={() => updateStatus(p.id,"rejected")} style={{background:"#bd3542",color:"white",padding:"10px 15px",border:0,borderRadius:7,cursor:"pointer"}}><XCircle size={15}/> Reject</button>
              </div>
            </article>
          ))}
        </section>

        <section style={{background:"white",padding:22,borderRadius:12,marginTop:20}}>
          <h2>सभी यूजर</h2>
          {profiles.map(p => (
            <div key={p.id} style={{padding:12,borderBottom:"1px solid #e7edf2"}}>
              <strong>{p.full_name || "नाम उपलब्ध नहीं"}</strong>
              <span style={{marginLeft:12,color:"#557087"}}>{p.role}</span>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
