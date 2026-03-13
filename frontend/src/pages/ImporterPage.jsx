import ImporterDashboard from '../components/ImporterDashboard';
import Navbar from '../components/Navbar';

export default function ImporterPage({ user, onLogout }) {
    return (
        <div className="app-container">
            <Navbar user={user} onLogout={onLogout} />
            <ImporterDashboard user={user} />
        </div>
    );
}
