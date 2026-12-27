import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import { Search, CheckCircle, Clock, XCircle, Printer, Home, CalendarDays, Phone, User, Hash } from "lucide-react";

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
    pending: { label: "बुकिंग लंबित है", color: "#92400e", bg: "#fef3c7", icon: Clock },
    confirmed: { label: "बुकिंग कन्फर्म हो गई है", color: "#166534", bg: "#dcfce7", icon: CheckCircle },
    completed: { label: "विज़िट पूरी हो गई है", color: "#1d4ed8", bg: "#dbeafe", icon: CheckCircle },
    cancelled: { label: "बुकिंग रद्द कर दी गई है", color: "#b91c1c", bg: "#fee2e2", icon: XCircle }
  };

  const currentStatus = booking ? statusInfo[booking.booking_status] || statusInfo.pending : null;
  const StatusIcon = currentStatus?.icon;

  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit", month: "2-digit", year: "numeric"
  });

  const visitDate = booking?.visit_date
    ? new Date(booking.visit_date + "T00:00:00").toLocaleDateString("hi-IN", {
        day: "2-digit", month: "long", year: "numeric"
      })
    : "";

  const visitTime = booking?.visit_time === "morning" ? "सुबह"
    : booking?.visit_time === "afternoon" ? "दोपहर"
    : booking?.visit_time === "evening" ? "शाम"
    : booking?.visit_time || "निर्धारित नहीं";

  return (
    <div className="booking-page" style={{minHeight:"100vh",background:"#f1f5f9",padding:"35px 15px",fontFamily:"Arial, sans-serif"}}>
      <style>{`
        .booking-page * { box-sizing:border-box; }
        .receipt-card { background:#fff; }
        .receipt-row { display:flex; justify-content:space-between; gap:15px; padding:13px 0; border-bottom:1px solid #e5e7eb; }
        .receipt-label { color:#64748b; font-size:14px; }
        .receipt-value { color:#172554; font-weight:700; text-align:right; overflow-wrap:anywhere; }
        @page { size:A4; margin:15mm; }
        @media print {
          html, body { background:#fff !important; margin:0 !important; padding:0 !important; }
          body * { visibility:hidden !important; }
          .receipt-card, .receipt-card * { visibility:visible !important; }
          .receipt-row { padding:16px 0 !important; }
          .receipt-label, .receipt-value { font-size:15px !important; }
          .receipt-card {
            position:absolute !important;
            left:0 !important;
            top:0 !important;
            width:100% !important;
            max-width:none !important;
            margin:0 !important;
            padding:8mm !important;
            border:1px solid #cbd5e1 !important;
            border-radius:0 !important;
            box-shadow:none !important;
            background:#fff !important;
          }
          .no-print { display:none !important; }
          .receipt-status {
            print-color-adjust:exact !important;
            -webkit-print-color-adjust:exact !important;
          }
        }
        @media print {
          .receipt-card { background:#fff !important; color:#000 !important; padding:12mm !important; font-size:16px !important; }
          .receipt-row { padding:17px 0 !important; border-bottom:1px solid #999 !important; }
          .receipt-label { font-size:15px !important; color:#222 !important; }
          .receipt-value { font-size:16px !important; color:#000 !important; }
          .receipt-status { background:#fff !important; color:#000 !important; border:2px solid #333 !important; }
        }
        @media(max-width:600px) {
          .booking-container { padding:18px !important; }
          .receipt-card { padding:17px !important; }
          .receipt-row { gap:8px; }
        }
      `}</style>

      <div className="booking-container" style={{maxWidth:"620px",margin:"auto",background:"#fff",padding:"28px",borderRadius:"16px",boxShadow:"0 8px 30px #0f172a12"}}>
        <div className="no-print">
          <div style={{textAlign:"center",marginBottom:"25px"}}>
            <div style={{width:"55px",height:"55px",borderRadius:"14px",background:"#087443",color:"#fff",display:"inline-flex",alignItems:"center",justifyContent:"center"}}>
              <Home size={29}/>
            </div>
            <h2 style={{color:"#12345a",margin:"12px 0 5px"}}>बुकिंग स्टेटस देखें</h2>
            <p style={{color:"#64748b",margin:0}}>अपनी Booking ID और रजिस्टर्ड मोबाइल नंबर दर्ज करें।</p>
          </div>

          <form onSubmit={trackBooking}>
            <label style={labelStyle}>Booking ID</label>
            <input value={bookingId} onChange={e=>setBookingId(e.target.value)} placeholder="अपनी Booking ID डालें" style={inputStyle}/>

            <label style={labelStyle}>रजिस्टर्ड मोबाइल नंबर</label>
            <input value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,"").slice(0,10))} placeholder="10 अंकों का मोबाइल नंबर" maxLength="10" style={inputStyle}/>

            <button disabled={loading} style={{width:"100%",padding:"14px",background:"#087443",color:"#fff",border:0,borderRadius:"9px",fontWeight:"bold",fontSize:"16px",marginTop:"8px",cursor:"pointer"}}>
              <Search size={18} style={{verticalAlign:"middle",marginRight:"8px"}}/>
              {loading ? "जाँच हो रही है..." : "बुकिंग स्टेटस देखें"}
            </button>
          </form>

          {error && <p style={{color:"#b91c1c",background:"#fef2f2",padding:"12px",borderRadius:"8px",marginTop:"16px"}}>{error}</p>}
        </div>

        {booking && (
          <div className="receipt-card" style={{marginTop:"22px",padding:"26px",border:"1px solid #d7e1e8",borderRadius:"12px",maxWidth:"100%"}}>
            <div style={{textAlign:"center",borderBottom:"3px solid #087443",paddingBottom:"18px"}}>
              <div style={{display:"inline-flex",alignItems:"center",justifyContent:"center",gap:"9px"}}>
                <div style={{background:"#087443",color:"#fff",padding:"9px",borderRadius:"10px"}}>
                  <Home size={25}/>
                </div>
                <div style={{textAlign:"left"}}>
                  <h2 style={{color:"#087443",margin:0,fontSize:"25px",letterSpacing:"1px"}}>ARYA RENT HOUSE</h2>
                  <p style={{margin:"3px 0 0",fontSize:"12px",color:"#64748b"}}>आपके सपनों का सही आशियाना</p>
                </div>
              </div>
              <div style={{marginTop:"16px",fontSize:"18px",fontWeight:"bold",color:"#12345a"}}>विज़िट बुकिंग रसीद</div>
              <p style={{margin:"5px 0 0",fontSize:"12px",color:"#64748b"}}>VISIT BOOKING RECEIPT</p>
            </div>

            <div style={{display:"flex",justifyContent:"space-between",gap:"10px",margin:"18px 0",fontSize:"13px",flexWrap:"wrap"}}>
              <span style={{color:"#64748b"}}>रसीद जारी दिनांक: <b style={{color:"#172554"}}>{today}</b></span>
              <span style={{color:"#64748b"}}>रसीद: <b style={{color:"#172554"}}>ऑनलाइन बुकिंग</b></span>
            </div>

            <div style={{background:"#f8fafc",padding:"15px",borderRadius:"9px",border:"1px solid #e2e8f0"}}>
              <div style={{display:"flex",alignItems:"center",gap:"8px",color:"#087443",fontWeight:"bold",marginBottom:"9px"}}>
                <Hash size={17}/> बुकिंग पहचान संख्या
              </div>
              <div style={{fontSize:"13px",fontWeight:"bold",color:"#12345a",overflowWrap:"anywhere"}}>{booking.booking_id}</div>
            </div>

            <h3 style={{fontSize:"16px",color:"#12345a",margin:"23px 0 8px",borderBottom:"1px solid #e2e8f0",paddingBottom:"9px"}}>बुकिंग की जानकारी</h3>

            <div className="receipt-row">
              <span className="receipt-label"><Home size={15} style={{verticalAlign:"middle",marginRight:"5px"}}/>प्रॉपर्टी</span>
              <span className="receipt-value">{booking.property_title}</span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label"><User size={15} style={{verticalAlign:"middle",marginRight:"5px"}}/>ग्राहक का नाम</span>
              <span className="receipt-value">{booking.customer_name}</span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label"><Phone size={15} style={{verticalAlign:"middle",marginRight:"5px"}}/>मोबाइल नंबर</span>
              <span className="receipt-value">{phone}</span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label"><CalendarDays size={15} style={{verticalAlign:"middle",marginRight:"5px"}}/>विज़िट की तारीख</span>
              <span className="receipt-value">{visitDate}</span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">विज़िट का समय</span>
              <span className="receipt-value">{visitTime}</span>
            </div>

            <div className="receipt-status" style={{background:currentStatus.bg,color:currentStatus.color,padding:"15px",borderRadius:"9px",fontWeight:"bold",marginTop:"22px",textAlign:"center"}}>
              <StatusIcon size={20} style={{verticalAlign:"middle",marginRight:"8px"}}/>
              {currentStatus.label}
            </div>

            <div style={{marginTop:"28px",paddingTop:"15px",borderTop:"1px dashed #cbd5e1",textAlign:"center"}}>
              <p style={{fontSize:"12px",color:"#64748b",lineHeight:1.8,margin:"0 0 12px"}}>
                यह कंप्यूटर द्वारा बनाई गई ऑनलाइन बुकिंग रसीद है।<br/>
                कृपया विज़िट के समय इस रसीद को अपने पास रखें।
              </p>
              <div style={{fontSize:"11px",color:"#94a3b8"}}>ARYA RENT HOUSE | सरस्वती कॉलोनी, आरोन, जिला गुना, मध्य प्रदेश | संपर्क: 9407215895</div>
            </div>

            <div className="no-print">
              <button onClick={()=>window.print()} style={{width:"100%",padding:"14px",background:"#12345a",color:"#fff",border:0,borderRadius:"9px",fontWeight:"bold",fontSize:"15px",cursor:"pointer",marginTop:"20px"}}>
                <Printer size={18} style={{verticalAlign:"middle",marginRight:"8px"}}/>
                रसीद प्रिंट करें / PDF सेव करें
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const labelStyle = {
  display:"block",fontWeight:"bold",color:"#334155",fontSize:"14px"
};

const inputStyle = {
  width:"100%",padding:"13px",border:"1px solid #cbd5e1",
  borderRadius:"8px",margin:"7px 0 18px",boxSizing:"border-box",
  fontSize:"15px",outlineColor:"#087443"
};