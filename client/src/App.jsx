import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import TaskDetail from "./pages/TaskDetail";
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public Route */}
                <Route path="/" element={<Home />} />

                {/* Guest-only Routes */}
                <Route element={<GuestRoute />}>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                </Route>

                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/tasks/:id" element={<TaskDetail />} />
                </Route>

                {/* Page Not Found */}
                <Route
                    path="*"
                    element={
                        <div className="home-page">
                            <h1>404 - Page Not Found</h1>
                            <p>The page you are looking for does not exist.</p>
                            <Link to="/">Back to Home</Link>
                        </div>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
