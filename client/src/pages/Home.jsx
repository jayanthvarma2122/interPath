
import { Link } from "react-router-dom";

function Home() {
    return (
        <div className="home-page">
            <h1>Welcome to StudyAI</h1>
            <p>Your personal student productivity platform.</p>

            <div>
                <Link to="/login">Login</Link>
                {" | "}
                <Link to="/register">Register</Link>
            </div>
        </div>
    );
}

export default Home;
