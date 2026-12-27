import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import { KeyRound, ArrowLeft, Lock } from "lucide-react";

export default function ChangePassword() {
  const navigate = useNavigate();
  const [oldPassword, setOldPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage("New password must contain at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setMessage("New passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;
      if (!authData.user?.email) throw new Error("Please login again.");

      const { error: verifyError } =
        await supabase.auth.signInWithPassword({
          email: authData.user.email,
          password: oldPassword
        });

      if (verifyError) throw new Error("Current password is incorrect.");

      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      setOldPassword("");
      setPassword("");
      setConfirmPassword("");
      setMessage("Password changed successfully!");
    } catch (error) {
      setMessage(error.message || "Unable to change password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{minHeight:"100vh",display:"grid",placeItems:"center",background:"#f3f6f9",padding:20}}>
      <form onSubmit={handleSubmit} style={{width:"100%",maxWidth:430,background:"#fff",padding:30,borderRadius:18,boxShadow:"0 8px 30px #00000012"}}>
        <button type="button" onClick={() => navigate("/dashboard")} style={{border:0,background:"none",cursor:"pointer",marginBottom:20}}>
          <ArrowLeft size={18}/> Back to Dashboard
        </button>
        <div style={{textAlign:"center",marginBottom:24}}>
          <KeyRound size={38} color="#087443"/>
          <h2>Change Password</h2>
          <p style={{color:"#64748b"}}>Update your account password securely.</p>
        </div>

        <label>Current Password</label>
        <input type="password" required autoComplete="current-password" value={oldPassword} onChange={e => setOldPassword(e.target.value)} style={inputStyle}/>

        <label>New Password</label>
        <input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle}/>

        <label>Confirm New Password</label>
        <input type="password" required minLength={8} autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} style={inputStyle}/>

        {message && <p role="status" style={{padding:12,background:"#f0fdf4",color:"#166534",borderRadius:8,overflowWrap:"anywhere"}}>{message}</p>}

        <button disabled={loading} type="submit" style={{width:"100%",padding:14,marginTop:16,border:0,borderRadius:9,background:"#087443",color:"#fff",fontWeight:700,cursor:"pointer"}}>
          {loading ? "Please wait..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}

const inputStyle = {
  display:"block",width:"100%",boxSizing:"border-box",
  padding:13,margin:"8px 0 18px",border:"1px solid #cbd5e1",
  borderRadius:8,fontSize:15
};
