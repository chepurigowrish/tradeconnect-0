import ExporterDashboard from '../components/ExporterDashboard';
import Navbar from '../components/Navbar';

export default function ExporterPage({ user, onLogout }) {
    return (
        <div className="app-container">
            <Navbar user={user} onLogout={onLogout} />
            <ExporterDashboard user={user} />
        </div>
    );
}
