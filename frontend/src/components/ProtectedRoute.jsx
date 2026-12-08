import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// requiredRole: optional — if provided, user must have that role
export default function ProtectedRoute({ children, requiredRole }) {
  const { customer, role } = useAuth();

  if (!customer) return <Navigate to="/" replace />;

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-parcels" replace />;
  }

  return children;
}
