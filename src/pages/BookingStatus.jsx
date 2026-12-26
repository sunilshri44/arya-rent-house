import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import { Search, CheckCircle, Clock, XCircle, Printer } from "lucide-react";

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
    pending: { label: "बुकिंग लंबित है", color: "#b45309", bg: "#fef3c7", icon: Clock },
    confirmed: { label: "बुकिंग कन्फर्म हो गई है", color: "#15803d", bg: "#dcfce7", icon: CheckCircle },
    completed: { label: "विज़िट पूरी हो गई है", color: "#1d4ed8", bg: "#dbeafe", icon: CheckCircle },
    cancelled: { label: "बुकिंग रद्द कर दी गई है", color: "#dc2626", bg: "#fee2e2", icon: XCircle }
  };

  const currentStatus = booking ? statusInfo[booking.booking_status] || statusInfo.pending : null;
  const StatusIcon = currentStatus?.icon;

  return (
    <div style={{minHeight:"100vh",background:"#f4f7fb",padding:"35px 15px"}}>
      <style>{`
        @media print {
          body { background:#fff !important; }
          .no-print { display:none !important; }
          .receipt-card { box-shadow:none !important; border:1px solid #bbb !important; margin:0 auto !important; }
          .receipt-status { print-color-adjust:exact; -webkit-print-color-adjust:exact; }
        }
      `}</style>

      <div style={{maxWidth:"560px",margin:"auto",background:"#fff",padding:"28px",borderRadius:"16px",boxShadow:"0 5px 25px #00000012"}}>
        <div className="no-print">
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
        </div>

        {booking && (
          <div className="receipt-card" style={{marginTop:"22px",padding:"22px",border:"1px solid #dce5ed",borderRadius:"10px"}}>
            <div style={{textAlign:"center",borderBottom:"2px solid #087443",paddingBottom:"15px"}}>
              <h2 style={{color:"#087443",margin:"0 0 6px"}}>ARYA RENT HOUSE</h2>
              <p style={{margin:0,color:"#64748b"}}>विज़िट बुकिंग रसीद</p>
            </div>

            <h3 style={{color:"#166534",marginTop:"20px"}}>बुकिंग की जानकारी</h3>
            <p><b>Booking ID:</b></p>
            <p style={{fontSize:"13px",overflowWrap:"anywhere",background:"#f1f5f9",padding:"10px",borderRadius:"6px"}}>{booking.booking_id}</p>
            <p><b>प्रॉपर्टी:</b> {booking.property_title}</p>
            <p><b>ग्राहक का नाम:</b> {booking.customer_name}</p>
            <p><b>विज़िट की तारीख:</b> {booking.visit_date}</p>
            <p><b>विज़िट का समय:</b> {booking.visit_time === "morning" ? "सुबह" : booking.visit_time === "afternoon" ? "दोपहर" : booking.visit_time === "evening" ? "शाम" : booking.visit_time}</p>

            <div className="receipt-status" style={{background:currentStatus.bg,color:currentStatus.color,padding:"13px",borderRadius:"8px",fontWeight:"bold",marginTop:"18px"}}>
              <StatusIcon size={19} style={{verticalAlign:"middle",marginRight:"7px"}} />
              {currentStatus.label}
            </div>

            <p style={{textAlign:"center",color:"#64748b",fontSize:"12px",marginTop:"22px"}}>यह कंप्यूटर द्वारा बनाई गई बुकिंग रसीद है।</p>

            <div className="no-print">
              <button onClick={()=>window.print()} style={{width:"100%",padding:"13px",background:"#12345a",color:"#fff",border:0,borderRadius:"8px",fontWeight:"bold",cursor:"pointer",marginTop:"10px"}}>
                <Printer size={18} style={{verticalAlign:"middle",marginRight:"7px"}} />
                रसीद प्रिंट करें / PDF सेव करें
              </button>
            </div>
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
