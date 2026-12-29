
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useCompany } from "../hooks/useCompany";
import { useAuth } from "../hooks/useAuth";
import { useState, useEffect, useRef } from "react";

import {
    LayoutDashboard,
    Users,
    Network,
    Clock,
    CalendarDays,
    Wallet,
    Sparkles,
    Settings,
    Building2,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Search,
    Bell,
    Sun,
    Moon,
    LogOut,
    Menu,
    X,
    Check,
    ShieldCheck
} from "lucide-react";

const navigationGroups = [
    {
        title: "WORKSPACE",
        items: [
            {
                name: "Dashboard",
                icon: LayoutDashboard,
                path: "/company/dashboard",
                ready: true
            },
            {
                name: "Employees",
                icon: Users,
                path: "/company/employees",
                ready: true
            },
            {
                name: "Departments",
                icon: Network,
                path: "/company/departments",
                ready: true
            }
        ]
    },
    {
        title: "HR OPERATIONS",
        items: [
            {
                name: "Attendance",
                icon: Clock,
                path: "/company/attendance"
            },
            {
                name: "Leave Management",
                icon: CalendarDays,
                path: "/company/leaves"
            },
            {
                name: "Payroll",
                icon: Wallet,
                path: "/company/payroll"
            }
        ]
    },
    {
        title: "INTELLIGENCE",
        items: [
            {
                name: "AI Assistant",
                icon: Sparkles,
                path: "/company/ai-assistant"
            }
        ]
    },
    {
        title: "SYSTEM",
        items: [
            {
                name: "Settings",
                icon: Settings,
                path: "/company/settings"
            }
        ]
    }
];

const rolePermissions = {
    company_admin: [
        "Dashboard",
        "Employees",
        "Departments",
        "Attendance",
        "Leave Management",
        "Payroll",
        "AI Assistant",
        "Settings"
    ],
    hr_manager: [
        "Dashboard",
        "Employees",
        "Departments",
        "Attendance",
        "Leave Management",
        "Payroll",
        "AI Assistant"
    ],
    manager: [
        "Dashboard",
        "Employees",
        "Departments",
        "Attendance",
        "Leave Management",
        "AI Assistant"
    ],
    employee: [
        "Dashboard",
        "Attendance",
        "Leave Management",
        "Payroll",
        "AI Assistant"
    ]
};

function CompanyLayout() {

    const navigate = useNavigate();

    const { user, logoutUser: logout } = useAuth();

    const {
        memberships,
        activeMembership,
        switchCompany
    } = useCompany();

    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const [companyMenuOpen, setCompanyMenuOpen] = useState(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);

    const [darkMode, setDarkMode] = useState(
        () => localStorage.getItem("darkMode") === "true"
    );

    const companyMenuRef = useRef(null);
    const profileMenuRef = useRef(null);

    const currentRole = activeMembership?.role;

    const displayName =
        `${user?.first_name || ""} ${user?.last_name || ""}`.trim()
        || user?.username
        || "User";

    const avatarInitial = displayName.charAt(0).toUpperCase();

    const collapsed = sidebarCollapsed && !mobileSidebarOpen;

    // Theme configuration
    useEffect(() => {
        document.documentElement.classList.toggle("dark", darkMode);
        localStorage.setItem("darkMode", String(darkMode));
    }, [darkMode]);

    // Close dropdowns when clicking outside
    useEffect(() => {

        const handleOutsideClick = (event) => {

            if (
                companyMenuRef.current &&
                !companyMenuRef.current.contains(event.target)
            ) {
                setCompanyMenuOpen(false);
            }

            if (
                profileMenuRef.current &&
                !profileMenuRef.current.contains(event.target)
            ) {
                setProfileMenuOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setCompanyMenuOpen(false);
                setProfileMenuOpen(false);
                setMobileSidebarOpen(false);
            }
        };

        document.addEventListener("pointerdown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("pointerdown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };

    }, []);

    const toggleDarkMode = () => {
        setDarkMode((previous) => !previous);
    };

    const handleCompanySwitch = (companyId) => {

        if (switchCompany(companyId)) {
            setCompanyMenuOpen(false);
            setMobileSidebarOpen(false);
            navigate("/company/dashboard");
        }
    };

    const headerButtonClass =
        "rounded-xl p-2.5 text-gray-500 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/10";

    const handleLogout = async () => {
        setProfileMenuOpen(false);
        setCompanyMenuOpen(false);
        setMobileSidebarOpen(false);

        await logout();

        navigate("/login", { replace: true });
    };
    return (

        <div className="flex min-h-screen gap-3 bg-[#F5F6FA] p-3 dark:bg-[#17151F]">

            {/* Mobile Overlay */}
            {mobileSidebarOpen && (
                <button
                    type="button"
                    aria-label="Close navigation"
                    onClick={() => {
                        setMobileSidebarOpen(false);
                        setCompanyMenuOpen(false);
                    }}
                    className="fixed inset-0 z-40 bg-black/50 lg:hidden"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
                    fixed bottom-3 left-3 top-3 z-50
                    flex w-[280px] max-w-[calc(100vw-24px)]
                    shrink-0 flex-col rounded-2xl
                    border border-gray-200/70
                    bg-white shadow-sm
                    transition-all duration-300
                    dark:border-white/5 dark:bg-[#272433]
                    lg:sticky lg:bottom-auto lg:top-3
                    lg:h-[calc(100dvh-24px)]
                    lg:translate-x-0
                    ${mobileSidebarOpen
                        ? "translate-x-0"
                        : "-translate-x-[120%]"}
                    ${collapsed ? "lg:w-20" : "lg:w-[280px]"}
                `}
            >

                {/* Branding */}
                <div className="flex shrink-0 items-center gap-3 px-4 py-5">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-sm">
                        <Sparkles size={22} />
                    </div>

                    {!collapsed && (
                        <div className="min-w-0 flex-1">
                            <h1 className="text-base font-bold tracking-tight text-gray-900 dark:text-white">
                                PeopleOS AI
                            </h1>

                            <p className="text-[10px] font-semibold tracking-wider text-gray-400">
                                HR WORKSPACE
                            </p>
                        </div>
                    )}

                    {!collapsed && (
                        <button
                            type="button"
                            onClick={() => {
                                setSidebarCollapsed(true);
                                setCompanyMenuOpen(false);
                            }}
                            aria-label="Collapse sidebar"
                            className="hidden rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10 lg:block"
                        >
                            <ChevronLeft size={18} />
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => setMobileSidebarOpen(false)}
                        aria-label="Close sidebar"
                        className="rounded-lg p-1.5 text-gray-400 lg:hidden"
                    >
                        <X size={20} />
                    </button>

                </div>

                {collapsed && (
                    <button
                        type="button"
                        onClick={() => {
                            setSidebarCollapsed(false);
                            setCompanyMenuOpen(false);
                        }}
                        aria-label="Expand sidebar"
                        className="mx-auto mb-3 rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10"
                    >
                        <ChevronRight size={18} />
                    </button>
                )}

                {/* Company Switcher */}
                <div
                    ref={companyMenuRef}
                    className="relative mx-3 mb-5"
                >

                    <button
                        type="button"
                        onClick={() => setCompanyMenuOpen((prev) => !prev)}
                        aria-expanded={companyMenuOpen}
                        title={activeMembership?.company_name}
                        className={`flex w-full items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 transition hover:border-violet-300 dark:border-white/10 dark:bg-white/5 ${collapsed ? "justify-center px-1" : ""
                            }`}
                    >

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                            <Building2 size={19} />
                        </div>

                        {!collapsed && (
                            <>
                                <div className="min-w-0 flex-1 text-left">

                                    <p className="break-words text-sm font-semibold leading-snug text-gray-900 dark:text-white">
                                        {activeMembership?.company_name}
                                    </p>

                                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                        {activeMembership?.role_display}
                                    </p>

                                </div>

                                <ChevronDown
                                    size={15}
                                    className={`shrink-0 text-gray-400 transition-transform ${companyMenuOpen ? "rotate-180" : ""
                                        }`}
                                />
                            </>
                        )}

                    </button>

                    {companyMenuOpen && (
                        <div className={`absolute z-50 rounded-xl border border-gray-200 bg-white p-2 shadow-xl dark:border-white/10 dark:bg-[#302C3F] ${collapsed
                            ? "left-full top-0 ml-3 w-64"
                            : "left-0 right-0 top-full mt-2"
                            }`}>

                            <p className="px-3 py-2 text-[10px] font-semibold tracking-wider text-gray-400">
                                SWITCH COMPANY
                            </p>

                            <div className="max-h-64 space-y-1 overflow-y-auto">

                                {memberships.map((membership) => {

                                    const isSelected =
                                        activeMembership?.company === membership.company;

                                    return (
                                        <button
                                            key={membership.id}
                                            type="button"
                                            onClick={() => handleCompanySwitch(membership.company)}
                                            className={`flex w-full items-center gap-3 rounded-lg p-3 text-left transition ${isSelected
                                                ? "bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400"
                                                : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                                                }`}
                                        >

                                            <Building2 size={18} className="shrink-0" />

                                            <div className="min-w-0 flex-1">
                                                <p className="break-words text-sm font-medium">
                                                    {membership.company_name}
                                                </p>

                                                <p className="mt-1 text-xs opacity-70">
                                                    {membership.role_display}
                                                </p>
                                            </div>

                                            {isSelected && (
                                                <Check size={16} className="shrink-0" />
                                            )}

                                        </button>
                                    );
                                })}

                            </div>

                        </div>
                    )}

                </div>

                {/* Grouped Navigation */}
                <nav className="min-h-0 flex-1 space-y-5 overflow-y-auto px-3 pb-4">

                    {navigationGroups.map((group) => {

                        const allowedItems = group.items.filter(
                            (item) =>
                                rolePermissions[currentRole]?.includes(item.name)
                        );

                        if (allowedItems.length === 0) return null;

                        return (
                            <div key={group.title} className="space-y-1">

                                {!collapsed && (
                                    <p className="mb-2 px-3 text-[10px] font-semibold tracking-wider text-gray-400">
                                        {group.title}
                                    </p>
                                )}

                                {allowedItems.map((item) => {

                                    const Icon = item.icon;

                                    const baseClass = `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${collapsed ? "justify-center" : ""
                                        }`;

                                    if (!item.ready) {
                                        return (
                                            <button
                                                key={item.name}
                                                type="button"
                                                disabled
                                                title={`${item.name} — Coming soon`}
                                                className={`${baseClass} cursor-not-allowed text-gray-500 dark:text-gray-400`}
                                            >
                                                <Icon size={19} className="shrink-0" />

                                                {!collapsed && (
                                                    <span>{item.name}</span>
                                                )}
                                            </button>
                                        );
                                    }

                                    return (
                                        <NavLink
                                            key={item.name}
                                            to={item.path}
                                            title={item.name}
                                            onClick={() => setMobileSidebarOpen(false)}
                                            className={({ isActive }) =>
                                                `${baseClass} ${isActive
                                                    ? "bg-gradient-to-r from-violet-600 to-violet-700 text-white shadow-sm"
                                                    : "text-gray-600 hover:bg-violet-50 hover:text-violet-600 dark:text-gray-400 dark:hover:bg-white/5"
                                                }`
                                            }
                                        >
                                            <Icon size={19} className="shrink-0" />

                                            {!collapsed && (
                                                <span>{item.name}</span>
                                            )}

                                        </NavLink>
                                    );
                                })}

                            </div>
                        );
                    })}

                </nav>

                {/* Sidebar Footer */}
                <div className="shrink-0 border-t border-gray-200 p-3 dark:border-white/10">

                    <button
                        type="button"
                        onClick={handleLogout}
                        title="Logout"
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-500 transition hover:bg-red-50 dark:hover:bg-red-500/10 ${collapsed ? "justify-center" : ""
                            }`}
                    >
                        <LogOut size={19} className="shrink-0" />

                        {!collapsed && <span>Logout</span>}
                    </button>

                    {!collapsed && (
                        <p className="mt-2 text-center text-[10px] text-gray-400">
                            PeopleOS AI · v1.0
                        </p>
                    )}

                </div>

            </aside>

            {/* Main Workspace */}
            <div className="min-w-0 flex-1">

                {/* Header */}
                <header className="sticky top-3 z-30 flex min-h-18 items-center justify-between gap-2 rounded-2xl border border-gray-200/70 bg-white px-3 py-2 shadow-sm dark:border-white/5 dark:bg-[#272433] sm:gap-4 sm:px-5">

                    {/* Header Left */}
                    <div className="flex min-w-0 items-center gap-3">

                        <button
                            type="button"
                            onClick={() => setMobileSidebarOpen(true)}
                            aria-label="Open navigation"
                            className={`${headerButtonClass} lg:hidden`}
                        >
                            <Menu size={22} />
                        </button>

                        <div className="min-w-0">

                            <p className="truncate text-xs font-medium text-gray-400">
                                Company Workspace
                            </p>

                            <h2 className="truncate text-sm font-semibold text-gray-900 dark:text-white sm:text-base">
                                {activeMembership?.company_name}
                            </h2>

                        </div>

                    </div>

                    {/* Header Right */}
                    <div className="flex shrink-0 items-center gap-1 sm:gap-2">

                        {/* Search */}
                        <button
                            type="button"
                            disabled
                            title="Search — Coming soon"
                            aria-label="Search"
                            className={`${headerButtonClass} hidden items-center gap-2 lg:flex`}
                        >
                            <Search size={19} />
                            <span className="hidden text-sm xl:block">
                                Search...
                            </span>
                        </button>

                        {/* AI Assistant */}
                        <button
                            type="button"
                            disabled
                            title="AI Assistant — Coming soon"
                            className="hidden items-center gap-2 rounded-xl bg-violet-100 px-4 py-2.5 text-sm font-medium text-violet-600 dark:bg-violet-500/15 dark:text-violet-400 md:flex"
                        >
                            <Sparkles size={18} />
                            Ask AI
                        </button>

                        {/* Theme */}
                        <button
                            type="button"
                            onClick={toggleDarkMode}
                            title={darkMode ? "Light mode" : "Dark mode"}
                            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
                            className={headerButtonClass}
                        >
                            {darkMode
                                ? <Sun size={20} />
                                : <Moon size={20} />}
                        </button>

                        {/* Notifications */}
                        <button
                            type="button"
                            disabled
                            title="Notifications — Coming soon"
                            aria-label="Notifications"
                            className={`${headerButtonClass} hidden sm:block`}
                        >
                            <Bell size={20} />
                        </button>

                        <div className="mx-1 hidden h-8 w-px bg-gray-200 dark:bg-white/10 sm:block" />

                        {/* Profile Dropdown */}
                        <div ref={profileMenuRef} className="relative">

                            <button
                                type="button"
                                onClick={() => setProfileMenuOpen((prev) => !prev)}
                                aria-expanded={profileMenuOpen}
                                aria-label="User profile"
                                className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-gray-100 dark:hover:bg-white/5"
                            >

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 font-semibold text-white">
                                    {avatarInitial}
                                </div>

                                <div className="hidden max-w-36 text-left md:block">

                                    <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                                        {displayName}
                                    </p>

                                    <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                                        {activeMembership?.role_display}
                                    </p>

                                </div>

                                <ChevronDown
                                    size={15}
                                    className={`hidden text-gray-400 transition-transform md:block ${profileMenuOpen ? "rotate-180" : ""
                                        }`}
                                />

                            </button>

                            {profileMenuOpen && (
                                <div className="absolute right-0 top-full z-50 mt-3 w-64 max-w-[calc(100vw-48px)] rounded-2xl border border-gray-200 bg-white p-2 shadow-xl dark:border-white/10 dark:bg-[#302C3F]">

                                    <div className="px-3 py-3">

                                        <p className="break-words text-sm font-semibold text-gray-900 dark:text-white">
                                            {displayName}
                                        </p>

                                        <p className="mt-1 break-all text-xs text-gray-500 dark:text-gray-400">
                                            {user?.email || user?.username}
                                        </p>

                                        <div className="mt-3 flex items-center gap-2 text-xs font-medium text-violet-600 dark:text-violet-400">
                                            <ShieldCheck size={15} />
                                            {activeMembership?.role_display}
                                        </div>

                                    </div>

                                    <div className="my-1 border-t border-gray-200 dark:border-white/10" />

                                    <button
                                        type="button"
                                        onClick={toggleDarkMode}
                                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                                    >
                                        {darkMode
                                            ? <Sun size={18} />
                                            : <Moon size={18} />}

                                        {darkMode ? "Light Mode" : "Dark Mode"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                                    >
                                        <LogOut size={18} />
                                        Logout
                                    </button>

                                </div>
                            )}

                        </div>

                    </div>

                </header>

                {/* Page Content */}
                <main className="px-1 py-6 sm:px-4">
                    <Outlet key={activeMembership?.company} />
                </main>

            </div>

        </div>
    );
}

export default CompanyLayout;
