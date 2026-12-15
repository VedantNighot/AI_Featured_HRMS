import { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Sidebar from "../components/admin/Sidebar";
import Header from "../components/admin/Header";

function AdminLayout() {
    const [collapsed, setCollapsed] = useState(false);

    const [darkMode, setDarkMode] = useState(
        () => localStorage.getItem("theme") === "dark"
    );

    const { logoutUser } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        localStorage.setItem(
            "theme",
            darkMode ? "dark" : "light"
        );
    }, [darkMode]);

    const handleLogout = () => {
        logoutUser();
        navigate("/login", { replace: true });
    };

    return (
        <div className={darkMode ? "dark" : ""}>
            <div className="flex h-screen gap-4 overflow-hidden bg-[#F8F9FC] p-4 transition-colors duration-300 dark:bg-[#191720]">

                {/* Sidebar */}
                <Sidebar
                    collapsed={collapsed}
                    setCollapsed={setCollapsed}
                    onLogout={handleLogout}
                />

                {/* Main Workspace */}
                <div className="flex min-w-0 flex-1 flex-col gap-4">

                    {/* Header */}
                    <Header
                        darkMode={darkMode}
                        setDarkMode={setDarkMode}
                    />

                    {/* Page Content */}
                    <main className="flex-1 overflow-y-auto rounded-2xl p-2 text-gray-900 dark:text-white">
                        <Outlet />
                    </main>

                </div>
            </div>
        </div>
    );
}

export default AdminLayout;