import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ user, allowedRole, children }) {
    if (!user) {
        return <Navigate to="/" replace />;
    }
    if (allowedRole && user.role !== allowedRole) {
        // Redirect to the correct dashboard based on actual role
        return <Navigate to={user.role === 'exporter' ? '/exporter' : '/importer'} replace />;
    }
    return children;
}
