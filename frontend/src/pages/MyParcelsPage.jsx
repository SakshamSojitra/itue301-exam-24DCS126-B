import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';
import api from '../services/api';
import '../styles/global.css';
import '../styles/pages.css';

const STATUS_OPTIONS = ['all', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchParcels = async () => {
      try {
        const { data } = await api.get('/parcels/my');
        setParcels(data.data);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchParcels();
  }, []);

  // Cancel: call API, then update only that parcel in state (no full refetch)
  const handleCancel = async (trackingId) => {
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    if (!parcel) return;
    try {
      const { data } = await api.patch(`/parcels/${parcel._id}/cancel`);
      setParcels((prev) => prev.map((p) => (p._id === parcel._id ? data.data : p)));
    } catch (err) {
      alert(err.response?.data?.message || 'Cancellation failed.');
    }
  };

  // Filter on client — no extra API call
  const displayed = filter === 'all' ? parcels : parcels.filter((p) => p.status === filter);

  if (loading) return (
    <div className="loading-center">
      <div className="spinner" />
      <p style={{ color: 'var(--text-muted)' }}>Loading your parcels…</p>
    </div>
  );

  return (
    <div className="page-wrapper">
      <div className="my-parcels-header">
        <div>
          <h1>My Parcels</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.2rem' }}>{parcels.length} parcel{parcels.length !== 1 ? 's' : ''} total</p>
        </div>
        <div className="filter-bar">
          <label>Filter:</label>
          <select className="form-select" style={{ width: 'auto' }} value={filter} onChange={(e) => setFilter(e.target.value)}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">⚠ {error}</div>}

      {!error && displayed.length === 0 && (
        <div className="empty-state">
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
          <h3>{filter === 'all' ? 'No parcels yet' : `No ${filter} parcels`}</h3>
          <p>{filter === 'all' ? 'Book your first parcel to get started.' : 'Try a different filter.'}</p>
        </div>
      )}

      <div className="parcels-grid">
        {displayed.map((p) => (
          <ParcelCard
            key={p._id}
            trackingId={p.trackingId}
            destinationCity={p.destinationCity}
            weightKg={p.weightKg}
            serviceType={p.serviceType}
            status={p.status}
            charge={p.charge}
            bookingDate={p.createdAt}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
