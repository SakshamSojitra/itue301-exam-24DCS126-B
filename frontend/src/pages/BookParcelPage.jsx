import { useState, useEffect } from 'react';
import api from '../services/api';
import '../styles/global.css';
import '../styles/pages.css';

// Calculate charge from form values — derived, not stored in state
const calcCharge = (weightKg, serviceType) => {
  const w = parseFloat(weightKg);
  if (!w || w <= 0) return 0;
  const base = 50 + 20 * w;
  return Math.round(serviceType === 'express' ? base * 1.5 : base);
};

export default function BookParcelPage() {
  // Hub fetch state — separate from form submission state
  const [hubs, setHubs]           = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');

  // Form / booking state
  const [form, setForm]       = useState({ originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [trackingId, setTrackingId] = useState('');

  useEffect(() => {
    api.get('/hubs')
      .then(({ data: response }) => {
        // Filter to operational only — non-operational hubs must not appear
        const operational = response.data.filter((h) => h.isOperational === true);
        setHubs(operational);
      })
      .catch(() => setHubsError('Unable to load hubs. Please try again.'))
      .finally(() => setHubsLoading(false));
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // Derived charge — calculated from current form values, not stored in state
  const estimatedCharge = calcCharge(form.weightKg, form.serviceType);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setTrackingId('');
    if (!form.originHubId || !form.destinationCity || !form.weightKg) {
      setError('Please fill in all required fields.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/parcels', form);
      setTrackingId(data.data.trackingId);
      setForm({ originHubId: '', destinationCity: '', weightKg: '', serviceType: 'standard' });
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Render the hub dropdown content based on fetch state
  const renderHubOptions = () => {
    if (hubsLoading) {
      return <option value="">Loading available hubs...</option>;
    }
    if (hubsError) {
      return <option value="">Unable to load hubs. Please try again.</option>;
    }
    if (hubs.length === 0) {
      return <option value="">No operational hubs available.</option>;
    }
    return (
      <>
        <option value="">Select a hub...</option>
        {hubs.map((h) => (
          <option key={h._id} value={h._id}>
            {h.name} — {h.city}
          </option>
        ))}
      </>
    );
  };

  return (
    <div className="page-wrapper">
      <div className="book-page">
        <h1>Book a Parcel</h1>
        <p className="subtitle">Fill in the details below to schedule your delivery</p>

        {/* Live charge preview — derived from form values */}
        <div className="charge-preview">
          <div>
            <div className="charge-label">Estimated Charge</div>
            <div className="charge-amount">₹{estimatedCharge || '—'}</div>
            <div className="charge-breakdown">
              {form.weightKg
                ? `₹50 base + ₹20 × ${form.weightKg}kg${form.serviceType === 'express' ? ' × 1.5 (Express)' : ''}`
                : 'Enter weight to calculate'}
            </div>
          </div>
          <div style={{ fontSize: '3rem', opacity: 0.3 }}>📦</div>
        </div>

        {trackingId && (
          <div className="tracking-success">
            <h3>✓ Parcel Booked Successfully!</h3>
            <p>Your tracking ID is:</p>
            <div className="tracking-id-display">{trackingId}</div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              Save this ID to track your parcel
            </p>
            <button className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }} onClick={() => setTrackingId('')}>
              Book Another
            </button>
          </div>
        )}

        {!trackingId && (
          <>
            {error && <div className="alert alert-error">⚠ {error}</div>}
            <div className="card">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Origin Hub</label>
                  <select
                    className="form-select"
                    name="originHubId"
                    value={form.originHubId}
                    onChange={handleChange}
                    disabled={hubsLoading}
                  >
                    {renderHubOptions()}
                  </select>
                  {hubsError && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--error)', marginTop: '0.25rem' }}>
                      {hubsError}
                    </span>
                  )}
                </div>
                <div className="form-group">
                  <label className="form-label">Destination City</label>
                  <input className="form-input" name="destinationCity" placeholder="e.g. Hyderabad" value={form.destinationCity} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Parcel Weight (kg)</label>
                  <input className="form-input" type="number" name="weightKg" placeholder="e.g. 2.5" min="0.1" max="30" step="0.1" value={form.weightKg} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Service Type</label>
                  <select className="form-select" name="serviceType" value={form.serviceType} onChange={handleChange}>
                    <option value="standard">Standard — ₹50 + ₹20/kg</option>
                    <option value="express">Express — 1.5× Standard rate</option>
                  </select>
                </div>
                <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading || hubsLoading}>
                  {loading ? 'Booking…' : 'Book Parcel'}
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
