import { Navigate, Outlet } from "react-router-dom";
import { useCompany } from "../hooks/useCompany";

function DepartmentProtectedRoute() {

    const { activeMembership } = useCompany();

    const allowedRoles = [
        "company_admin",
        "hr_manager",
        "manager"
    ];

    if (!allowedRoles.includes(activeMembership?.role)) {
        return <Navigate to="/company/dashboard" replace />;
    }

    return <Outlet />;
}

export default DepartmentProtectedRoute;