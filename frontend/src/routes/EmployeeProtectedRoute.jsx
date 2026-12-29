import { Navigate, Outlet } from "react-router-dom";
import { useCompany } from "../hooks/useCompany";

const EmployeeProtectedRoute = () => {
    const { activeMembership } = useCompany();

    const allowedRoles = [
        "company_admin",
        "hr_manager",
        "manager",
    ];

    if (!activeMembership) {
        return <Navigate to="/company/dashboard" replace />;
    }

    if (!allowedRoles.includes(activeMembership.role)) {
        return <Navigate to="/company/dashboard" replace />;
    }

    return <Outlet />;
};

export default EmployeeProtectedRoute;