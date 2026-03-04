export default function Navbar({ user, onLogout }) {
    const getInitials = (name) => {
        if (!name) return 'U';
        return name.substring(0, 2).toUpperCase();
    };

    return (
        <nav className="navbar">
            <div className="navbar-brand" onClick={onLogout}>⚓ Trade<span>Connect</span></div>

            <div className="nav-user">
                <div className="nav-avatar">{getInitials(user.name)}</div>
                <span>{user.name || user.role}</span>
                <button className="btn-outline btn-sm" style={{ marginLeft: '10px' }} onClick={onLogout}>Logout</button>
            </div>
        </nav>
    );
}
