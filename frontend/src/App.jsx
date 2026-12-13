import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/auth/Login";
import ProtectedRoute from "./routes/ProtectedRoute";

function App() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Public Routes */}
            <Route path="/login" element={<Login />} />

            {/* Super Admin Routes */}
            <Route element={<ProtectedRoute adminOnly={true} />}>
                <Route
                    path="/admin/dashboard"
                    element={<h1>Super Admin Dashboard</h1>}
                />
            </Route>

            {/* Company Routes */}
            <Route element={<ProtectedRoute />}>
                <Route
                    path="/company/dashboard"
                    element={<h1>Company Dashboard</h1>}
                />
            </Route>

            {/* Unknown Routes */}
            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

export default App;