import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import { Lock, ArrowLeft } from "lucide-react";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage("पासवर्ड कम से कम 8 अक्षर का होना चाहिए।");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("दोनों पासवर्ड एक जैसे नहीं हैं।");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (error) {
      setMessage("पासवर्ड बदलने में समस्या: " + error.message);
      return;
    }

    setMessage("आपका पासवर्ड सफलतापूर्वक बदल गया है। अब Login करें।");
    setPassword("");
    setConfirmPassword("");
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <button className="auth-back" onClick={() => navigate("/login")}>
          <ArrowLeft size={18}/> Login पर वापस जाएँ
        </button>
        <div className="auth-logo"><Lock size={30}/></div>
        <h1>नया Password बनाएँ</h1>
        <p className="auth-subtitle">अपना नया सुरक्षित Password दर्ज करें।</p>

        <form onSubmit={handleSubmit}>
          <label>नया Password</label>
          <div className="auth-input">
            <Lock size={18}/>
            <input type="password" value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="कम से कम 8 अक्षर" minLength={8} required/>
          </div>

          <label>नया Password दोबारा लिखें</label>
          <div className="auth-input">
            <Lock size={18}/>
            <input type="password" value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Password दोबारा लिखें" required/>
          </div>

          {message && <div className="auth-message">{message}</div>}

          <button className="auth-submit" disabled={loading}>
            {loading ? "कृपया प्रतीक्षा करें..." : "Password बदलें"}
          </button>
        </form>
      </div>
    </div>
  );
}
