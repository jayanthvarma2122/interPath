import { Link } from "react-router-dom";

function Header() {
    return (
        <header className="header">
            <h1>StudyAI</h1>

            <nav>
                <Link to="/dashboard">Dashboard</Link>
                <Link to="/dashboard">Tasks</Link>
                <Link to="/dashboard">Study Planner</Link>
            </nav>
        </header>
    );
}

export default Header;
