import {Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function ProtectedRoute({adminOnly = false}){
    const {user,loading} = useAuth();

    if(loading){
        return(
            <div className="min-h-screen flex items-center justify-center">
                <p>Loading...</p>
            </div>
        );
    }

    if(!user){
        return <Navigate to="/login" replace /> 
    }
    if(adminOnly && !user.is_superuser){
        return <Navigate to="/company/dashboard" replace/>
    }
    if(!adminOnly && user.is_superuser){
        return <Navigate to="/admin/dashboard" replace/>
    }
    return <Outlet />
}

export default ProtectedRoute;