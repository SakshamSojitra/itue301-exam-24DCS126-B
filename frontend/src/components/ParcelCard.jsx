import '../styles/components.css';

// Status → badge CSS class mapping
const STATUS_CLASS = {
  booked: 'badge-booked',
  'in-transit': 'badge-in-transit',
  'out-for-delivery': 'badge-out-for-delivery',
  delivered: 'badge-delivered',
  cancelled: 'badge-cancelled',
};

// Presentational component — no API calls here
export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, bookingDate, onCancel }) {
  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <span className="parcel-tracking">{trackingId}</span>
        <div className="parcel-tags">
          {serviceType === 'express' && <span className="tag-express">EXPRESS</span>}
          <span className={`badge ${STATUS_CLASS[status] || 'badge-cancelled'}`}>{status}</span>
        </div>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-field">
          <label>Destination</label>
          <span>{destinationCity}</span>
        </div>
        <div className="parcel-field">
          <label>Weight</label>
          <span>{weightKg} kg</span>
        </div>
        <div className="parcel-field">
          <label>Service</label>
          <span style={{ textTransform: 'capitalize' }}>{serviceType}</span>
        </div>
        {bookingDate && (
          <div className="parcel-field">
            <label>Booked On</label>
            <span>{new Date(bookingDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
          </div>
        )}
      </div>

      <div className="parcel-card-footer">
        <span className="parcel-charge">₹{charge}</span>
        {status === 'booked' && (
          <button className="btn btn-danger btn-sm" onClick={() => onCancel(trackingId)}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
