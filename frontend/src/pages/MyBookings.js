import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../services/AuthContext';
import './MyBookings.css';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { fetchBookings(); }, []);

  const fetchBookings = async () => {
    try {
      const { data } = await api.get('/bookings/my-bookings');
      setBookings(data);
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking? Refund will be processed in 5-7 days.')) return;
    try {
      await api.put(`/bookings/${id}/cancel`);
      toast.success('Booking cancelled. Refund initiated.');
      fetchBookings();
    } catch {
      toast.error('Failed to cancel booking');
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const formatTime = (t) => {
    if (!t) return '';
    const [h] = t.split(':');
    const hr = parseInt(h);
    return hr < 12 ? `${hr === 0 ? 12 : hr}:00 AM` : `${hr === 12 ? 12 : hr - 12}:00 PM`;
  };

  return (
    <div className="mybookings-page">
      <div className="container">
        <div className="mybookings-header">
          <div>
            <h1>My Bookings</h1>
            <p className="sub">All your sport slot reservations in one place</p>
          </div>
          <button className="btn-primary" onClick={() => navigate('/')}>+ Book a Slot</button>
        </div>

        {loading ? (
          <div className="bookings-loading">Loading your bookings...</div>
        ) : bookings.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-icon">🏟️</div>
            <h3>No bookings yet</h3>
            <p>Book your first sport slot and it'll appear here.</p>
            <button className="btn-primary" style={{marginTop:16}} onClick={() => navigate('/')}>Browse Sports</button>
          </div>
        ) : (
          <div className="bookings-list">
            {bookings.map(b => (
              <div key={b.id} className="booking-card card">
                <div className="booking-card-left">
                  {b.sportImage && <img src={b.sportImage} alt={b.sportName} className="booking-sport-img" />}
                  <div className="booking-info">
                    <div className="booking-sport-name">{b.sportName}</div>
                    <div className="booking-date">{formatDate(b.bookingDate)}</div>
                    <div className="booking-time">
                      {formatTime(b.startTime)} → {formatTime(b.endTime)}
                    </div>
                    {b.razorpayPaymentId && (
                      <div className="booking-payment-id">Payment: {b.razorpayPaymentId}</div>
                    )}
                  </div>
                </div>
                <div className="booking-card-right">
                  <span className={`badge badge-${b.status.toLowerCase()}`}>{b.status}</span>
                  <div className="booking-amount">₹{b.amount}</div>
                  {b.status === 'CONFIRMED' && (
                    <button className="cancel-btn" onClick={() => handleCancel(b.id)}>Cancel</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
