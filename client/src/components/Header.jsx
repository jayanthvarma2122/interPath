import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Header() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <header className="header">
            <h1>
                <Link to="/dashboard">StudyAI</Link>
            </h1>

            <nav>
                <Link to="/dashboard">Dashboard</Link>
                {user && (
                    <span className="user-greeting">
                        Hi, {user.name || user.email}
                    </span>
                )}
                <button
                    type="button"
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </nav>
        </header>
    );
}

export default Header;
