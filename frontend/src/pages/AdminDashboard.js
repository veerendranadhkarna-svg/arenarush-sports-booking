import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [tab, setTab] = useState('overview');
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [statsRes, bookingsRes, usersRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/bookings'),
        api.get('/admin/users')
      ]);
      setStats(statsRes.data);
      setBookings(bookingsRes.data);
      setUsers(usersRes.data);
    } catch {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      await api.put(`/admin/bookings/${id}/cancel`);
      toast.success('Booking cancelled');
      fetchData();
    } catch {
      toast.error('Failed to cancel');
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '-';
  const formatTime = (t) => {
    if (!t) return '';
    const [h] = t.split(':');
    const hr = parseInt(h);
    return hr < 12 ? `${hr === 0 ? 12 : hr}:00 AM` : `${hr === 12 ? 12 : hr - 12}:00 PM`;
  };

  if (loading) return <div className="admin-loading">Loading admin panel...</div>;

  return (
    <div className="admin-page">
      <div className="container">
        <div className="admin-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p className="sub">Manage bookings, users and sports</p>
          </div>
          <div className="admin-badge">Admin Panel</div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Total Bookings</div>
            <div className="stat-value">{stats?.totalBookings || 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Confirmed</div>
            <div className="stat-value confirmed">{stats?.confirmedBookings || 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Cancelled</div>
            <div className="stat-value cancelled">{stats?.cancelledBookings || 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Revenue</div>
            <div className="stat-value gold">₹{stats?.totalRevenue || 0}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Users</div>
            <div className="stat-value">{stats?.totalUsers || 0}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          {['overview', 'bookings', 'users'].map(t => (
            <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* Recent Bookings Tab */}
        {(tab === 'overview' || tab === 'bookings') && (
          <div className="admin-section">
            <h3 className="section-heading">{tab === 'overview' ? 'Recent Bookings' : 'All Bookings'}</h3>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#ID</th>
                    <th>User</th>
                    <th>Sport</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {(tab === 'overview' ? bookings.slice(0, 10) : bookings).map(b => (
                    <tr key={b.id}>
                      <td className="id-cell">#{b.id}</td>
                      <td>{b.user?.name || '-'}<br/><span className="cell-sub">{b.user?.email}</span></td>
                      <td>{b.sport?.name || '-'}</td>
                      <td>{formatDate(b.bookingDate)}</td>
                      <td>{formatTime(b.startTime)}</td>
                      <td className="amount-cell">₹{b.amount}</td>
                      <td><span className={`badge badge-${b.status?.toLowerCase()}`}>{b.status}</span></td>
                      <td>
                        {b.status === 'CONFIRMED' && (
                          <button className="action-btn danger" onClick={() => handleCancel(b.id)}>Cancel</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {tab === 'users' && (
          <div className="admin-section">
            <h3 className="section-heading">All Users ({users.length})</h3>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td className="id-cell">#{u.id}</td>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.phone || '-'}</td>
                      <td><span className={`badge ${u.role === 'ADMIN' ? 'badge-pending' : 'badge-success'}`}>{u.role}</span></td>
                      <td>{formatDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
