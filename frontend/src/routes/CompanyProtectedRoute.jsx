import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useCompany } from "../hooks/useCompany";

function CompanyProtectedRoute() {

    const { user, loading: authLoading } = useAuth();
    const { activeMembership, loading, error } = useCompany();

    if (authLoading || loading) {
        return <div>Loading company workspace...</div>;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.is_superuser) {
        return <Navigate to="/admin/dashboard" replace />;
    }

    if (error) {
        return <div>{error}</div>;
    }

    if (!activeMembership) {
        return <div>No active company assigned. Contact your administrator.</div>;
    }

    return <Outlet />;
}

export default CompanyProtectedRoute;