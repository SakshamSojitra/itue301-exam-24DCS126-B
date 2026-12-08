import { useState, useEffect } from 'react';
import api from '../services/api';
import '../styles/global.css';
import '../styles/pages.css';

// AgentPanel is lazy-loaded — this creates a separate JS chunk
export default function AgentPanel() {
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editHub, setEditHub] = useState(null); // hub being edited
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Parcel status update state
  const [parcelId, setParcelId] = useState('');
  const [newStatus, setNewStatus] = useState('in-transit');
  const [statusMsg, setStatusMsg] = useState('');
  const [statusError, setStatusError] = useState('');

  useEffect(() => {
    api.get('/hubs')
      .then(({ data }) => setHubs(data.data))
      .catch(() => setError('Failed to load hubs.'))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleOperational = async (hub) => {
    setSaving(true); setSuccessMsg('');
    try {
      const { data } = await api.patch(`/hubs/${hub._id}`, { isOperational: !hub.isOperational });
      setHubs((prev) => prev.map((h) => (h._id === hub._id ? data.data : h)));
      setSuccessMsg(`Hub "${data.data.name}" updated. Cache invalidated.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setStatusMsg(''); setStatusError('');
    if (!parcelId.trim()) { setStatusError('Enter a parcel ID.'); return; }
    try {
      const { data } = await api.patch(`/parcels/${parcelId}/status`, { status: newStatus });
      setStatusMsg(`Parcel updated to "${data.data.status}" ✓`);
      setParcelId('');
    } catch (err) {
      setStatusError(err.response?.data?.message || 'Status update failed.');
    }
  };

  return (
    <div className="page-wrapper">
      <div className="agent-page">
        <div className="agent-header">
          <h1>Agent Dashboard</h1>
          <p>Manage hubs and update parcel delivery statuses</p>
        </div>

        {/* Hub Management */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>🏢 Hub Management</h3>
          {error && <div className="alert alert-error">⚠ {error}</div>}
          {successMsg && <div className="alert alert-success">✓ {successMsg}</div>}

          {loading ? (
            <div className="spinner" />
          ) : (
            <div className="hub-table-wrapper">
              <table className="hub-table">
                <thead>
                  <tr>
                    <th>Hub Name</th>
                    <th>City</th>
                    <th>Pincode</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {hubs.map((hub) => (
                    <tr key={hub._id}>
                      <td>{hub.name}</td>
                      <td>{hub.city}</td>
                      <td>{hub.pincode}</td>
                      <td>
                        <span className={`status-dot ${hub.isOperational ? 'operational' : 'non-operational'}`} />
                        {hub.isOperational ? 'Operational' : 'Non-Operational'}
                      </td>
                      <td>
                        <button
                          className={`btn btn-sm ${hub.isOperational ? 'btn-danger' : 'btn-secondary'}`}
                          onClick={() => handleToggleOperational(hub)}
                          disabled={saving}
                        >
                          {hub.isOperational ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Parcel Status Update Tool */}
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>🚚 Update Parcel Status</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
            Progression: booked → in-transit → out-for-delivery → delivered
          </p>
          {statusMsg && <div className="alert alert-success">✓ {statusMsg}</div>}
          {statusError && <div className="alert alert-error">⚠ {statusError}</div>}
          <form onSubmit={handleStatusUpdate} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input
              className="form-input"
              style={{ flex: 1, minWidth: '200px' }}
              placeholder="Parcel MongoDB ID"
              value={parcelId}
              onChange={(e) => setParcelId(e.target.value)}
            />
            <select className="form-select" style={{ width: 'auto' }} value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
              <option value="in-transit">in-transit</option>
              <option value="out-for-delivery">out-for-delivery</option>
              <option value="delivered">delivered</option>
            </select>
            <button className="btn btn-primary" type="submit">Update</button>
          </form>
        </div>
      </div>
    </div>
  );
}
