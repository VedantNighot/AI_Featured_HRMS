import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    Building2,
    Users,
    CreditCard,
    Layers3,
    ChartNoAxesCombined,
    Sparkles,
    Bell,
    ShieldCheck,
    Settings,
    PanelLeftClose,
    PanelLeftOpen,
    LogOut,
} from "lucide-react";

const menuGroups = [
    {
        title: "WORKSPACE",
        items: [
            { name: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
            { name: "Companies", icon: Building2, path: "/admin/companies" },
            { name: "User Management", icon: Users, path: "/admin/users" },
        ],
    },
    {
        title: "BUSINESS",
        items: [
            { name: "Subscriptions", icon: CreditCard, path: "/admin/subscriptions" },
            { name: "Plans & Pricing", icon: Layers3, path: "/admin/plans" },
            { name: "Analytics", icon: ChartNoAxesCombined, path: "/admin/analytics" },
        ],
    },
    {
        title: "INTELLIGENCE",
        items: [
            { name: "AI Assistant", icon: Sparkles, path: "/admin/ai-assistant" },
            { name: "Notifications", icon: Bell, path: "/admin/notifications" },
        ],
    },
    {
        title: "SYSTEM",
        items: [
            { name: "Audit Logs", icon: ShieldCheck, path: "/admin/audit-logs" },
            { name: "Settings", icon: Settings, path: "/admin/settings" },
        ],
    },
];

function Sidebar({ collapsed, setCollapsed, onLogout }) {
    return (
        <aside
            className={`flex h-full shrink-0 flex-col rounded-2xl
            bg-[#292534] text-white transition-all duration-300
            ${collapsed ? "w-20" : "w-64"}`}
        >
            {/* Brand */}
            <div className="flex h-20 items-center justify-between px-5">
                {!collapsed && (
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">
                            PeopleOS <span className="text-violet-400">AI</span>
                        </h1>
                        <p className="mt-1 text-[10px] tracking-widest text-gray-400">
                            PLATFORM ADMIN
                        </p>
                    </div>
                )}

                <button
                    onClick={() => setCollapsed(!collapsed)}
                    aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                    className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                    {collapsed ? (
                        <PanelLeftOpen size={20} />
                    ) : (
                        <PanelLeftClose size={20} />
                    )}
                </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto px-3 py-3">
                {menuGroups.map((group) => (
                    <div key={group.title} className="mb-6">
                        {!collapsed && (
                            <p className="mb-3 px-3 text-[10px] font-semibold tracking-widest text-gray-500">
                                {group.title}
                            </p>
                        )}

                        <div className="space-y-1">
                            {group.items.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    title={collapsed ? item.name : undefined}
                                    aria-label={item.name}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 rounded-xl px-3 py-3
                                        text-sm font-medium transition-all duration-200
                                        ${collapsed ? "justify-center" : ""}
                                        ${
                                            isActive
                                                ? "bg-violet-600 text-white shadow-lg shadow-violet-900/20"
                                                : "text-gray-400 hover:bg-white/5 hover:text-white"
                                        }`
                                    }
                                >
                                    <item.icon size={19} className="shrink-0" />

                                    {!collapsed && <span>{item.name}</span>}
                                </NavLink>
                            ))}
                        </div>
                    </div>
                ))}
            </nav>

            {/* Logout */}
            <div className="border-t border-white/10 p-3">
                <button
                    onClick={onLogout}
                    aria-label="Logout"
                    title="Logout"
                    className={`flex w-full items-center gap-3 rounded-xl
                    px-3 py-3 text-sm text-red-400 transition-colors
                    hover:bg-red-500/10 cursor-pointer
                    ${collapsed ? "justify-center" : ""}`}
                >
                    <LogOut size={19} />
                    {!collapsed && <span>Logout</span>}
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;