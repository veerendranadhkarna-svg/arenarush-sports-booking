import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import './BookingPage.css';

const TIME_SLOTS = [
  '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
  '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00', '20:00', '21:00'
];

export default function BookingPage() {
  const { sportId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const sport = state?.sport;

  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (date) fetchSlots();
  }, [date, sportId]);

  const fetchSlots = async () => {
    setLoading(true);
    setSelectedSlot(null);
    try {
      const { data } = await api.get(`/bookings/slots?sportId=${sportId}&date=${date}`);
      setSlots(data);
    } catch {
      toast.error('Failed to load slots');
    } finally {
      setLoading(false);
    }
  };

  // Mock payment flow — used when Razorpay keys not configured
  const handleMockPayment = async (bookingId, orderId) => {
    toast('Mock payment mode — confirming booking directly...', { icon: '⚠️' });
    try {
      await api.post('/bookings/verify-payment', {
        bookingId,
        razorpayOrderId: orderId,
        razorpayPaymentId: 'pay_MOCK_' + Date.now(),
        razorpaySignature: 'mock_signature'
      });
      toast.success('Booking confirmed! (Mock payment)');
      navigate('/my-bookings');
    } catch {
      toast.error('Booking confirmation failed');
    } finally {
      setPaying(false);
    }
  };

  const handleBook = async () => {
    if (!selectedSlot) return toast.error('Please select a time slot');
    setPaying(true);
    try {
      const { data } = await api.post('/bookings/create-order', {
        sportId: parseInt(sportId),
        bookingDate: date,
        startTime: selectedSlot + ':00'
      });

      // Mock mode — Razorpay keys not configured yet
      if (data.mockMode) {
        await handleMockPayment(data.bookingId, data.orderId);
        return;
      }

      // Real Razorpay payment
      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: 'ArenaRush',
        description: `${sport?.name} - ${selectedSlot}`,
        order_id: data.orderId,
        handler: async (response) => {
          try {
            await api.post('/bookings/verify-payment', {
              bookingId: data.bookingId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            });
            toast.success('Booking confirmed! Check your email 📧');
            navigate('/my-bookings');
          } catch {
            toast.error('Payment verification failed. Contact support.');
          }
        },
        prefill: { name: '', email: '' },
        theme: { color: "#e03030" },
        modal: {
          ondismiss: () => { setPaying(false); }
        }
      };

      if (!window.Razorpay) {
        toast.error('Razorpay script not loaded. Check your internet connection.');
        setPaying(false);
        return;
      }

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', () => {
        toast.error('Payment failed. Please try again.');
        setPaying(false);
      });
      rzp.open();

    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Booking failed';
      toast.error(String(msg));
      setPaying(false);
    }
  };

  const formatTime = (t) => {
    const [h] = t.split(':');
    const hr = parseInt(h);
    return hr < 12 ? `${hr === 0 ? 12 : hr}:00 AM` : `${hr === 12 ? 12 : hr - 12}:00 PM`;
  };

  const isSlotAvailable = (time) => {
    const s = slots.find(s => s.time === time + ':00');
    return s ? s.available : true;
  };

  if (!sport) return (
    <div className="container" style={{ paddingTop: 40, textAlign: 'center' }}>
      Sport not found. <a href="/" style={{ color: '#e03030' }}>Go home</a>
    </div>
  );

  return (
    <div className="booking-page">
      <div className="container">
        <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>

        <div className="booking-layout">
          {/* Left — Sport info */}
          <div className="booking-left">
            <div className="card sport-detail-card">
              <img
                src={sport.imageUrl}
                alt={sport.name}
                className="sport-detail-img"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = `https://placehold.co/600x220/0a0a0a/e03030?text=${encodeURIComponent(sport.name)}`;
                }}
              />
              <div className="sport-detail-info">
                <h2>{sport.name}</h2>
                <p>{sport.description}</p>
                <div className="price-tag">₹400 <span>/ hour</span></div>
                <div className="info-pills">
                  <span className="pill">📍 Hyderabad</span>
                  <span className="pill">⏰ 6 AM – 10 PM</span>
                  <span className="pill">🔒 Razorpay Secured</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right — Slot picker */}
          <div className="booking-right">
            <div className="card">
              <h3 className="booking-section-title">Pick a Date</h3>
              <input
                type="date"
                className="date-input"
                value={date}
                min={today}
                onChange={e => setDate(e.target.value)}
              />

              <h3 className="booking-section-title" style={{ marginTop: 24 }}>
                Choose Time Slot
                <span className="slot-legend">
                  <span className="dot-green" /> Available
                  <span className="dot-red" style={{ marginLeft: 12 }} /> Booked
                </span>
              </h3>

              {loading ? (
                <div className="slots-loading">Loading slots...</div>
              ) : (
                <div className="slots-grid">
                  {TIME_SLOTS.map(time => {
                    const available = isSlotAvailable(time);
                    const selected = selectedSlot === time;
                    return (
                      <div
                        key={time}
                        className={`slot-btn ${!available ? 'slot-booked' : ''} ${selected ? 'slot-selected' : ''}`}
                        onClick={() => available && setSelectedSlot(time)}
                      >
                        <span className="slot-time">{formatTime(time)}</span>
                        {!available && <span className="slot-tag">Booked</span>}
                      </div>
                    );
                  })}
                </div>
              )}

              {selectedSlot && (
                <div className="booking-summary">
                  <div className="summary-row"><span>Sport</span><strong>{sport.name}</strong></div>
                  <div className="summary-row"><span>Date</span><strong>{date}</strong></div>
                  <div className="summary-row">
                    <span>Time</span>
                    <strong>
                      {formatTime(selectedSlot)} –{' '}
                      {formatTime(String(parseInt(selectedSlot) + 1).padStart(2, '0') + ':00')}
                    </strong>
                  </div>
                  <div className="summary-row summary-total"><span>Total</span><strong>₹400</strong></div>
                  <button className="btn-primary pay-btn" onClick={handleBook} disabled={paying}>
                    {paying ? 'Processing...' : '🔒 Pay ₹400 via Razorpay'}
                  </button>
                  <p className="razorpay-note">Supports UPI · Cards · Net Banking · Wallets</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
