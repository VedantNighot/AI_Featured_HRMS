import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/auth/Login";
import ProtectedRoute from "./routes/ProtectedRoute";
import Dashboard from "./pages/admin/Dashboard";
import AdminLayout from "./layouuts/AdminLayout";
import Companies from "./pages/admin/Companies";
import { Toaster } from "react-hot-toast";
import Users from "./pages/admin/Users";
import CompanyDashboard from "./pages/company/CompanyDashboard";
import CompanyProtectedRoute from "./routes/CompanyProtectedRoute";
import CompanyLayout from "./layouuts/CompanyLayout";
import Departments from "./pages/company/Departments";
import DepartmentProtectedRoute from "./routes/DepartmentProtectedRoute";
import Employees from "./pages/company/Employees";
import EmployeeProtectedRoute from "./routes/EmployeeProtectedRoute";
import EmployeeProfile from "./pages/company/EmployeeProfile";


function App() {
    return (
        <>
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 3500,
                    style: {
                        background: "#272433",
                        color: "#ffffff",
                        borderRadius: "12px",
                        padding: "14px",
                        font: "14px",
                    },
                }}
            />
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />

                {/* Public Routes */}
                <Route path="/login" element={<Login />} />

                {/* Super Admin Routes */}
                <Route element={<ProtectedRoute adminOnly={true} />}>
                    <Route path="/admin" element={<AdminLayout />}>

                        <Route index element={<Navigate to="dashboard" replace />} />

                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="companies" element={<Companies />} />
                        <Route path="users" element={<Users />} />

                    </Route>
                </Route>

                {/* Company Routes */}
                <Route element={<CompanyProtectedRoute />}>
                    <Route path="/company" element={<CompanyLayout />}>

                        <Route index element={<Navigate to="dashboard" replace />} />

                        <Route path="dashboard" element={<CompanyDashboard />} />

                        <Route element={<DepartmentProtectedRoute />}>
                            <Route path="departments" element={<Departments />} />
                        </Route>
                        <Route element={<EmployeeProtectedRoute />}>
                            <Route path="employees" element={<Employees />} />
                        </Route>
                        <Route
                            path="employees/:employeeId"
                            element={
                                <EmployeeProtectedRoute>
                                    <EmployeeProfile />
                                </EmployeeProtectedRoute>
                            }
                        />
                    </Route>
                </Route>

                {/* Unknown Routes */}
                <Route path="*" element={<Navigate to="/login" replace />} />

            </Routes>

        </>
    );
}

export default App;