import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import { Search, CheckCircle, Clock, XCircle } from "lucide-react";

export default function BookingStatus() {
  const [bookingId, setBookingId] = useState("");
  const [phone, setPhone] = useState("");
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const trackBooking = async (e) => {
    e.preventDefault();
    setBooking(null);
    setError("");

    if (!bookingId.trim() || !/^\d{10}$/.test(phone.trim())) {
      setError("सही Booking ID और 10 अंकों का मोबाइल नंबर दर्ज करें।");
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.rpc("track_property_booking", {
      p_booking_id: bookingId.trim(),
      p_customer_phone: phone.trim()
    });
    setLoading(false);

    if (error) {
      setError("जानकारी प्राप्त नहीं हुई। कृपया दोबारा प्रयास करें।");
      return;
    }

    if (!data || data.length === 0) {
      setError("बुकिंग नहीं मिली। Booking ID और मोबाइल नंबर जाँचें।");
      return;
    }

    setBooking(data[0]);
  };

  const statusInfo = {
    pending: { label: "बुकिंग लंबित है", icon: Clock, color: "#b45309" },
    confirmed: { label: "बुकिंग कन्फर्म हो गई है", icon: CheckCircle, color: "#15803d" },
    completed: { label: "विज़िट पूरी हो गई है", icon: CheckCircle, color: "#15803d" },
    cancelled: { label: "बुकिंग रद्द कर दी गई है", icon: XCircle, color: "#dc2626" }
  };

  const currentStatus = booking ? statusInfo[booking.booking_status] || statusInfo.pending : null;
  const StatusIcon = currentStatus?.icon;

  return (
    <div style={{minHeight:"100vh",background:"#f4f7fb",padding:"35px 15px"}}>
      <div style={{maxWidth:"520px",margin:"auto",background:"#fff",padding:"28px",borderRadius:"16px",boxShadow:"0 5px 25px #00000012"}}>
        <h2 style={{textAlign:"center",color:"#12345a"}}>बुकिंग स्टेटस देखें</h2>
        <p style={{textAlign:"center",color:"#64748b"}}>अपनी Booking ID और मोबाइल नंबर दर्ज करें।</p>

        <form onSubmit={trackBooking}>
          <label>Booking ID</label>
          <input value={bookingId} onChange={e=>setBookingId(e.target.value)} placeholder="अपनी Booking ID डालें" style={inputStyle} />

          <label>रजिस्टर्ड मोबाइल नंबर</label>
          <input value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,"").slice(0,10))} placeholder="10 अंकों का मोबाइल नंबर" maxLength="10" style={inputStyle} />

          <button disabled={loading} style={{width:"100%",padding:"13px",background:"#087443",color:"#fff",border:0,borderRadius:"8px",fontWeight:"bold",marginTop:"18px",cursor:"pointer"}}>
            <Search size={17} style={{verticalAlign:"middle",marginRight:"7px"}} />
            {loading ? "जाँच हो रही है..." : "बुकिंग स्टेटस देखें"}
          </button>
        </form>

        {error && <p style={{color:"#dc2626",background:"#fef2f2",padding:"12px",borderRadius:"8px",marginTop:"16px"}}>{error}</p>}

        {booking && (
          <div style={{marginTop:"22px",padding:"18px",background:"#f0fdf4",borderRadius:"10px"}}>
            <h3 style={{color:"#166534"}}>बुकिंग की जानकारी</h3>
            <p><b>प्रॉपर्टी:</b> {booking.property_title}</p>
            <p><b>नाम:</b> {booking.customer_name}</p>
            <p><b>तारीख:</b> {booking.visit_date}</p>
            <p><b>समय:</b> {booking.visit_time}</p>
            <p style={{color:currentStatus.color,fontWeight:"bold",fontSize:"17px"}}>
              <StatusIcon size={19} style={{verticalAlign:"middle",marginRight:"6px"}} />
              {currentStatus.label}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

const inputStyle = {
  width:"100%",padding:"12px",border:"1px solid #cbd5e1",
  borderRadius:"8px",margin:"7px 0 16px",boxSizing:"border-box"
};
