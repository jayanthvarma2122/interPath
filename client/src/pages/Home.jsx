import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Home() {
    const { isAuthenticated, user, loading } = useAuth();

    return (
        <div className="home-page">
            <h1>Welcome to StudyAI</h1>
            <p>Your personal student productivity platform.</p>

            {loading ? (
                <p>Checking session...</p>
            ) : isAuthenticated ? (
                <div className="home-actions">
                    <p>Signed in as <strong>{user?.name || user?.email}</strong></p>
                    <Link to="/dashboard">Go to Dashboard</Link>
                </div>
            ) : (
                <div className="home-actions">
                    <Link to="/login">Login</Link>
                    {" | "}
                    <Link to="/register">Register</Link>
                </div>
            )}
        </div>
    );
}

export default Home;
