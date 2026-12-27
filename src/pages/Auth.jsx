import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import { Home, User, Mail, Phone, Lock, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Auth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [role, setRole] = useState("tenant");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function redirectByRole(user) {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (error) throw error;

    if (profile.role === "admin") {
      navigate("/admin", { replace: true });
    } else {
      navigate("/dashboard", { replace: true });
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
  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (mode === "register") {
        if (!name.trim() || !phone.trim()) {
          throw new Error("कृपया नाम और मोबाइल नंबर भरें।");
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
              phone,
              role
            }
          }
        });

        if (error) throw error;

        if (data.session && data.user) {
          await redirectByRole(data.user);
        } else {
          setMessage("रजिस्ट्रेशन सफल! कृपया Email Verification लिंक खोलें।");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;
        await redirectByRole(data.user);
      }
    } catch (error) {
      setMessage(error.message || "कुछ समस्या हुई। पुनः प्रयास करें।");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <button className="auth-back" onClick={() => navigate("/")}>
          <ArrowLeft size={18}/> वापस होम पेज
        </button>

        <div className="auth-logo"><Home size={30}/></div>
        <h1>ARYA RENT HOUSE</h1>
        <p className="auth-subtitle">आपका अपना रेंटल प्लेटफॉर्म</p>

        <div className="auth-tabs">
          <button className={mode === "login" ? "active" : ""}
            onClick={() => {setMode("login"); setMessage("");}}>
            Login
          </button>
          <button className={mode === "register" ? "active" : ""}
            onClick={() => {setMode("register"); setMessage("");}}>
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <>
              <label>आपका पूरा नाम</label>
              <div className="auth-input">
                <User size={18}/>
                <input value={name} onChange={e => setName(e.target.value)}
                  placeholder="अपना नाम लिखें" required/>
              </div>

              <label>मोबाइल नंबर</label>
              <div className="auth-input">
                <Phone size={18}/>
                <input type="tel" value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="मोबाइल नंबर" required/>
              </div>

              <label>आप कौन हैं?</label>
              <select className="auth-select" value={role}
                onChange={e => setRole(e.target.value)}>
                <option value="tenant">किरायेदार</option>
                <option value="owner">मकान मालिक</option>
                <option value="agent">एजेंट</option>
              </select>
            </>
          )}

          <label>Email Address</label>
          <div className="auth-input">
            <Mail size={18}/>
            <input type="email" value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="आपका Email" required/>
          </div>

          <label>Password</label>
          <div className="auth-input">
            <Lock size={18}/>
            <input type="password" value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="कम से कम 6 अक्षर" minLength={6} required/>
          </div>

          {mode === "login" && (
            <button type="button" onClick={handleForgotPassword}
              disabled={loading}
              style={{background:"none",border:"none",color:"#087443",cursor:"pointer",padding:"10px 0",fontWeight:"600"}}>
              पासवर्ड भूल गए?
            </button>
          )}

          {message && <div className="auth-message">{message}</div>}

          <button className="auth-submit" disabled={loading}>
            {loading ? "कृपया प्रतीक्षा करें..." :
              mode === "login" ? "Login करें" : "Account बनाएँ"}
          </button>
        </form>

        <p className="auth-bottom">सुरक्षित Login और Registration</p>
      </div>
    </div>
  );
}
